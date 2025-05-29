import LoginForm from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  // If user is already logged in, redirect to home
  const user = await getCurrentUser();
  if (user) {
    redirect("/");
  }

  return <LoginForm />;
}

export const metadata = {
  title: "Giriş Yap",
  description: "Hesabınıza giriş yapın",
};
