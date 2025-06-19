import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { content } = await request.json();
    if (!content?.trim()) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    // Add reply
    await prisma.messageReply.create({
      data: {
        messageId: id,
        content: content.trim(),
        isAdmin: true,
      },
    });

    // Update message status to replied
    await prisma.message.update({
      where: { id },
      data: { status: "replied" },
    });

    // Fetch updated message with replies
    const updatedMessage = await prisma.message.findUnique({
      where: { id },
      include: {
        replies: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!updatedMessage) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    // Transform data to match frontend interface
    const transformedMessage = {
      id: updatedMessage.id,
      subject: updatedMessage.subject,
      content: updatedMessage.content,
      type: updatedMessage.type,
      status: updatedMessage.status,
      priority: updatedMessage.priority,
      sender: {
        id: updatedMessage.senderId,
        name: updatedMessage.senderName,
        email: updatedMessage.senderEmail,
      },
      replies: updatedMessage.replies,
      createdAt: updatedMessage.createdAt.toISOString(),
      updatedAt: updatedMessage.updatedAt.toISOString(),
    };

    return NextResponse.json(transformedMessage);
  } catch (error) {
    console.error("Failed to send reply:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
