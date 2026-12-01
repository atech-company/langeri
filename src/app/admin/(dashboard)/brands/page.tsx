import type { Metadata } from "next";
import { BrandsView } from "@/components/admin/brands-view";

export const metadata: Metadata = {
  title: "Brands",
};

export default function AdminBrandsPage() {
  return <BrandsView />;
}
