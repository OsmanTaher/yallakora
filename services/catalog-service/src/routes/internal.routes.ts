import {
  Router,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import { requireInternalSecret } from "../middleware/requireInternalSecret.js";
import {
  reserveInventory,
  commitReservation,
  releaseReservation,
  restoreStock,
  getCatalogStats,
} from "../services/inventory.service.js";
import { prisma } from "../lib/prisma.js";

export const internalRouter = Router();

internalRouter.use(requireInternalSecret);

internalRouter.post(
  "/inventory/reserve",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { reservationId, orderId, items } = req.body;
      if (!reservationId || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "reservationId and non-empty items array are required",
        });
      }

      const result = await reserveInventory({
        reservationId,
        orderId,
        items,
      });

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error?.message || "Failed to reserve inventory",
      });
    }
  },
);

internalRouter.post(
  "/inventory/commit",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { reservationId, orderId } = req.body;
      if (!reservationId) {
        return res.status(400).json({
          success: false,
          message: "reservationId is required",
        });
      }

      const result = await commitReservation(reservationId, orderId);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error?.message || "Failed to commit reservation",
      });
    }
  },
);

internalRouter.post(
  "/inventory/release",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { reservationId } = req.body;
      if (!reservationId) {
        return res.status(400).json({
          success: false,
          message: "reservationId is required",
        });
      }

      const result = await releaseReservation(reservationId);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error?.message || "Failed to release reservation",
      });
    }
  },
);

internalRouter.post(
  "/inventory/restore",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { items } = req.body;
      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "items array is required",
        });
      }

      const result = await restoreStock(items);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error?.message || "Failed to restore stock",
      });
    }
  },
);

internalRouter.post(
  "/products/lookup",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { productIds } = req.body;
      if (!Array.isArray(productIds)) {
        return res.status(400).json({
          success: false,
          message: "productIds array is required",
        });
      }

      const products = await prisma.product.findMany({
        where: { id: { in: productIds } },
        select: {
          id: true,
          code: true,
          title: true,
          price: true,
          quantity: true,
          image: true,
        },
      });

      return res.status(200).json({
        success: true,
        data: products,
      });
    } catch (error) {
      next(error);
    }
  },
);

internalRouter.get(
  "/stats",
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await getCatalogStats();
      return res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  },
);
