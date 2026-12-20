import type { Metadata } from "next";
import { AuthView } from "@/components/store/auth-view";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Lingerie Queen account to follow orders, save addresses and keep a wishlist.",
  robots: { index: false, follow: true },
};

export default function LoginPage() {
  return <AuthView mode="login" />;
}
