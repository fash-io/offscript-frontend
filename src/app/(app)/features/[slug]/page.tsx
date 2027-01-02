import { Suspense } from "react";
import { notFound } from "next/navigation";
import { editorialFeatures } from "@/lib/data/editorial";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";
import { DisplayText } from "@/components/shared/DisplayText";
import { DiscoveryTitleTile } from "@/components/community/DiscoveryTitleTile";

export function generateStaticParams() {
  return editorialFeatures.map((feature) => ({ slug: feature.slug }));
}

export default async function EditorialFeaturePage({
  params,
}: PageProps<"/features/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <FeatureContent params={params} />
    </Suspense>
  );
}

async function FeatureContent({
  params,
}: Pick<PageProps<"/features/[slug]">, "params">) {
  const { slug } = await params;
  const feature = editorialFeatures.find((item) => item.slug === slug);
  if (!feature) notFound();

  return (
    <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))] max-md:px-4">
      <p className="mono text-offscript-lime">{feature.category}</p>
      <DisplayText as="h1" className="my-4 text-[clamp(44px,8vw,110px)]">
        {feature.title}
      </DisplayText>
      <p className="why max-w-[46ch]">{feature.intro}</p>
      <p className="mt-8 max-w-[62ch] text-[18px] leading-[1.6]">
        {feature.body}
      </p>
      <section className="mt-12">
        <p className="mono text-offscript-lime">In this feature</p>
        <div className="mt-4 flex flex-wrap gap-5">
          {feature.titleSlugs.map((titleSlug) => {
            const title = titles.find(
              (item) => slugify(item.name) === titleSlug,
            );
            return title ? (
              <DiscoveryTitleTile title={title} width={110} key={titleSlug} />
            ) : null;
          })}
        </div>
      </section>
    </main>
  );
}
