import { Router } from "express";

import { requireAdmin } from "../middleware/requireAdmin.js";
import { uploadExcelMiddleware } from "../middleware/upload.middleware.js";

import {
  listProducts,
  productDetails,
  relatedProducts,
  discoverProducts,
  createProductHandler,
  updateProductHandler,
  deleteProductHandler,
} from "../controllers/product.controller.js";

import {
  exportProductsHandler,
  previewProductsImportHandler,
  importProductsHandler,
} from "../controllers/excel.controller.js";

import { getCatalogStats } from "../services/inventory.service.js";

export const productRouter = Router();
export const adminProductRouter = Router();

productRouter.get("/", listProducts);
productRouter.get("/:code/related", relatedProducts);
productRouter.get("/:code/discover", discoverProducts);
productRouter.get("/:code", productDetails);

adminProductRouter.use(requireAdmin);

adminProductRouter.get("/export", exportProductsHandler);
adminProductRouter.post(
  "/import-preview",
  uploadExcelMiddleware.single("file"),
  previewProductsImportHandler,
);
adminProductRouter.post(
  "/import",
  uploadExcelMiddleware.single("file"),
  importProductsHandler,
);

adminProductRouter.get("/stats", async (_req, res, next) => {
  try {
    const stats = await getCatalogStats();
    return res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
});

adminProductRouter.get("/", listProducts);
adminProductRouter.post("/", createProductHandler);
adminProductRouter.put("/:id", updateProductHandler);
adminProductRouter.delete("/:id", deleteProductHandler);
