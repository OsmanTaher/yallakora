import crypto from "crypto";
import { prisma } from "../lib/prisma.js";
import {
  reserveInventoryInCatalog,
  commitReservationInCatalog,
  releaseReservationInCatalog,
  restoreStockInCatalog,
  fetchCatalogStats,
} from "./catalogClient.js";
import { fetchAuthStats } from "./authClient.js";
import { mapOrderToResponse, buildOrderEventData } from "./orderMapper.js";
import { triggerOutboxPublish } from "../lib/rabbitmq.js";
import type {
  OrderStatus,
  PaymentMethod,
  OrderSource,
} from "../generated/prisma/index.js";

export interface CreateOrderItemInput {
  productId?: string;
  bookId?: string;
  quantity: number;
}

export interface CreateOrderInput {
  name?: string;
  phone?: string;
  address: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  transferNumber: string;
  items: CreateOrderItemInput[];
}

export async function createOrder(
  input: CreateOrderInput,
  currentUser?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
  },
) {
  const { name, phone, address, notes, paymentMethod, transferNumber, items } =
    input;

  if (
    !address ||
    !paymentMethod ||
    !transferNumber ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    throw new Error(
      "بيانات الطلب غير مكتملة (العنوان، طريقة الدفع، رقم التحويل، المنتجات)",
    );
  }

  const isCashier =
    currentUser?.role === "ADMIN" ||
    (typeof address === "string" && address.includes("كاشير")) ||
    (typeof notes === "string" && notes.includes("كاشير"));

  const normalizedItems = items.map((item) => {
    const pId = item.productId || item.bookId;
    if (!pId) throw new Error("Product ID is required for each item");
    return {
      productId: pId,
      quantity: Number(item.quantity) || 1,
    };
  });

  let userId = currentUser?.id || "cashier-guest";
  let customerName = (
    name ||
    currentUser?.name ||
    (isCashier ? "عميل كاشير" : "عميل")
  ).trim();
  let customerPhone = (
    phone ||
    currentUser?.phone ||
    (isCashier ? "01000000000" : "")
  ).trim();
  let customerEmail = (
    currentUser?.email || (isCashier ? "cashier@yallakora.store" : "")
  ).trim();

  const reservationId = crypto.randomUUID();

  const reservation = await reserveInventoryInCatalog(
    reservationId,
    normalizedItems,
  );

  try {
    const deliveryFee = isCashier ? 0 : 20;
    const subtotal = reservation.items.reduce(
      (sum, item) => sum + item.priceAtBuy * item.quantity,
      0,
    );
    const total = subtotal + deliveryFee;
    const initialStatus: OrderStatus = isCashier ? "CONFIRMED" : "PENDING";
    const orderSource: OrderSource = isCashier ? "CASHIER" : "STOREFRONT";
    const isPaid = isCashier ? true : false;

    const newOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          userId,
          customerName,
          customerPhone,
          customerEmail,
          address: address.trim(),
          notes: notes ? notes.trim() : null,
          paymentMethod,
          transferNumber: transferNumber.trim(),
          isPaid,
          subtotal,
          deliveryFee,
          total,
          status: initialStatus,
          source: orderSource,
          telegramMessageId: null,
          items: {
            create: reservation.items.map((item) => ({
              productId: item.productId,
              productCode: item.productCode,
              productTitle: item.productTitle,
              productImage: item.productImage,
              quantity: item.quantity,
              priceAtBuy: item.priceAtBuy,
            })),
          },
        },
        include: { items: true },
      });

      const eventData = buildOrderEventData(order);

      if (initialStatus === "CONFIRMED") {
        await tx.outboxEvent.create({
          data: {
            eventType: "orders.confirmed",
            payload: {
              eventId: crypto.randomUUID(),
              eventType: "orders.confirmed",
              occurredAt: new Date().toISOString(),
              version: 1,
              data: {
                order: eventData,
              },
            },
          },
        });
      }

      return order;
    });

    await commitReservationInCatalog(reservationId, newOrder.id);

    void triggerOutboxPublish();

    return mapOrderToResponse(newOrder);
  } catch (error) {
    await releaseReservationInCatalog(reservationId);
    throw error;
  }
}

export async function getMyOrders(userId: string) {
  const orders = await prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return orders.map(mapOrderToResponse);
}

export async function getOrderById(
  orderId: number,
  currentUser?: { id: string; role: string },
) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) return null;

  if (currentUser?.role !== "ADMIN" && order.userId !== currentUser?.id) {
    throw new Error(
      "Forbidden - You do not have permission to view this order",
    );
  }

  return mapOrderToResponse(order);
}

