import { AccountOrderDetail } from "@/components/account/account-order-detail";

export default async function AccountOrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  return <AccountOrderDetail orderNumber={orderNumber} />;
}
