"use client";

import Link from "next/link";
import { useState } from "react";
import { DisplayText } from "@/components/shared/DisplayText";
import { Artwork } from "@/components/media/Artwork";
import { Avatar } from "@/components/shared/Avatar";
import { AuthDialog } from "@/components/overlays/AuthDialog";
import { PageShell } from "@/components/app/PageShell";
import { SocialPost } from "@/components/app/SocialPost";
import { FollowButton } from "@/components/app/FollowButton";
import { TabList } from "@/components/shared/TabList";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import {
  communityPeople,
  YOUR_WATCHED_TITLES,
} from "@/lib/data/community";
import { allConversations } from "@/lib/data/conversation-directory";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

type HomeTab = "For You" | "Following";

function titleForSlug(slug: string) {
  return titles.find((title) => slugify(title.name) === slug);
}

export function AuthenticatedHome() {
  const [tab, setTab] = useState<HomeTab>("For You");
  const [authOpen, setAuthOpen] = useState(false);
  const [catchUp, setCatchUp] = useState("");
  const { loggedIn, setLoggedIn } = usePrototypeState();

  const followingPosts = allConversations.filter((conversation) =>
    ["maro.k", "tola_3am", "sade.s"].includes(conversation.username),
  );
  const forYouPosts = allConversations.slice(0, 6);
  const tasteTwin =
    communityPeople.find((person) =>
      person.watched.some((slug) => YOUR_WATCHED_TITLES.includes(slug)),
    ) ?? communityPeople[0];
  const tasteTwinTitles = tasteTwin.recommends
    .filter((slug) => !YOUR_WATCHED_TITLES.includes(slug))
    .slice(0, 3)
    .map(titleForSlug)
    .filter((title): title is NonNullable<typeof title> => Boolean(title));

  const shareThought = () => {
    if (!loggedIn) setAuthOpen(true);
  };

  const hisGirlFriday = titleForSlug("his-girl-friday");
  const charade = titleForSlug("charade");
  const newAndNoteworthy = [
    {
      label: "This week",
      kind: "New film",
      name: "Harbour Lights (2026)",
      detail: "Released Dec 5",
    },
    {
      label: "This week",
      kind: "New episode",
      name: "Night Shift, S1E6",
      detail: "Episode 6 of 8",
    },
    {
      label: "Gaining attention",
      kind: "Film",
      name: "Safety Last!",
      detail: "+210% discussion this week",
      slug: "safety-last",
    },
    {
      label: "Upcoming",
      kind: "Film",
      name: "Salt Road (2027)",
      detail: "Dec 18 · not out yet",
    },
  ];

  return (
    <PageShell className="pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))]">
      <h1 className="sr-only">Home</h1>
      <TabList
        className="mx-auto mb-[22px] max-w-[720px] gap-[clamp(18px,3.4vw,40px)]"
        items={["For You", "Following"] as const}
        label="Home feed"
        value={tab}
        onChange={setTab}
      />

      {tab === "For You" && (
        <button
          className="mx-auto mb-2 block w-full max-w-[720px] border-b-0 text-left font-mono text-xs text-offscript-muted"
          type="button"
          onClick={shareThought}
        >
          Share a thought (optional)
        </button>
      )}

      <div className="mx-auto max-w-[720px]">
        {tab === "Following" ? (
          <>
            <p className="mono mb-2 text-offscript-lime">Today</p>
            {followingPosts.map((conversation) => (
              <SocialPost
                conversation={conversation}
                title={titleForSlug(conversation.titleSlug)}
                key={conversation.id}
              />
            ))}
            <p className="mono mt-5">Earlier</p>
          </>
        ) : (
          <>
            {hisGirlFriday && (
              <section className="my-3 grid grid-cols-[minmax(0,1fr)_190px_104px] items-end gap-[18px] border-y border-[#333] py-[26px] max-md:grid-cols-[1fr_104px]">
                <div className="max-md:col-span-full">
                  <p className="mono text-offscript-lime">
                    Editorial pick · from the OFFSCRIPT team
                  </p>
                  <DisplayText
                    as="h2"
                    className="my-[6px] mb-[10px] text-[clamp(34px,5vw,52px)]"
                  >
                    Fast talk, faster plot.
                  </DisplayText>
                  <p className="mb-3 max-w-[52ch] font-sans text-sm italic text-offscript-muted">
                    His Girl Friday never stops to breathe. Start here if you
                    think old films are slow.
                  </p>
                  <Link
                    className="border-b border-offscript-muted pb-0.5 text-sm no-underline"
                    href="/film/his-girl-friday"
                  >
                    Open the title
                  </Link>
                </div>
                <Link
                  aria-label="Open His Girl Friday"
                  className="block w-[190px]"
                  href="/film/his-girl-friday"
                >
                  <Artwork title={hisGirlFriday} variant="p" />
                </Link>
                {charade && (
                  <Link
                    aria-label="Open Charade"
                    className="mb-[26px] block w-[104px] no-underline"
                    href="/film/charade"
                  >
                    <Artwork title={charade} variant="p" />
                    <span className="mono mt-1.5 block">Then try Charade</span>
                  </Link>
                )}
              </section>
            )}

            {forYouPosts.map((conversation) => (
              <SocialPost
                conversation={conversation}
                title={titleForSlug(conversation.titleSlug)}
                key={conversation.id}
              />
            ))}

            <section className="border-t border-[#333] py-[26px]">
              <p className="mono text-offscript-lime">New &amp; noteworthy</p>
              <DisplayText
                as="h2"
                className="mb-3 text-[clamp(28px,4vw,42px)]"
              >
                What&apos;s new.
              </DisplayText>
              <p className="mono mb-2">
                {loggedIn
                  ? "Weighted toward silent comedy and slow horror."
                  : "Fresh releases, new episodes and what people are talking about."}{" "}
                Sample release data.
              </p>
              {newAndNoteworthy.map((item) => {
                const itemTitle = item.slug
                  ? titleForSlug(item.slug)
                  : undefined;
                return (
                  <button
                    className="grid w-full grid-cols-[104px_minmax(0,1fr)_40px] items-center gap-[14px] border-t border-[#333] py-3 text-left max-md:grid-cols-[84px_minmax(0,1fr)_36px]"
                    key={item.name}
                    type="button"
                  >
                    <span
                      className={`mono ${
                        item.label === "Upcoming" ? "" : "text-offscript-lime"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span>
                      <b className="block font-display text-[clamp(22px,3vw,30px)] uppercase [font-stretch:62%]">
                        {item.name}
                      </b>
                      <span className="mono">
                        {item.kind} · {item.detail}
                      </span>
                    </span>
                    {itemTitle ? (
                      <span className="w-10">
                        <Artwork title={itemTitle} variant={itemTitle.shape} />
                      </span>
                    ) : (
                      <span className="size-10" />
                    )}
                  </button>
                );
              })}
            </section>

            <section className="border-t border-[#333] py-[26px]">
              <p className="mono text-offscript-lime">Under the radar</p>
              <DisplayText
                as="h2"
                className="mb-3 text-[clamp(28px,4vw,42px)]"
              >
                Not everything good gets the attention.
              </DisplayText>
              <p className="mono mb-3">
                {loggedIn
                  ? "Less familiar, and close to your taste."
                  : "Overlooked, and worth a look."}
              </p>
              <div className="flex items-start gap-[14px] max-md:gap-[10px]">
                {["nanook-of-the-north", "faust", "d-o-a"].map(
                  (slug, index) => {
                    const title = titleForSlug(slug);
                    return title ? (
                      <Link
                        aria-label={`Open ${title.name}`}
                        className="block flex-1 no-underline"
                        style={{ marginTop: index % 2 ? 26 : 0 }}
                        href={
                          title.kind === "Series"
                            ? `/series/${slugify(title.name)}`
                            : `/film/${slugify(title.name)}`
                        }
                        key={slug}
                      >
                        <Artwork
                          title={title}
                          variant={title.shape}
                          muted
                        />
                        <b className="mt-2 block">{title.name}</b>
                        <span className="mono">
                          {index === 0
                            ? "A year with a family in the Arctic that still feels alive."
                            : index === 1
                              ? "A grand, strange bargain few people start with."
                              : "A man has one day to find out who poisoned him."}
                        </span>
                      </Link>
                    ) : null;
                  },
                )}
              </div>
            </section>

            {loggedIn && (
              <section className="border-t border-[#333] py-[26px]">
                <p className="mono text-offscript-lime">Your taste twin</p>
                <div className="flex items-center gap-3">
                  <Avatar hue={tasteTwin.hue} size="small" />
                  <Link
                    className="min-w-[200px] flex-1 no-underline"
                    href={`/members/${tasteTwin.username}`}
                  >
                    <b className="block text-xl">{tasteTwin.name}</b>
                    <span className="mono">
                      @{tasteTwin.username} · 3 titles in common
                    </span>
                  </Link>
                  <FollowButton username={tasteTwin.username} />
                </div>
                <p className="my-3 max-w-[56ch] font-sans text-sm italic text-offscript-muted">
                  You both watched Nosferatu, Metropolis and The Kid. Here is
                  what they love that you have not seen yet.
                </p>
                <div className="flex flex-wrap gap-3">
                  {tasteTwinTitles.map((title) => (
                    <Link
                      aria-label={`Open ${title.name}`}
                      className="block w-[92px] no-underline"
                      href={`/film/${slugify(title.name)}`}
                      key={title.name}
                    >
                      <Artwork title={title} variant={title.shape} />
                      <span className="mono mt-1.5 block">{title.name}</span>
                    </Link>
                  ))}
                </div>
                <p className="mono mt-3">
                  Overlap counts shared titles, nothing more. Sample data.
                </p>
              </section>
            )}

            {catchUp && (
              <p className="mono border-t border-[#333] py-6">
                You&apos;re all caught up. Nothing to post, nothing to prove.
              </p>
            )}
            {!catchUp && (
              <button
                className="mono border-t border-[#333] py-6 text-offscript-muted"
                type="button"
                onClick={() => setCatchUp("caught")}
              >
                Check catch-up status
              </button>
            )}
          </>
        )}
      </div>

      {authOpen && (
        <AuthDialog
          mode="join"
          onClose={() => setAuthOpen(false)}
          onSuccess={() => {
            setLoggedIn(true);
            setAuthOpen(false);
          }}
        />
      )}
    </PageShell>
  );
}
