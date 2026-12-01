import type { Metadata } from "next";
import { AdminOrderDetailView } from "@/components/admin/order-detail-view";

export const metadata: Metadata = {
  title: "Order",
};

export default async function AdminOrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  return <AdminOrderDetailView orderNumber={orderNumber} />;
}
