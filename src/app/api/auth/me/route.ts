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
  } catch (error: any) {
    console.error("Me API error:", error);
    return apiError("Kullanıcı bilgileri alınamadı", 500);
  }
}
