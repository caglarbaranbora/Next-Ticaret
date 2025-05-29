import { cookies } from "next/headers";
import { apiResponse, apiError } from "@/lib/utils";

export async function POST() {
  try {
    const cookieStore = await cookies();

    // Clear the auth token cookie
    cookieStore.delete("auth-token");

    return apiResponse({
      message: "Çıkış başarılı",
    });
  } catch (error: unknown) {
    console.error("Logout error:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Çıkış sırasında bir hata oluştu";
    return apiError(errorMessage, 500);
  }
}
