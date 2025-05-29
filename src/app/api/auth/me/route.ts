import { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";
import { apiResponse, apiError } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const user = await verifyToken(request);

    if (!user) {
      return apiError("Oturum bulunamadı", 401);
    }

    return apiResponse({ user });
  } catch (error: unknown) {
    console.error("Get current user error:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Kullanıcı bilgileri alınamadı";
    return apiError(errorMessage, 500);
  }
}
