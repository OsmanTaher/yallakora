import type { Request, Response, NextFunction } from "express";
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAdminOrders,
  updateOrderStatus,
  updateOrderAdminNote,
  updateOrderPayment,
  clearAllOrders,
  submitFeedback,
  getAdminStats,
  getUserOrderCounts,
} from "../services/order.service.js";
import type { OrderStatus } from "../generated/prisma/index.js";

export async function createOrderHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const isCashier =
      req.user?.role === "ADMIN" ||
      (typeof req.body.address === "string" &&
        req.body.address.includes("كاشير")) ||
      (typeof req.body.notes === "string" && req.body.notes.includes("كاشير"));

    if (!isCashier && !req.user) {
      return res.status(401).json({
        success: false,
        message: "يرجى تسجيل الدخول أولاً لإتمام الطلب",
      });
    }

    const order = await createOrder(req.body, req.user);

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: order,
    });
  } catch (error: any) {
    console.error("Order creation error:", error);
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to process order",
    });
  }
}

export async function getMyOrdersHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const orders = await getMyOrders(req.user.id);

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyOrderByIdHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const orderId = Number(req.params.id);
    if (!orderId || isNaN(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await getOrderById(orderId, req.user);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error: any) {
    if (error?.message?.includes("Forbidden")) {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
}

export async function submitFeedbackHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { message, customerName, phone } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "يرجى إضافة نص الرسالة أو المقترح",
      });
    }

    const result = await submitFeedback({
      message: message.trim(),
      customerName: customerName || req.user?.name,
      phone: phone || req.user?.phone,
    });

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getAdminOrdersHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const orders = await getAdminOrders({
      status: req.query.status as string | undefined,
      search: (req.query.search || req.query.q) as string | undefined,
    });

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatusHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    if (!status || !["PENDING", "CONFIRMED", "CANCELLED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid status. Permitted values: PENDING, CONFIRMED, CANCELLED",
      });
    }

    const updated = await updateOrderStatus(orderId, status as OrderStatus);

    return res.status(200).json({
      success: true,
      message: `Order #${orderId} status updated to ${status}`,
      data: updated,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to update order status",
    });
  }
}

export async function updateOrderAdminNoteHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const orderId = Number(req.params.id);
    const { adminNote } = req.body;

    const updated = await updateOrderAdminNote(orderId, adminNote);

    return res.status(200).json({
      success: true,
      message: "Order admin note updated successfully",
      data: updated,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to update admin note",
    });
  }
}

export async function updateOrderPaymentHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const orderId = Number(req.params.id);
    const { isPaid } = req.body;

    const updated = await updateOrderPayment(orderId, Boolean(isPaid));

    return res.status(200).json({
      success: true,
      message: "Order payment status updated successfully",
      data: updated,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to update payment status",
    });
  }
}

export async function clearAllOrdersHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const result = await clearAllOrders();

    return res.status(200).json({
      success: true,
      message: "تم تفريغ كافة الطلبات بنجاح",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminStatsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const stats = await getAdminStats(req.user);

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
}

export async function getUserOrderCountsHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const counts = await getUserOrderCounts();

    return res.status(200).json({
      success: true,
      data: counts,
    });
  } catch (error) {
    next(error);
  }
}
