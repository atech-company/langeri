"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { store } from "@/lib/api";
import { useCollections } from "@/lib/hooks";
import { mediaUrl } from "@/lib/utils";
import type { Banner } from "@/lib/types";
import { PageIntro } from "@/components/store/page-intro";
import { Skeleton, ErrorState } from "@/components/ui/misc";

export default function CollectionsPage() {
  const { data: collections = [], isLoading, isError, refetch } = useCollections();
  const { data: banners = [] } = useQuery({
    queryKey: ["banners"],
    queryFn: async () => (await store.get<Banner[]>("/banners")).data,
    staleTime: 5 * 60_000,
  });

  const fallbackImages = banners.map((banner) => banner.image_url).filter(Boolean) as string[];

  return (
    <>
      <PageIntro
        eyebrow="Curated edits"
        title="The collections"
        description="Small, deliberate edits — pieces chosen to live together, season after season."
        breadcrumbs={[{ label: "Collections" }]}
        align="center"
      />

      <div className="container-luxe py-12 md:py-16">
        {isError ? (
          <ErrorState message="We could not load the collections." onRetry={() => void refetch()} />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {isLoading
              ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="aspect-[4/5]" />)
              : collections.map((collection, index) => {
                  const image = mediaUrl(collection.image) ?? fallbackImages[index % Math.max(1, fallbackImages.length)];
                  return (
                    <Link
                      key={collection.id}
                      href={`/collections/${collection.slug}`}
                      className="group relative block aspect-[4/5] overflow-hidden bg-sand"
                    >
                      {image ? (
                        <Image
                          src={image}
                          alt={collection.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition-transform duration-[1100ms] group-hover:scale-105"
                        />
                      ) : null}
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-ink/5 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-6">
                        <p className="font-serif text-3xl text-cream">{collection.name}</p>
                        {collection.description ? (
                          <p className="mt-2 max-w-xs text-[12px] leading-relaxed text-cream/75">
                            {collection.description}
                          </p>
                        ) : null}
                        <span className="mt-4 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-cream">
                          Shop the edit
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
          </div>
        )}
      </div>
    </>
  );
}
