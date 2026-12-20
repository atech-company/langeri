import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/store/catalog-browser";
import { PageIntro } from "@/components/store/page-intro";
import type { Collection } from "@/lib/types";

export const dynamic = "force-dynamic";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1";

async function getCollection(slug: string) {
  try {
    const response = await fetch(`${apiUrl}/collections/${slug}`, { cache: "no-store" });
    if (!response.ok) return null;
    const payload = (await response.json()) as { data: { collection: Collection } };
    return payload.data.collection;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollection(slug);
  const title = collection?.name ?? slug.replace(/-/g, " ");
  return {
    title,
    description:
      collection?.seo_description ??
      collection?.description ??
      `Discover ${title}, a curated Lingerie Queen edit.`,
  };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  const title = collection?.name ?? "The edit";

  return (
    <>
      <PageIntro
        eyebrow="Collection"
        title={title}
        description={collection?.description ?? undefined}
        breadcrumbs={[
          { label: "Collections", href: "/collections" },
          { label: title },
        ]}
      />
      <div className="container-luxe py-10 md:py-12">
        <CatalogBrowser preset={{ collection: slug }} hideCollections />
      </div>
    </>
  );
}
