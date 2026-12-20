import type { Metadata } from "next";
import { ProductDetail } from "@/components/store/product-detail";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1";

async function getProduct(slug: string) {
  try {
    const response = await fetch(`${apiUrl}/products/${slug}`, { cache: "no-store" });
    if (!response.ok) return null;
    const payload = (await response.json()) as { data: { product: Product; average_rating: number | null } };
    return payload.data.product;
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
  const product = await getProduct(slug);

  if (!product) {
    return { title: "Piece not found" };
  }

  return {
    title: product.seo_title ?? product.name,
    description: product.seo_description ?? product.short_description ?? undefined,
    openGraph: {
      title: product.name,
      description: product.short_description ?? undefined,
      images: product.thumbnail_url ? [{ url: product.thumbnail_url }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);

  const jsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.short_description ?? product.description,
        sku: product.sku,
        image: product.thumbnail_url ? [product.thumbnail_url] : undefined,
        brand: { "@type": "Brand", name: product.brand?.name ?? "Lingerie Queen" },
        offers: {
          "@type": "Offer",
          priceCurrency: "SYP",
          price: product.effective_price,
          availability:
            (product.variants ?? []).some((variant) => variant.stock > 0) || !product.variants?.length
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
        },
        aggregateRating:
          product.reviews && product.reviews.length > 0
            ? {
                "@type": "AggregateRating",
                ratingValue: (
                  product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length
                ).toFixed(1),
                reviewCount: product.reviews.length,
              }
            : undefined,
      }
    : null;

  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      ) : null}
      <ProductDetail slug={slug} />
    </>
  );
}
