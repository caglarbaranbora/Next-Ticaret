import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

// Rate limiting storage
const rateLimitMap = new Map<string, { count: number; timestamp: number }>();

// HTTPS redirect function
function redirectToHTTPS(request: NextRequest): NextResponse | null {
  // Skip HTTPS redirect in development
  if (process.env.NODE_ENV === "development") {
    return null;
  }

  const proto = request.headers.get("x-forwarded-proto");
  const host = request.headers.get("host");

  if (proto === "http") {
    const httpsUrl = `https://${host}${request.nextUrl.pathname}${request.nextUrl.search}`;
    return NextResponse.redirect(httpsUrl, 301);
  }

  return null;
}

// Enhanced rate limiting
function checkRateLimit(
  request: NextRequest,
  limit: number,
  windowMs: number
): boolean {
  const ip =
    request.headers.get("x-forwarded-for") ||
    request.headers.get("x-real-ip") ||
    "anonymous";
  const key = `${ip}:${request.nextUrl.pathname}`;
  const now = Date.now();

  const record = rateLimitMap.get(key);

  if (!record) {
    rateLimitMap.set(key, { count: 1, timestamp: now });
    return true;
  }

  // Reset if window has passed
  if (now - record.timestamp > windowMs) {
    rateLimitMap.set(key, { count: 1, timestamp: now });
    return true;
  }

  // Check if under limit
  if (record.count < limit) {
    record.count++;
    return true;
  }

  return false;
}

// Clean up old rate limit entries
setInterval(() => {
  const now = Date.now();
  const maxAge = 15 * 60 * 1000; // 15 minutes

  for (const [key, record] of rateLimitMap.entries()) {
    if (now - record.timestamp > maxAge) {
      rateLimitMap.delete(key);
    }
  }
}, 60000); // Clean every minute

// Edge Runtime uyumlu JWT verification
async function verifyJWTEdge(token: string): Promise<any> {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return null;
    }

    const encoder = new TextEncoder();
    const secretKey = encoder.encode(secret);

    const { payload } = await jwtVerify(token, secretKey);
    return payload;
  } catch (error) {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check for HTTPS redirect
  const httpsRedirect = redirectToHTTPS(request);
  if (httpsRedirect) {
    return httpsRedirect;
  }

  const response = NextResponse.next();

  // Enhanced Security Headers
  response.headers.set("X-DNS-Prefetch-Control", "off");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "geolocation=(), microphone=(), camera=()"
  );

  // Strict Transport Security (HSTS)
  if (process.env.NODE_ENV === "production") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains; preload"
    );
  }

  // Enhanced Content Security Policy
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https: blob:",
    "connect-src 'self' https: https://va.vercel-scripts.com https://vitals.vercel-insights.com",
    "frame-ancestors 'none'",
  ].join("; ");

  response.headers.set("Content-Security-Policy", csp);

  // Rate limiting for different endpoints
  if (process.env.NODE_ENV !== "development") {
    if (pathname.startsWith("/api/auth/")) {
      if (!checkRateLimit(request, 100, 15 * 60 * 1000)) {
        // 100 requests per 15 minutes (artırıldı)
        return new NextResponse("Rate limit exceeded", { status: 429 });
      }
    } else if (pathname.startsWith("/api/")) {
      if (!checkRateLimit(request, 200, 15 * 60 * 1000)) {
        // 200 requests per 15 minutes (artırıldı)
        return new NextResponse("Rate limit exceeded", { status: 429 });
      }
    }
  }

  // Admin route protection
  if (pathname.startsWith("/admin")) {
    const token = request.cookies.get("auth-token")?.value;

    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    try {
      const payload = await verifyJWTEdge(token);

      if (!payload) {
        return NextResponse.redirect(new URL("/login", request.url));
      }

      if (!payload.userId) {
        return NextResponse.redirect(new URL("/login", request.url));
      }

      if (payload.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/login", request.url));
      }
    } catch (error) {
      console.error("Middleware JWT verification failed:", error);
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // User dashboard protection
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/profile")) {
    const token = request.cookies.get("auth-token")?.value;

    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    try {
      const payload = await verifyJWTEdge(token);
      if (!payload) {
        return NextResponse.redirect(new URL("/login", request.url));
      }
    } catch (error) {
      console.error("JWT verification failed:", error);
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
