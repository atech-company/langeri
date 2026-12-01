import type { Metadata } from "next";
import { CustomerDetailView } from "@/components/admin/customer-detail-view";

export const metadata: Metadata = {
  title: "Customer",
};

export default async function AdminCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerDetailView customerId={Number(id)} />;
}
