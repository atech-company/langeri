import type { Metadata } from "next";
import { CollectionsView } from "@/components/admin/collections-view";

export const metadata: Metadata = {
  title: "Collections",
};

export default function AdminCollectionsPage() {
  return <CollectionsView />;
}
