import ExcelJS from "exceljs";
import type { Product } from "../generated/prisma/index.js";

export interface ParsedProductRow {
  rowNumber: number;
  code: string;
  title: string;
  price: number;
  oldPrice: number | null;
  quantity: number;
  category: string;
  image: string;
  description: string;
  fullDescription: string | null;
}

export interface RowValidationError {
  row: number;
  code?: string;
  field: string;
  message: string;
}

export interface ExcelParseResult {
  totalRows: number;
  validRows: ParsedProductRow[];
  invalidRows: { rowNumber: number; errors: RowValidationError[] }[];
  allErrors: RowValidationError[];
}

function getCellValue(cell: ExcelJS.Cell): any {
  const val = cell.value;
  if (val === null || val === undefined) return "";
  if (typeof val === "object") {
    if ("text" in val && typeof (val as any).text === "string") {
      return (val as any).text.trim();
    }
    if ("result" in val) {
      return (val as any).result;
    }
    if ("richText" in val && Array.isArray((val as any).richText)) {
      return (val as any).richText
        .map((t: any) => t.text)
        .join("")
        .trim();
    }
    if ("hyperlink" in val && "text" in val) {
      return (val as any).text || (val as any).hyperlink;
    }
  }
  if (typeof val === "string") return val.trim();
  return val;
}

export async function generateProductsExcel(
  products: Product[],
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "YallaKora";
  workbook.lastModifiedBy = "YallaKora Management";
  workbook.created = new Date();
  workbook.modified = new Date();

  const worksheet = workbook.addWorksheet("قائمة المنتجات", {
    views: [{ state: "frozen", xSplit: 0, ySplit: 1, rightToLeft: true }],
  });

  worksheet.columns = [
    { header: "Code", key: "code", width: 16 },
    { header: "Title", key: "title", width: 36 },
    { header: "Price", key: "price", width: 14 },
    { header: "OldPrice", key: "oldPrice", width: 14 },
    { header: "Quantity", key: "quantity", width: 14 },
    { header: "Category", key: "category", width: 24 },
    { header: "Image", key: "image", width: 36 },
    { header: "Desc", key: "description", width: 40 },
    { header: "FullDesc", key: "fullDescription", width: 44 },
  ];

  const headerRow = worksheet.getRow(1);
  headerRow.height = 30;

  headerRow.eachCell((cell) => {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF0F766E" },
    };
    cell.font = {
      name: "Arial",
      size: 11,
      bold: true,
      color: { argb: "FFFFFFFF" },
    };
    cell.alignment = {
      vertical: "middle",
      horizontal: "center",
      wrapText: true,
    };
    cell.border = {
      top: { style: "thin", color: { argb: "FF115E59" } },
      bottom: { style: "medium", color: { argb: "FF134E4A" } },
      left: { style: "thin", color: { argb: "FF115E59" } },
      right: { style: "thin", color: { argb: "FF115E59" } },
    };
  });

  products.forEach((product, index) => {
    const row = worksheet.addRow({
      code: product.code,
      title: product.title,
      price: Number(product.price),
      oldPrice:
        product.oldPrice !== null && product.oldPrice !== undefined
          ? Number(product.oldPrice)
          : "",
      quantity: Number(product.quantity) || 0,
      category: product.category || "",
      image: product.image || "",
      description: product.description || "",
      fullDescription: product.fullDescription || "",
    });

    row.height = 24;

    const isEven = index % 2 === 0;
    const bgArgb = isEven ? "FFFFFFFF" : "FFF9FAFB";

    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: bgArgb },
      };
      cell.font = {
        name: "Arial",
        size: 10,
        color: { argb: "FF1F2937" },
      };
      cell.border = {
        top: { style: "thin", color: { argb: "FFE5E7EB" } },
        bottom: { style: "thin", color: { argb: "FFE5E7EB" } },
        left: { style: "thin", color: { argb: "FFE5E7EB" } },
        right: { style: "thin", color: { argb: "FFE5E7EB" } },
      };

      if (
        colNumber === 1 ||
        colNumber === 3 ||
        colNumber === 4 ||
        colNumber === 5
      ) {
        cell.alignment = { vertical: "middle", horizontal: "center" };
      } else {
        cell.alignment = { vertical: "middle", horizontal: "right" };
      }
    });
  });

  worksheet.autoFilter = { from: "A1", to: "I1" };

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

