import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import AuthProvider from "@/components/auth/AuthProvider";
import { CartNotificationProvider } from "@/components/cart/CartNotificationProvider";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import ConditionalLayout from "@/components/layout/ConditionalLayout";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NextTicaret - Modern E-ticaret Platformu",
  description: "Modern, hızlı ve güvenli alışveriş deneyimi",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <ThemeProvider defaultTheme="system" attribute="class" enableSystem>
          <AuthProvider>
            <ConditionalLayout>{children}</ConditionalLayout>
            <CartNotificationProvider />
            <Toaster
              position="top-right"
              expand={true}
              richColors={true}
              closeButton={true}
              toastOptions={{
                style: {
                  background: "#fff",
                  border: "1px solid #e5e7eb",
                  color: "#374151",
                },
                className: "my-toast",
                duration: 4000,
              }}
            />
          </AuthProvider>
        </ThemeProvider>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
