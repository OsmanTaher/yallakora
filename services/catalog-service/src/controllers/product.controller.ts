import type { Request, Response, NextFunction } from "express";

import { Prisma } from "../generated/prisma/index.js";

import {
  createProductSchema,
  updateProductSchema,
} from "../schemas/product.schema.js";

import {
  getProducts,
  getProductByCode,
  getRelatedProducts,
  getDiscoverProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../services/product.service.js";

export async function listProducts(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const result = await getProducts({
      category: req.query.category,
      search: req.query.search,
      sortBy: req.query.sortBy,
      page: req.query.page,
      limit: req.query.limit,
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function productDetails(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const product = await getProductByCode(req.params.code);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function relatedProducts(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const products = await getRelatedProducts(req.params.code);

    if (!products) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.json(products);
  } catch (error) {
    next(error);
  }
}

export async function discoverProducts(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const products = await getDiscoverProducts(req.params.code);

    if (!products) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.setHeader("Cache-Control", "no-store");

    return res.json(products);
  } catch (error) {
    next(error);
  }
}

export async function createProductHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const parsed = createProductSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid product data",
      errors: parsed.error.issues,
    });
  }

  try {
    const product = await createProduct(parsed.data);

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProductHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const parsed = updateProductSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid product data",
      errors: parsed.error.issues,
    });
  }

  try {
    const product = await updateProduct(req.params.id, parsed.data);

    return res.json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteProductHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await deleteProduct(req.params.id);

    return res.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    next(error);
  }
}
