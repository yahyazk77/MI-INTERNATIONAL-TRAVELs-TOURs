import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Create a demonstration customer account for the MI International Travels And Tours Umrah portal.",
  robots: { index: false, follow: false },
};

export default function SignupPage() {
  return <SignupForm />;
}
