import type { Metadata } from "next";
import { AuthView } from "@/components/store/auth-view";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Join Lingerie Queen for faster checkout, saved addresses and a personal wishlist.",
  robots: { index: false, follow: true },
};

export default function RegisterPage() {
  return <AuthView mode="register" />;
}
