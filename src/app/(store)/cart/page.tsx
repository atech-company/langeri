import type { Metadata } from "next";
import { CartView } from "@/components/store/cart-view";

export const metadata: Metadata = {
  title: "Shopping bag",
  description: "Review your Lingerie Queen selection before checkout.",
};

export default function CartPage() {
  return <CartView />;
}
