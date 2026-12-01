import type { Metadata } from "next";
import { PagesView } from "@/components/admin/pages-view";

export const metadata: Metadata = {
  title: "Pages",
};

export default function AdminPagesPage() {
  return <PagesView />;
}
