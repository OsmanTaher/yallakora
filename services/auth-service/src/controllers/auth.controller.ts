import type { Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../auth.js";
import { prisma } from "../lib/prisma.js";

const EGYPTIAN_PHONE_REGEX = /^01[0125][0-9]{8}$/;

export async function registerHandler(req: Request, res: Response) {
  try {
    const { name, phone, email, password, image } = req.body;

    if (!name || !String(name).trim() || !phone || !email || !password) {
      return res.status(400).json({
        success: false,
        message:
          "جميع الحقول مطلوبة (الاسم، رقم الهاتف، البريد الإلكتروني، كلمة المرور)",
      });
    }

    const trimmedPhone = String(phone).trim();
    if (!EGYPTIAN_PHONE_REGEX.test(trimmedPhone)) {
      return res.status(400).json({
        success: false,
        message:
          "رقم الهاتف غير صالح، يجب أن يبدأ بـ 010 أو 011 أو 012 أو 015 ويتكون من 11 رقماً",
      });
    }

    const trimmedEmail = String(email).trim().toLowerCase();

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email: trimmedEmail }, { phone: trimmedPhone }],
      },
    });

    if (existing) {
      if (existing.email === trimmedEmail) {
        return res.status(400).json({
          success: false,
          message: "البريد الإلكتروني مسجل بالفعل بحساب آخر",
        });
      }
      if (existing.phone === trimmedPhone) {
        return res.status(400).json({
          success: false,
          message: "رقم الهاتف مسجل بالفعل بحساب آخر",
        });
      }
    }

    const response = await auth.api.signUpEmail({
      body: {
        name: String(name).trim(),
        email: trimmedEmail,
        password: String(password),
        phone: trimmedPhone,
        image: image ? String(image).trim() : undefined,
      },
      asResponse: false,
    });

    if (image && response?.user?.id) {
      await prisma.user.update({
        where: { id: response.user.id },
        data: { image: String(image).trim() },
      });
      response.user.image = String(image).trim();
    }

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: response,
    });
  } catch (error: any) {
    console.error("Error registering user with Better Auth:", error);
    return res.status(400).json({
      success: false,
      message: error?.message || "تعذر إنشاء الحساب، يرجى المحاولة لاحقاً",
    });
  }
}

export async function loginHandler(req: Request, res: Response) {
  try {
    const { identifier, email, phone, password } = req.body;
    const loginInput = (identifier || email || phone || "").trim();

    if (!loginInput || !password) {
      return res.status(400).json({
        success: false,
        message: "يرجى إدخال البريد الإلكتروني (أو رقم الهاتف) وكلمة المرور",
      });
    }

    let targetEmail = loginInput.toLowerCase();

    if (!loginInput.includes("@")) {
      const userByPhone = await prisma.user.findUnique({
        where: { phone: loginInput },
        select: { email: true },
      });

      if (!userByPhone) {
        return res.status(401).json({
          success: false,
          message: "رقم الهاتف أو كلمة المرور غير صحيحة",
        });
      }

      targetEmail = userByPhone.email;
    }

    const response = await auth.api.signInEmail({
      body: {
        email: targetEmail,
        password: String(password),
      },
      asResponse: false,
    });

    return res.status(200).json({
      success: true,
      message: "User logged in successfully",
      data: response,
    });
  } catch (error: any) {
    console.error("Error logging in:", error);
    return res.status(401).json({
      success: false,
      message: "بيانات الدخول غير صحيحة، تأكد من الإيميل/الهاتف وكلمة المرور",
    });
  }
}

export async function meHandler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session || !session.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized - No active session",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user: session.user,
        session: session.session,
      },
    });
  } catch (error) {
    console.error("Error fetching me session:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while fetching session",
    });
  }
}

export async function profileHandler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session || !session.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized - Please login first",
      });
    }

    const { name, phone, image } = req.body;

    if (!name && !phone && image === undefined) {
      return res.status(400).json({
        success: false,
        message: "يرجى تقديم اسم أو رقم هاتف أو صورة شخصية للتحديث",
      });
    }

    const trimmedPhone = phone ? String(phone).trim() : undefined;
    if (trimmedPhone && !EGYPTIAN_PHONE_REGEX.test(trimmedPhone)) {
      return res.status(400).json({
        success: false,
        message:
          "رقم الهاتف غير صالح، يجب أن يبدأ بـ 010 أو 011 أو 012 أو 015 ويتكون من 11 رقماً",
      });
    }

    if (trimmedPhone && trimmedPhone !== session.user.phone) {
      const phoneTaken = await prisma.user.findUnique({
        where: { phone: trimmedPhone },
      });

      if (phoneTaken) {
        return res.status(409).json({
          success: false,
          message: "هذا الرقم مسجل بالفعل بحساب آخر",
        });
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...(name ? { name: String(name).trim() } : {}),
        ...(trimmedPhone ? { phone: trimmedPhone } : {}),
        ...(image !== undefined
          ? { image: image ? String(image).trim() : null }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        image: true,
        role: true,
        updatedAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while updating profile",
    });
  }
}

export async function deleteAccountHandler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session || !session.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized - Please login first",
      });
    }

    const userId = session.user.id;

    await prisma.$transaction(async (tx) => {
      await tx.session.deleteMany({ where: { userId } });
      await tx.account.deleteMany({ where: { userId } });
      await tx.user.delete({ where: { id: userId } });
    });

    return res.status(200).json({
      success: true,
      message: "تم حذف الحساب وكافة الجلسات المرتبطة به بنجاح",
    });
  } catch (error) {
    console.error("Error deleting account:", error);
    return res.status(500).json({
      success: false,
      message: "حدث خطأ أثناء محاولة حذف الحساب",
    });
  }
}
