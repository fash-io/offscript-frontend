"use client";

import Link from "next/link";
import { useState } from "react";
import { PageShell } from "@/components/app/PageShell";
import { DiscoverFeed } from "@/components/feed/DiscoverFeed";
import { FollowingFeed } from "@/components/feed/FollowingFeed";
import { ForYouFeed } from "@/components/feed/ForYouFeed";
import { PreviewStateRegion } from "@/components/layout/PreviewStateBoundary";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { TabList } from "@/components/shared/TabList";

const tabs = ["For You", "Following", "Discover"] as const;
type HomeTab = (typeof tabs)[number];

// Remembered for the session, so Back from a title returns to the same tab.
let lastTab: HomeTab = "For You";

const emptyLink =
  "rounded-[3px] border border-offscript-text px-4 py-2 text-sm no-underline";

export function AuthenticatedHome() {
  const [tab, setTab] = useState<HomeTab>(() => lastTab);
  const { requireAuth } = usePrototypeState();
  const change = (next: HomeTab) => {
    lastTab = next;
    setTab(next);
  };
  const tabBar = (
    <TabList
      className="mx-auto mb-[22px] max-w-[720px] gap-[clamp(18px,3.4vw,40px)]"
      items={tabs}
      label="Home feed"
      value={tab}
      onChange={change}
    />
  );

  if (tab === "Discover") {
    return (
      <main className="pb-[120px] pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))]">
        <h1 className="sr-only">Home</h1>
        <div className="px-page-gutter">{tabBar}</div>
        <DiscoverFeed />
      </main>
    );
  }

  return (
    <PageShell>
      <h1 className="sr-only">Home</h1>
      {tabBar}
      <PreviewStateRegion
        region={tab === "Following" ? "following" : "feed"}
        emptyActions={
          <>
            <Link className={emptyLink} href="/explore/people">
              Find people
            </Link>
            <Link className={emptyLink} href="/explore">
              Explore titles
            </Link>
          </>
        }
      >
        <div className="mx-auto max-w-[720px]">
          {tab === "For You" ? (
            <>
              <button
                className="mono mb-3 block w-full text-left"
                type="button"
                onClick={() => requireAuth("Share a thought")}
              >
                Share a thought (optional)
              </button>
              <ForYouFeed />
            </>
          ) : (
            <FollowingFeed />
          )}
        </div>
      </PreviewStateRegion>
    </PageShell>
  );
}
