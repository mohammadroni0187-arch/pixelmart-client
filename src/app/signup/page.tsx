import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Create Account | PixelMart",
  description: "Create a free PixelMart account.",
};

export default function SignupPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Join PixelMart as a buyer — or start selling your own work."
    >
      <SignupForm />
    </AuthShell>
  );
}
