import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

export async function verifyAdminHandler(req: Request, res: Response) {
  if (!req.user || req.user.role !== "ADMIN") {
    return res.status(403).json({
      success: false,
      message: "Forbidden - Admin access required",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Admin verified successfully",
    data: {
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role,
      },
    },
  });
}

export async function getAdminUsersHandler(_req: Request, res: Response) {
  try {
    const users = await prisma.user.findMany({
      where: {
        role: {
          not: "ADMIN",
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    let orderCountsMap: Record<string, number> = {};
    const ordersUrl = process.env.ORDERS_SERVICE_URL ?? "http://localhost:5003";
    const internalSecret = process.env.INTERNAL_SERVICE_SECRET;

    if (internalSecret) {
      try {
        const orderCountsRes = await fetch(
          `${ordersUrl.replace(/\/+$/, "")}/internal/user-order-counts`,
          {
            headers: {
              "x-internal-service-secret": internalSecret,
            },
            signal: AbortSignal.timeout(3000),
          },
        );

        if (orderCountsRes.ok) {
          const json = (await orderCountsRes.json()) as {
            data?: Record<string, number>;
          };
          if (json.data) {
            orderCountsMap = json.data;
          }
        }
      } catch {}
    }

    const data = users.map((u) => ({
      ...u,
      _count: {
        orders: orderCountsMap[u.id] || 0,
      },
    }));

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("Error fetching admin users:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while fetching registered users",
    });
  }
}

export async function getInternalStatsHandler(_req: Request, res: Response) {
  try {
    const totalUsers = await prisma.user.count({
      where: {
        role: { not: "ADMIN" },
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
      },
    });
  } catch (error) {
    console.error("Error getting auth internal stats:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get auth stats",
    });
  }
}
