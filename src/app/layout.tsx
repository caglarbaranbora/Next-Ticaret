import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import AuthProvider from "@/components/auth/AuthProvider";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { CartNotificationProvider } from "@/components/cart/CartNotificationProvider";
import { ThemeProvider } from "next-themes";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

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
            <Header />
            <main>{children}</main>
            <Footer />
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
