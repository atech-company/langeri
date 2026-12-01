import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function StoreNotFound() {
  return (
    <div className="container-luxe flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 font-serif text-4xl text-ink sm:text-5xl">This page has slipped away.</h1>
      <p className="mt-4 max-w-md text-[13px] leading-relaxed text-stone">
        The page you are looking for may have moved, sold out or never existed. Let us guide you back to something
        beautiful.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/shop">Browse the collection</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Return home</Link>
        </Button>
      </div>
    </div>
  );
}
