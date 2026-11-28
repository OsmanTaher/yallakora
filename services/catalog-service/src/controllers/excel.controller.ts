import type { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma.js";
import {
  generateProductsExcel,
  parseProductsExcel,
} from "../services/excel.service.js";

export async function exportProductsHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const products = await prisma.product.findMany({
      orderBy: { code: "asc" },
    });

    const buffer = await generateProductsExcel(products);

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="yallakora-products.xlsx"',
    );
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");

    return res.status(200).send(buffer);
  } catch (error) {
    next(error);
  }
}

export async function previewProductsImportHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: "يرجى اختيار ملف Excel بصيغة .xlsx",
      });
    }

    const parseResult = await parseProductsExcel(req.file.buffer);

    const validCodes = parseResult.validRows.map((r) => r.code);
    const existingProducts = await prisma.product.findMany({
      where: { code: { in: validCodes } },
      select: { code: true },
    });

    const existingCodesSet = new Set(existingProducts.map((p) => p.code));

    let newCount = 0;
    let updateCount = 0;

    parseResult.validRows.forEach((row) => {
      if (existingCodesSet.has(row.code)) {
        updateCount++;
      } else {
        newCount++;
      }
    });

    const previewItems = parseResult.validRows.slice(0, 15).map((row) => ({
      code: row.code,
      title: row.title,
      author: null,
      price: row.price,
      oldPrice: row.oldPrice,
      quantity: row.quantity,
      category: row.category,
      action: existingCodesSet.has(row.code) ? "update" : "create",
    }));

    return res.status(200).json({
      success: true,
      message: "تم فحص الملف بنجاح",
      data: {
        fileName: req.file.originalname,
        fileSize: req.file.size,
        totalRows: parseResult.totalRows,
        validCount: parseResult.validRows.length,
        newCount,
        updateCount,
        invalidCount: parseResult.invalidRows.length,
        errors: parseResult.allErrors,
        previewItems,
      },
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "فشل فحص ملف Excel",
    });
  }
}

export async function importProductsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: "يرجى إرفاق ملف Excel بصيغة .xlsx",
      });
    }

    const parseResult = await parseProductsExcel(req.file.buffer);

    if (parseResult.validRows.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "لا توجد صفوف صالحة للاستيراد في هذا الملف. يرجى تصحيح الأخطاء أولاً.",
        errors: parseResult.allErrors,
      });
    }

    const validCodes = parseResult.validRows.map((r) => r.code);
    const existingProducts = await prisma.product.findMany({
      where: { code: { in: validCodes } },
      select: { code: true },
    });

    const existingCodesSet = new Set(existingProducts.map((p) => p.code));

    let createdCount = 0;
    let updatedCount = 0;

    await prisma.$transaction(
      async (tx) => {
        for (const item of parseResult.validRows) {
          const isUpdate = existingCodesSet.has(item.code);

          await tx.product.upsert({
            where: { code: item.code },
            update: {
              title: item.title,
              description: item.description,
              fullDescription: item.fullDescription,
              price: item.price,
              oldPrice: item.oldPrice,
              quantity: item.quantity,
              category: item.category,
              image: item.image,
            },
            create: {
              code: item.code,
              title: item.title,
              description: item.description,
              fullDescription: item.fullDescription,
              price: item.price,
              oldPrice: item.oldPrice,
              quantity: item.quantity,
              category: item.category,
              image: item.image,
            },
          });

          if (isUpdate) {
            updatedCount++;
          } else {
            createdCount++;
          }
        }
      },
      { timeout: 60000 },
    );

    return res.status(200).json({
      success: true,
      message: "تم استيراد وتحديث المنتجات بنجاح",
      data: {
        totalProcessed: parseResult.totalRows,
        importedCount: parseResult.validRows.length,
        createdCount,
        updatedCount,
        invalidCount: parseResult.invalidRows.length,
        errors: parseResult.allErrors,
      },
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "فشلت عملية استيراد المنتجات",
    });
  }
}
