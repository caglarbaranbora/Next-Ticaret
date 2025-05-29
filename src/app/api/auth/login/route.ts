import { NextRequest } from "next/server";
import { loginUser } from "@/lib/auth";
import { apiResponse, apiError, isValidEmail } from "@/lib/utils";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validation
    if (!email || !password) {
      return apiError("Email ve şifre zorunludur", 400);
    }

    if (!isValidEmail(email)) {
      return apiError("Geçersiz email adresi", 400);
    }

    // Login user
    const result = await loginUser(email, password);

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set("auth-token", result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return apiResponse({
      message: "Giriş başarılı",
      user: result.user,
    });
  } catch (error: any) {
    console.error("Login error:", error);
    return apiError(error.message || "Giriş sırasında bir hata oluştu", 500);
  }
}
