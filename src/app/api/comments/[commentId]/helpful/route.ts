import { NextRequest, NextResponse } from "next/server";

// Mock helpful data (gerçek uygulamada veritabanında tutulacak)
const helpfulVotes: Record<string, { helpful: number; notHelpful: number }> =
  {};

// POST - Yorumu faydalı/faydalı değil olarak işaretle
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ commentId: string }> }
) {
  try {
    const { helpful } = await request.json();
    const { commentId } = await params;

    // Validation
    if (typeof helpful !== "boolean") {
      return NextResponse.json({ error: "Geçersiz değer" }, { status: 400 });
    }

    // Mock voting logic - gerçek uygulamada kullanıcı ID'si ile kontrol edilecek
    if (!helpfulVotes[commentId]) {
      helpfulVotes[commentId] = { helpful: 0, notHelpful: 0 };
    }

    if (helpful) {
      helpfulVotes[commentId].helpful += 1;
    } else {
      helpfulVotes[commentId].notHelpful += 1;
    }

    // Mock response
    return NextResponse.json({
      success: true,
      message: helpful
        ? "Faydalı olarak işaretlendi"
        : "Faydalı değil olarak işaretlendi",
      counts: helpfulVotes[commentId],
    });
  } catch (error) {
    console.error("Failed to mark comment as helpful:", error);
    return NextResponse.json(
      { error: "İşlem sırasında bir hata oluştu" },
      { status: 500 }
    );
  }
}
