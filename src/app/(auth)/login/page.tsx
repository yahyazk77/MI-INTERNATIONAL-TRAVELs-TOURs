import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to the MI International Travels And Tours demonstration customer portal or admin workspace.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return <LoginForm />;
}
