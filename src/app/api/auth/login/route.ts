import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { verifyPassword, createJWT } from "@/lib/utils";
import { apiError, isValidEmail } from "@/lib/utils";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validation
    if (!email || !password) {
      return apiError("Email and password are required", 400);
    }

    if (!isValidEmail(email)) {
      return apiError("Invalid email address", 400);
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.isActive) {
      return apiError("Invalid email or password", 401);
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password);

    if (!isValidPassword) {
      return apiError("Invalid email or password", 401);
    }

    // Check if email is verified
    if (!user.emailVerified) {
      return apiError(
        "Please verify your email address. Check your email inbox.",
        403
      );
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
      },
    });

    // Create JWT token
    const token = createJWT({ userId: user.id, role: user.role } as any);

    // Create response with cookie
    const response = NextResponse.json({
      message: "Login successful",
      user: {
        id: user.id,
        email: user.email,
        name:
          (user.firstName + " " + user.lastName).trim() ||
          user.email.split("@")[0],
        role: user.role,
        emailVerified: user.emailVerified,
        isActive: user.isActive,
        createdAt: user.createdAt,
        lastLoginAt: new Date(),
      },
    });

    // Set cookie using NextResponse
    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Login error:", error);
    return apiError(error.message || "An error occurred during login", 500);
  }
}
