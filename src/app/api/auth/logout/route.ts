import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { apiResponse } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    // Clear auth cookie
    const cookieStore = await cookies();
    cookieStore.set("auth-token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0,
      path: "/",
    });

    return apiResponse({
      message: "Çıkış başarılı",
    });
  } catch (error: any) {
    console.error("Logout error:", error);
    return apiResponse({
      message: "Çıkış başarılı",
    });
  }
}
