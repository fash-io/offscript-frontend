import { Suspense } from "react";
import { notFound } from "next/navigation";
import { titles } from "@/lib/data/titles";
import { industryPeople } from "@/lib/data/people";
import { slugify } from "@/lib/utils/slug";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { DiscoveryTitleTile } from "@/components/community/DiscoveryTitleTile";

export function generateStaticParams() {
  return industryPeople.map((person) => ({ slug: slugify(person.name) }));
}

export default async function IndustryPersonPage({
  params,
}: PageProps<"/people/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <IndustryPersonContent params={params} />
    </Suspense>
  );
}

async function IndustryPersonContent({
  params,
}: Pick<PageProps<"/people/[slug]">, "params">) {
  const { slug } = await params;
  const person = industryPeople.find((candidate) => slugify(candidate.name) === slug);
  if (!person) notFound();
  const credits = titles.filter((title) =>
    person.titleSlugs.includes(slugify(title.name)),
  );

  return (
    <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(92px+env(safe-area-inset-top,0px))] max-md:px-4">
      <div className="flex items-center gap-4">
        <Avatar hue={(person.name.length * 37) % 360} />
        <DisplayText as="h1" className="text-[clamp(44px,9vw,140px)]">{person.name}</DisplayText>
      </div>
      <p className="mono mt-6">
        Industry profile · {person.roles.join(" / ")} · {person.count} credited entries
      </p>
      <section className="mt-12">
        <p className="mono text-offscript-lime">In this catalogue</p>
        <div className="mt-4 flex flex-wrap gap-5">
          {credits.map((title) => (
            <DiscoveryTitleTile title={title} width={110} key={title.name} />
          ))}
        </div>
      </section>
    </main>
  );
}
