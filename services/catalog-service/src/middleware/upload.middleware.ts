import multer from "multer";

const storage = multer.memoryStorage();

export const uploadExcelMiddleware = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (
      file.mimetype ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      file.originalname.toLowerCase().endsWith(".xlsx")
    ) {
      cb(null, true);
    } else {
      cb(new Error("يرجى اختيار ملف Excel بصيغة .xlsx فقط"));
    }
  },
});
