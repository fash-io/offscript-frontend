import { Suspense } from "react";
import { notFound } from "next/navigation";
import { communityPeople } from "@/lib/data/community";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { DiscoveryTitleTile } from "@/components/community/DiscoveryTitleTile";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

export function generateStaticParams() {
  return communityPeople.map((person) => ({ username: person.username }));
}

export default async function MemberPage({
  params,
}: PageProps<"/members/[username]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <MemberContent params={params} />
    </Suspense>
  );
}

async function MemberContent({
  params,
}: Pick<PageProps<"/members/[username]">, "params">) {
  const { username } = await params;
  const person = communityPeople.find((candidate) => candidate.username === username);
  if (!person) notFound();

  return (
    <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(92px+env(safe-area-inset-top,0px))] max-md:px-4">
      <div className="flex items-center gap-4">
        <Avatar hue={person.hue} />
        <div>
          <DisplayText as="h1" className="text-[clamp(44px,8vw,100px)]">@{person.username}</DisplayText>
          <span className="mono">{person.name}</span>
        </div>
      </div>
      <p className="why mt-6">{person.bio}</p>
      <section className="mt-12">
        <p className="mono text-offscript-lime">Taste and favourites</p>
        <div className="mt-4 flex flex-wrap gap-5">
          {person.watched.map((slug) => {
            const title = titles.find((item) => slugify(item.name) === slug);
            return title ? <DiscoveryTitleTile title={title} width={96} key={slug} /> : null;
          })}
        </div>
      </section>
    </main>
  );
}
