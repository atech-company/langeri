import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/store/catalog-browser";
import { PageIntro } from "@/components/store/page-intro";

export const metadata: Metadata = {
  title: "Shop all pieces",
  description: "Browse the full MUSE collection: lingerie, sleepwear, clothing and accessories designed in Beirut.",
};

export default function ShopPage() {
  return (
    <>
      <PageIntro
        eyebrow="The collection"
        title="All pieces"
        description="Lingerie, sleepwear, considered clothing and the small things in between — all designed in Beirut, made in small batches."
        breadcrumbs={[{ label: "Shop" }]}
      />
      <div className="container-luxe py-10 md:py-12">
        <CatalogBrowser />
      </div>
    </>
  );
}
