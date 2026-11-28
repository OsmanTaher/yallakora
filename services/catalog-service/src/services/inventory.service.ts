import { prisma } from "../lib/prisma.js";

export interface ReservationItemInput {
  productId: string;
  quantity: number;
}

export interface ReserveInventoryInput {
  reservationId: string;
  orderId?: number;
  items: ReservationItemInput[];
}

export async function reserveInventory(input: ReserveInventoryInput) {
  const { reservationId, orderId, items } = input;

  return prisma.$transaction(async (tx) => {
    const existing = await tx.inventoryReservation.findUnique({
      where: { id: reservationId },
      include: { items: true },
    });

    if (existing) {
      return {
        reservationId: existing.id,
        status: existing.status,
        alreadyProcessed: true,
      };
    }

    const itemResults = [];

    for (const item of items) {
      if (!item.productId || !item.quantity || item.quantity <= 0) {
        throw new Error("Invalid item format or quantity");
      }

      const product = await tx.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        throw new Error(`Product not found with ID: ${item.productId}`);
      }

      if (product.quantity < item.quantity) {
        throw new Error(
          `Insufficient stock for "${product.title}". Available: ${product.quantity}, Requested: ${item.quantity}`,
        );
      }

      await tx.product.update({
        where: { id: product.id },
        data: {
          quantity: { decrement: item.quantity },
        },
      });

      itemResults.push({
        productId: product.id,
        productCode: product.code,
        productTitle: product.title,
        productImage: product.image,
        quantity: item.quantity,
        priceAtBuy: product.price,
      });
    }

    const reservation = await tx.inventoryReservation.create({
      data: {
        id: reservationId,
        orderId,
        status: "PENDING",
        items: {
          create: itemResults.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            priceAtBuy: item.priceAtBuy,
          })),
        },
      },
    });

    return {
      reservationId: reservation.id,
      status: reservation.status,
      alreadyProcessed: false,
      items: itemResults,
    };
  });
}

export async function commitReservation(
  reservationId: string,
  orderId?: number,
) {
  const reservation = await prisma.inventoryReservation.findUnique({
    where: { id: reservationId },
  });

  if (!reservation) {
    throw new Error(`Reservation not found with ID: ${reservationId}`);
  }

  if (reservation.status === "COMMITTED") {
    return { success: true, message: "Reservation already committed" };
  }

  await prisma.inventoryReservation.update({
    where: { id: reservationId },
    data: {
      status: "COMMITTED",
      ...(orderId ? { orderId } : {}),
    },
  });

  return { success: true, message: "Reservation committed successfully" };
}

export async function releaseReservation(reservationId: string) {
  return prisma.$transaction(async (tx) => {
    const reservation = await tx.inventoryReservation.findUnique({
      where: { id: reservationId },
      include: { items: true },
    });

    if (!reservation) {
      return { success: true, message: "Reservation does not exist" };
    }

    if (reservation.status === "RELEASED") {
      return { success: true, message: "Reservation already released" };
    }

    for (const item of reservation.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          quantity: { increment: item.quantity },
        },
      });
    }

    await tx.inventoryReservation.update({
      where: { id: reservationId },
      data: { status: "RELEASED" },
    });

    return {
      success: true,
      message: "Reservation released and stock restored",
    };
  });
}

export async function restoreStock(
  items: { productId: string; quantity: number }[],
) {
  return prisma.$transaction(async (tx) => {
    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          quantity: { increment: item.quantity },
        },
      });
    }

    return { success: true, message: "Stock restored successfully" };
  });
}

export async function getCatalogStats() {
  const [
    totalProducts,
    totalStockResult,
    lowStockCount,
    outOfStockCount,
    categoryCounts,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.product.aggregate({
      _sum: { quantity: true },
    }),
    prisma.product.count({
      where: { quantity: { gt: 0, lte: 5 } },
    }),
    prisma.product.count({
      where: { quantity: { lte: 0 } },
    }),
    prisma.product.groupBy({
      by: ["category"],
      _count: { id: true },
    }),
  ]);

  return {
    totalProducts,
    totalStock: totalStockResult._sum.quantity || 0,
    lowStockCount,
    outOfStockCount,
    categoryStats: categoryCounts.map((c) => ({
      category: c.category,
      count: c._count.id,
    })),
  };
}
