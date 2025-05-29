import { NextRequest } from "next/server";
import { registerUser } from "@/lib/auth";
import {
  apiResponse,
  apiError,
  isValidEmail,
  isValidPassword,
} from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password } = body;

    // Validation
    if (!name || !email || !password) {
      return apiError("Tüm alanlar zorunludur", 400);
    }

    if (name.length < 2) {
      return apiError("İsim en az 2 karakter olmalıdır", 400);
    }

    if (!isValidEmail(email)) {
      return apiError("Geçersiz email adresi", 400);
    }

    if (!isValidPassword(password)) {
      return apiError("Şifre en az 8 karakter olmalıdır", 400);
    }

    // Register user
    const user = await registerUser({ name, email, password });

    return apiResponse(
      {
        message: "Kayıt başarılı",
        user,
      },
      201
    );
  } catch (error: any) {
    console.error("Register error:", error);
    return apiError(error.message || "Kayıt sırasında bir hata oluştu", 500);
  }
}
