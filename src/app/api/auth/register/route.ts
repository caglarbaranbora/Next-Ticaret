import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import {
  apiResponse,
  apiError,
  isValidEmail,
  isValidPassword,
  hashPassword,
  generateOTP,
  sanitizeHtml,
} from "@/lib/utils";
import { sendOTPEmail } from "@/lib/email";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      email,
      password,
      firstName,
      lastName,
      title,
      dateOfBirth,
      agreeToTerms,
      agreeToMarketing,
    } = body;

    // Validation
    if (!email) {
      return apiError("Email is required", 400);
    }

    if (!password) {
      return apiError("Password is required", 400);
    }

    if (!firstName) {
      return apiError("First name is required", 400);
    }

    if (!lastName) {
      return apiError("Last name is required", 400);
    }

    if (!title) {
      return apiError("Title is required", 400);
    }

    if (
      !dateOfBirth ||
      !dateOfBirth.day ||
      !dateOfBirth.month ||
      !dateOfBirth.year
    ) {
      return apiError("Date of birth is required", 400);
    }

    if (!agreeToTerms) {
      return apiError("You must agree to the terms and conditions", 400);
    }

    // Sanitize inputs
    const sanitizedFirstName = sanitizeHtml(firstName.trim());
    const sanitizedLastName = sanitizeHtml(lastName.trim());
    const sanitizedTitle = sanitizeHtml(title.trim());

    if (sanitizedFirstName.length < 2) {
      return apiError("First name must be at least 2 characters", 400);
    }

    if (sanitizedLastName.length < 2) {
      return apiError("Last name must be at least 2 characters", 400);
    }

    if (!isValidEmail(email)) {
      return apiError("Invalid email address", 400);
    }

    if (!isValidPassword(password)) {
      return apiError("Password must be at least 8 characters", 400);
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return apiError("This email address is already in use", 400);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Generate OTP
    const otpCode = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Parse date of birth
    const birthDate = new Date(
      parseInt(dateOfBirth.year),
      parseInt(dateOfBirth.month) - 1,
      parseInt(dateOfBirth.day)
    );

    if (isNaN(birthDate.getTime())) {
      return apiError("Invalid date of birth", 400);
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        password: hashedPassword,
        title: sanitizedTitle,
        firstName: sanitizedFirstName,
        lastName: sanitizedLastName,
        dateOfBirth: birthDate,
        agreeToTerms: Boolean(agreeToTerms),
        agreeToMarketing: Boolean(agreeToMarketing),
        otpCode,
        otpExpires,
        emailVerified: false,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        emailVerified: true,
      },
    });

    // Send OTP email
    try {
      const fullName = `${user.firstName} ${user.lastName}`;
      const emailSent = await sendOTPEmail(user.email, fullName, otpCode);

      if (!emailSent) {
        console.error("Failed to send OTP email to:", user.email);
        return apiError("Failed to send email. Please try again.", 500);
      }

      return apiResponse(
        {
          message:
            "Registration successful! Please enter the 6-digit verification code sent to your email.",
          user: {
            id: user.id,
            email: user.email,
            name: fullName,
          },
          otpSent: true,
        },
        201
      );
    } catch (emailError) {
      console.error("Email sending error:", emailError);
      return apiError("Failed to send email. Please try again.", 500);
    }
  } catch (error: any) {
    console.error("Register error:", error);
    return apiError(
      error.message || "An error occurred during registration",
      500
    );
  }
}
