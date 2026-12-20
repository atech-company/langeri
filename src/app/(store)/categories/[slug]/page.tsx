import type { Metadata } from "next";
import Link from "next/link";
import { CatalogBrowser } from "@/components/store/catalog-browser";
import { PageIntro } from "@/components/store/page-intro";
import type { Category } from "@/lib/types";

export const dynamic = "force-dynamic";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1";

async function getCategory(slug: string) {
  try {
    const response = await fetch(`${apiUrl}/categories/${slug}`, { cache: "no-store" });
    if (!response.ok) return null;
    const payload = (await response.json()) as { data: { category: Category } };
    return payload.data.category;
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
  const category = await getCategory(slug);
  const title = category?.name ?? slug.replace(/-/g, " ");
  return {
    title,
    description:
      category?.seo_description ??
      category?.description ??
      `Shop ${title} at Lingerie Queen — soft fabrics, considered fits, delivered across Syria.`,
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategory(slug);
  const title = category?.name ?? "The collection";

  return (
    <>
      <PageIntro
        eyebrow={category?.parent_id ? "Category" : "Shop by category"}
        title={title}
        description={category?.description ?? undefined}
        breadcrumbs={[
          { label: "Shop", href: "/shop" },
          { label: title },
        ]}
      />

      {category?.children && category.children.length > 0 ? (
        <div className="border-b border-line">
          <div className="container-luxe flex gap-2 overflow-x-auto py-3.5 no-scrollbar">
            {category.children.map((child) => (
              <Link
                key={child.id}
                href={`/categories/${child.slug}`}
                className="whitespace-nowrap border border-line px-3.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-stone transition-colors hover:border-ink hover:text-ink"
              >
                {child.name}
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      <div className="container-luxe py-10 md:py-12">
        <CatalogBrowser preset={{ category: slug }} hideCategories />
      </div>
    </>
  );
}
