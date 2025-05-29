import RegisterForm from "@/components/auth/RegisterForm";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function RegisterPage() {
  // If user is already logged in, redirect to home
  const user = await getCurrentUser();
  if (user) {
    redirect("/");
  }

  return <RegisterForm />;
}

export const metadata = {
  title: "Kayıt Ol",
  description: "Yeni hesap oluşturun",
};