export async function parseProductsExcel(
  fileBuffer: Buffer,
): Promise<ExcelParseResult> {
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(fileBuffer as any);
  } catch {
    throw new Error(
      "تعذر قراءة ملف Excel، يرجى التأكد من أن الملف بصيغة .xlsx صالحة وغير تالف",
    );
  }

  const worksheet = workbook.worksheets[0];
  if (!worksheet || worksheet.rowCount < 2) {
    throw new Error("ملف Excel فارغ أو لا يحتوي على صفوف بيانات للمنتجات");
  }

  const headerMap = new Map<string, number>();
  const headerRow = worksheet.getRow(1);

  headerRow.eachCell((cell, colNumber) => {
    const val = String(getCellValue(cell) || "")
      .toLowerCase()
      .replace(/[\s_-]/g, "");
    if (val) {
      headerMap.set(val, colNumber);
    }
  });

  const getColIndex = (...aliases: string[]): number | undefined => {
    for (const alias of aliases) {
      const clean = alias.toLowerCase().replace(/[\s_-]/g, "");
      if (headerMap.has(clean)) {
        return headerMap.get(clean);
      }
    }
    return undefined;
  };

  const colCode = getColIndex(
    "code",
    "كود",
    "الكود",
    "رقم_المنتج",
    "رقم_المنتج",
  );
  const colTitle = getColIndex(
    "title",
    "عنوان",
    "العنوان",
    "اسم_المنتج",
    "اسم_المنتج",
  );
  const colPrice = getColIndex("price", "السعر", "سعر_البيع");
  const colOldPrice = getColIndex(
    "oldprice",
    "السعر_القديم",
    "السعر_قبل_الخصم",
  );
  const colQuantity = getColIndex("quantity", "الكمية", "المخزون");
  const colCategory = getColIndex("category", "القسم", "التصنيف");
  const colImage = getColIndex("image", "الصورة", "رابط_الصورة");
  const colDesc = getColIndex("desc", "description", "الوصف", "نبذة");
  const colFullDesc = getColIndex(
    "fulldesc",
    "fulldecs",
    "fulldescription",
    "الوصف_الكامل",
  );

  const missingHeaders: string[] = [];
  if (!colCode) missingHeaders.push("Code");
  if (!colTitle) missingHeaders.push("Title");
  if (!colPrice) missingHeaders.push("Price");
  if (!colCategory) missingHeaders.push("Category");
  if (!colImage) missingHeaders.push("Image");

  if (missingHeaders.length > 0) {
    throw new Error(
      `أعمدة إلزامية مفقودة في ملف Excel: [${missingHeaders.join(", ")}]. يرجى التأكد من مطابقة القالب المطلوب.`,
    );
  }

  const validRows: ParsedProductRow[] = [];
  const invalidRows: { rowNumber: number; errors: RowValidationError[] }[] = [];
  const allErrors: RowValidationError[] = [];
  const seenCodesInFile = new Map<string, number>();

  let totalProcessedRows = 0;

  for (let r = 2; r <= worksheet.rowCount; r++) {
    const row = worksheet.getRow(r);

    let isRowEmpty = true;
    row.eachCell((cell) => {
      if (getCellValue(cell) !== "") isRowEmpty = false;
    });

    if (isRowEmpty) continue;

    totalProcessedRows++;
    const rowErrors: RowValidationError[] = [];

    const rawCode = colCode ? getCellValue(row.getCell(colCode)) : "";
    const rawTitle = colTitle ? getCellValue(row.getCell(colTitle)) : "";
    const rawPrice = colPrice ? getCellValue(row.getCell(colPrice)) : "";
    const rawOldPrice = colOldPrice
      ? getCellValue(row.getCell(colOldPrice))
      : "";
    const rawQuantity = colQuantity
      ? getCellValue(row.getCell(colQuantity))
      : "";
    const rawCategory = colCategory
      ? getCellValue(row.getCell(colCategory))
      : "";
    const rawImage = colImage ? getCellValue(row.getCell(colImage)) : "";
    const rawDesc = colDesc ? getCellValue(row.getCell(colDesc)) : "";
    const rawFullDesc = colFullDesc
      ? getCellValue(row.getCell(colFullDesc))
      : "";

    let codeStr = "";
    if (rawCode === "" || rawCode === null || rawCode === undefined) {
      rowErrors.push({
        row: r,
        field: "Code",
        message: "كود المنتج (Code) مطلوب",
      });
    } else {
      codeStr = String(rawCode).trim();
      if (seenCodesInFile.has(codeStr)) {
        const previousRow = seenCodesInFile.get(codeStr);
        rowErrors.push({
          row: r,
          code: codeStr,
          field: "Code",
          message: `كود المنتج مكرر داخل نفس الملف في السطر ${previousRow} والسطر ${r}`,
        });
      } else {
        seenCodesInFile.set(codeStr, r);
      }
    }

    const titleStr = String(rawTitle || "").trim();
    if (!titleStr) {
      rowErrors.push({
        row: r,
        code: codeStr,
        field: "Title",
        message: "اسم المنتج (Title) مطلوب ولا يمكن أن يكون فارغاً",
      });
    }

    let priceNum = NaN;
    if (rawPrice === "" || rawPrice === null || rawPrice === undefined) {
      rowErrors.push({
        row: r,
        code: codeStr,
        field: "Price",
        message: "سعر المنتج (Price) مطلوب",
      });
    } else {
      priceNum = Number(rawPrice);
      if (isNaN(priceNum) || priceNum <= 0) {
        rowErrors.push({
          row: r,
          code: codeStr,
          field: "Price",
          message: `سعر المنتج غير صالح: "${rawPrice}" (يجب أن يكون رقماً أكبر من الصفر)`,
        });
      }
    }

    let oldPriceNum: number | null = null;
    if (
      rawOldPrice !== "" &&
      rawOldPrice !== null &&
      rawOldPrice !== undefined
    ) {
      const parsedOldPrice = Number(rawOldPrice);
      if (isNaN(parsedOldPrice) || parsedOldPrice < 0) {
        rowErrors.push({
          row: r,
          code: codeStr,
          field: "OldPrice",
          message: `السعر القديم غير صالح: "${rawOldPrice}"`,
        });
      } else {
        oldPriceNum = Math.round(parsedOldPrice);
      }
    }

    const categoryStr = String(rawCategory || "").trim();
    if (!categoryStr) {
      rowErrors.push({
        row: r,
        code: codeStr,
        field: "Category",
        message: "تصنيف المنتج (Category) مطلوب",
      });
    }

    const imageStr = String(rawImage || "").trim();
    if (!imageStr) {
      rowErrors.push({
        row: r,
        code: codeStr,
        field: "Image",
        message: "رابط صورة المنتج (Image) مطلوب",
      });
    }

    let quantityNum = 0;
    if (
      rawQuantity !== "" &&
      rawQuantity !== null &&
      rawQuantity !== undefined
    ) {
      const parsedQty = Number(rawQuantity);
      if (isNaN(parsedQty) || parsedQty < 0 || !Number.isInteger(parsedQty)) {
        rowErrors.push({
          row: r,
          code: codeStr,
          field: "Quantity",
          message: `الكمية غير صالحة: "${rawQuantity}" (يجب أن تكون رقماً صحيحاً صفر أو أكبر)`,
        });
      } else {
        quantityNum = parsedQty;
      }
    }

    const descStr = String(rawDesc || "").trim() || titleStr;
    const fullDescStr = String(rawFullDesc || "").trim() || null;

    if (rowErrors.length > 0) {
      invalidRows.push({ rowNumber: r, errors: rowErrors });
      allErrors.push(...rowErrors);
    } else {
      validRows.push({
        rowNumber: r,
        code: codeStr,
        title: titleStr,
        price: Math.round(priceNum),
        oldPrice: oldPriceNum,
        quantity: quantityNum,
        category: categoryStr,
        image: imageStr,
        description: descStr,
        fullDescription: fullDescStr,
      });
    }
  }

  return {
    totalRows: totalProcessedRows,
    validRows,
    invalidRows,
    allErrors,
  };
}
