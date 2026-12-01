import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Page } from "@/lib/types";
import { sanitizeHtml, stripHtml } from "@/lib/utils";
import { PageIntro } from "@/components/store/page-intro";

export const dynamic = "force-dynamic";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1";

const houseLinks = [
  { slug: "about-us", label: "Our story" },
  { slug: "shipping-returns", label: "Shipping & returns" },
  { slug: "care-guide", label: "Care guide" },
  { slug: "privacy-policy", label: "Privacy" },
  { slug: "terms-conditions", label: "Terms" },
];

async function getPage(slug: string): Promise<Page | null> {
  try {
    const response = await fetch(`${apiUrl}/pages/${slug}`, { cache: "no-store" });
    if (!response.ok) return null;
    const payload = (await response.json()) as { data: Page };
    return payload.data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);

  if (!page) return { title: "Page not found" };

  return {
    title: page.seo_title ?? page.title,
    description: page.seo_description ?? stripHtml(page.content).slice(0, 155),
    openGraph: {
      title: page.title,
      description: page.seo_description ?? stripHtml(page.content).slice(0, 155),
    },
  };
}

export default async function CmsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPage(slug);

  if (!page) notFound();

  const related = houseLinks.filter((link) => link.slug !== slug);

  return (
    <>
      <PageIntro
        eyebrow="The house"
        title={page.title}
        breadcrumbs={[{ label: page.title }]}
        description={page.seo_description ?? undefined}
      />

      <article className="container-luxe py-12 md:py-16">
        <div
          className="prose-luxe mx-auto max-w-2xl"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.content) }}
        />

        <div className="mx-auto mt-14 max-w-2xl border-t border-line pt-6">
          <p className="eyebrow mb-3">More from the house</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {related.map((link) => (
              <li key={link.slug}>
                <Link href={`/pages/${link.slug}`} className="link-line text-[12px] text-charcoal">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </>
  );
}
