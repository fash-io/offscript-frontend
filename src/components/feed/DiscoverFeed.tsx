"use client";

import Link from "next/link";
import { FollowButton } from "@/components/app/FollowButton";
import { ConversationSection } from "@/components/home/sections/ConversationSection";
import { PicksSection } from "@/components/home/sections/PicksSection";
import { RadarSection } from "@/components/home/sections/RadarSection";
import { TrendingSection } from "@/components/home/sections/TrendingSection";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { useCanvasMotion } from "@/hooks/useCanvasMotion";
import { useQuickView } from "@/hooks/useQuickView";
import { allCollections } from "@/lib/data/collections";
import { communityPeople } from "@/lib/data/community";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/utils/slug";

// Sample release data, carried over from the previous For You feed.
const releases = [
  { name: "Harbour Lights (2026)", meta: "New film · Released Dec 5" },
  { name: "Night Shift, S1E6", meta: "New episode · 6 of 8" },
  {
    name: "Safety Last!",
    meta: "Gaining attention this week",
    href: "/film/safety-last",
  },
  { name: "Salt Road (2027)", meta: "Upcoming film · not out yet" },
];

export function DiscoverFeed() {
  const router = useRouter();
  const { openQuickView } = useQuickView();
  useCanvasMotion();

  return (
    <>
      {/* The guest sections show placeholder toasts; members get the real Explore page. */}
      <PicksSection onMessage={() => router.push("/explore")} />
      <TrendingSection onMessage={() => router.push("/explore")} />
      <ConversationSection
        onJoin={() => router.push("/conversations")}
        onTitleSelect={(title) => openQuickView(title.name)}
      />
      <RadarSection />
      <section className="mx-auto max-w-[980px] px-page-gutter pt-16">
        <DisplayText as="h2" className="mb-4 text-[clamp(32px,4vw,46px)]">
          New and noteworthy.
        </DisplayText>
        {releases.map((item) => {
          const body = (
            <>
              <b className="block font-display text-[clamp(22px,3vw,30px)] uppercase [font-stretch:62%]">
                {item.name}
              </b>
              <span className="mono">{item.meta}</span>
            </>
          );
          return item.href ? (
            <Link
              className="block border-t border-[#333] py-3 no-underline hover:text-offscript-lime"
              href={item.href}
              key={item.name}
            >
              {body}
            </Link>
          ) : (
            <div className="border-t border-[#333] py-3" key={item.name}>
              {body}
            </div>
          );
        })}
      </section>
      <div className="mx-auto grid max-w-[980px] gap-14 px-page-gutter pt-16 md:grid-cols-2">
        <section>
          <DisplayText as="h2" className="mb-4 text-[clamp(32px,4vw,46px)]">
            People worth a look.
          </DisplayText>
          {communityPeople.slice(2, 6).map((person) => (
            <div
              className="flex items-center gap-3 border-t border-[#333] py-3"
              key={person.username}
            >
              <Avatar hue={person.hue} size="small" />
              <Link
                className="min-w-0 flex-1 no-underline"
                href={`/members/${person.username}`}
              >
                <b className="block">{person.name}</b>
                <span className="mono">{person.bio}</span>
              </Link>
              <FollowButton username={person.username} />
            </div>
          ))}
        </section>
        <section>
          <DisplayText as="h2" className="mb-4 text-[clamp(32px,4vw,46px)]">
            Collections.
          </DisplayText>
          {allCollections.slice(0, 5).map((collection) => (
            <Link
              className="block border-t border-[#333] py-3 no-underline hover:text-offscript-lime"
              href={`/collections/${slugify(collection.title)}`}
              key={collection.title}
            >
              <b className="block">{collection.title}</b>
              <span className="mono">
                {collection.titleSlugs.length} titles
              </span>
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}
