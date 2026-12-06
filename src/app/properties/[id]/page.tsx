import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PropertyDetail } from "@/components/property-detail";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getProperty, properties } from "@/lib/data";

export function generateStaticParams() {
  return properties.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/properties/[id]">): Promise<Metadata> {
  const { id } = await params;
  const p = getProperty(id);
  return p ? { title: p.title, description: p.description } : { title: "Property not found" };
}

async function Detail({ params }: { params: PageProps<"/properties/[id]">["params"] }) {
  const { id } = await params;
  const p = getProperty(id);
  if (!p) notFound();
  return <PropertyDetail id={p.id} />;
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-[1200px] px-6 pt-6 pb-16">
      <div className="h-4 w-48 animate-pulse rounded bg-black/5" />
      <div className="mt-6 h-12 w-96 max-w-full animate-pulse rounded-xl bg-black/5" />
      <div className="mt-6 h-[440px] animate-pulse rounded-2xl bg-black/5" />
    </div>
  );
}

export default function PropertyPage({ params }: PageProps<"/properties/[id]">) {
  return (
    <div className="min-h-screen bg-white pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0">
      <SiteHeader active="properties" />
      <main>
        <Suspense fallback={<DetailSkeleton />}>
          <Detail params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