export async function getAdminOrders(query: {
  status?: string;
  search?: string;
}) {
  const { status, search } = query;

  const where: any = {};

  if (status && status !== "ALL" && status !== "all") {
    where.status = status as OrderStatus;
  }

  if (search && search.trim()) {
    const s = search.trim();
    const asNum = Number(s);
    where.OR = [
      { customerName: { contains: s, mode: "insensitive" } },
      { customerPhone: { contains: s, mode: "insensitive" } },
      { transferNumber: { contains: s, mode: "insensitive" } },
      ...(Number.isInteger(asNum) ? [{ id: asNum }] : []),
    ];
  }

  const orders = await prisma.order.findMany({
    where,
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return orders.map(mapOrderToResponse);
}

export async function updateOrderStatus(
  orderId: number,
  targetStatus: OrderStatus,
) {
  const existingOrder = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!existingOrder) {
    throw new Error("Order not found");
  }

  const previousStatus = existingOrder.status;

  if (previousStatus === targetStatus) {
    return mapOrderToResponse(existingOrder);
  }

  if (targetStatus === "CANCELLED" && previousStatus !== "CANCELLED") {
    await restoreStockInCatalog(
      existingOrder.items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      })),
    );
  }

  const previousTelegramMessageId = existingOrder.telegramMessageId ?? null;

  const updatedOrder = await prisma.$transaction(async (tx) => {
    const order = await tx.order.update({
      where: { id: orderId },
      data: {
        status: targetStatus,
        ...(targetStatus === "CANCELLED" ? { telegramMessageId: null } : {}),
      },
      include: { items: true },
    });

    const eventData = {
      ...buildOrderEventData(order),

      telegramMessageId:
        targetStatus === "CANCELLED"
          ? previousTelegramMessageId
          : (order.telegramMessageId ?? null),
    };

    if (targetStatus === "CONFIRMED") {
      await tx.outboxEvent.create({
        data: {
          eventType: "orders.confirmed",
          payload: {
            eventId: crypto.randomUUID(),
            eventType: "orders.confirmed",
            occurredAt: new Date().toISOString(),
            version: 1,
            data: { order: eventData },
          },
        },
      });
    }

    await tx.outboxEvent.create({
      data: {
        eventType: "orders.status_changed",
        payload: {
          eventId: crypto.randomUUID(),
          eventType: "orders.status_changed",
          occurredAt: new Date().toISOString(),
          version: 1,
          data: {
            order: eventData,
            previousStatus,
            newStatus: targetStatus,
          },
        },
      },
    });

    return order;
  });

  void triggerOutboxPublish();

  return mapOrderToResponse(updatedOrder);
}

export async function updateOrderAdminNote(
  orderId: number,
  adminNote: string | null,
) {
  const trimmed =
    typeof adminNote === "string" && adminNote.trim() !== ""
      ? adminNote.trim()
      : null;

  const order = await prisma.order.update({
    where: { id: orderId },
    data: { adminNote: trimmed },
    include: { items: true },
  });

  return mapOrderToResponse(order);
}

export async function updateOrderPayment(orderId: number, isPaid: boolean) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { isPaid },
    include: { items: true },
  });

  return mapOrderToResponse(order);
}

export async function clearAllOrders() {
  const [deletedItems, deletedOrders] = await prisma.$transaction([
    prisma.orderItem.deleteMany({}),
    prisma.order.deleteMany({}),
  ]);

  return {
    deletedOrdersCount: deletedOrders.count,
    deletedItemsCount: deletedItems.count,
  };
}

export async function submitFeedback(input: {
  customerName?: string;
  phone?: string;
  message: string;
}) {
  const eventId = crypto.randomUUID();

  await prisma.outboxEvent.create({
    data: {
      eventType: "feedback.submitted",
      payload: {
        eventId,
        eventType: "feedback.submitted",
        occurredAt: new Date().toISOString(),
        version: 1,
        data: {
          content: input.message,
          customerName: input.customerName || null,
          phone: input.phone || null,
          createdAt: new Date().toISOString(),
        },
      },
    },
  });

  void triggerOutboxPublish();

  return { success: true, message: "تم إرسال المقترح بنجاح" };
}

export async function getAdminStats(adminUser?: {
  name?: string;
  email?: string;
}) {
  const [totalOrders, revenueResult, catalogStats, authStats] =
    await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: "CONFIRMED" },
      }),
      fetchCatalogStats(),
      fetchAuthStats(),
    ]);

  return {
    totalBooks: catalogStats.totalProducts,
    totalOrders,
    totalUsers: authStats.totalUsers,
    totalRevenue: revenueResult._sum.total || 0,
    authenticatedAdmin: {
      name: adminUser?.name || "Admin",
      email: adminUser?.email || "admin@yallakora.store",
    },
  };
}

export async function getUserOrderCounts() {
  const groups = await prisma.order.groupBy({
    by: ["userId"],
    _count: { id: true },
  });

  const map: Record<string, number> = {};
  for (const g of groups) {
    if (g.userId) {
      map[g.userId] = g._count.id;
    }
  }

  return map;
}
