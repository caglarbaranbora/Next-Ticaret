import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Mock email test
    console.log("Testing email with settings:", body);

    // Simulate delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    return NextResponse.json({
      message: "Test e-postası gönderildi",
      success: true,
    });
  } catch (error) {
    console.error("Email test error:", error);
    return NextResponse.json(
      { error: "E-posta testi başarısız" },
      { status: 500 }
    );
  }
}
