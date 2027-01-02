"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { PropsWithChildren, ReactNode } from "react";
import { EmptyState } from "@/components/app/EmptyState";
import { PageShell } from "@/components/app/PageShell";
import { DisplayText } from "@/components/shared/DisplayText";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { allCollections } from "@/lib/data/collections";
import { routes } from "@/lib/constants/routes";
import { slugify } from "@/lib/utils/slug";

type EmptyCopy = {
  eyebrow: string;
  title: string;
  description: string;
  action: string;
  href: string;
};

function emptyCopyFor(pathname: string): EmptyCopy {
  if (pathname.startsWith("/auth")) {
    return {
      eyebrow: "Account",
      title: "No account screen to show.",
      description:
        "Choose log in or sign up from the navigation to continue using OFFSCRIPT.",
      action: "Go home",
      href: routes.home,
    };
  }
  if (pathname.startsWith("/onboarding")) {
    return {
      eyebrow: "Your taste",
      title: "Your picks start here.",
      description:
        "Choose a few titles and genres so OFFSCRIPT can shape recommendations around you.",
      action: "Explore titles",
      href: routes.discovery,
    };
  }
  if (pathname.startsWith("/search")) {
    return {
      eyebrow: "Search",
      title: "Nothing matches that search.",
      description:
        "Try a title, person, or conversation with a different spelling.",
      action: "Explore titles",
      href: routes.discovery,
    };
  }
  if (pathname.startsWith("/collections/")) {
    const slug = pathname.split("/")[2];
    const collection = allCollections.find(
      (item) => slugify(item.title) === slug,
    );
    return {
      eyebrow: "Collection",
      title: collection
        ? "No titles in this collection yet."
        : "No titles here yet.",
      description:
        "The collection is still taking shape. Check back when its curator has added a few titles.",
      action: "Explore collections",
      href: "/explore/collections",
    };
  }
  if (pathname === "/profile/edit-mybest") {
    return {
      eyebrow: "My Best",
      title: "Your five starts here.",
      description:
        "Choose the films and shows that say something about your taste. Search titles and add them to your profile preview.",
      action: "Find titles",
      href: routes.discovery,
    };
  }
  if (pathname.startsWith("/conversations")) {
    return {
      eyebrow: "Conversations",
      title: "No conversations match this.",
      description: "Try another topic, or start the one you wish existed.",
      action: "Browse conversations",
      href: routes.conversations,
    };
  }
  if (
    pathname.startsWith("/people") ||
    pathname.startsWith("/explore/people")
  ) {
    return {
      eyebrow: "People",
      title: "No recommendations yet.",
      description:
        "Follow a few people or save a few titles and we’ll suggest members who share your taste.",
      action: "Explore titles",
      href: routes.discovery,
    };
  }
  if (pathname.startsWith("/profile") || pathname.startsWith("/members")) {
    return {
      eyebrow: "Your profile",
      title: "Nothing here yet.",
      description: "Choose what to share. Your profile is yours to shape.",
      action: "Explore",
      href: routes.discovery,
    };
  }
  if (pathname.startsWith("/library")) {
    return {
      eyebrow: "Library",
      title: "A little room for what’s next.",
      description:
        "Save titles to your watchlist, keep track of what you’re watching, and revisit what you’ve seen.",
      action: "Explore titles",
      href: routes.discovery,
    };
  }
  if (pathname.startsWith("/notifications")) {
    return {
      eyebrow: "Notifications",
      title: "All quiet, for now.",
      description:
        "Replies, mentions, new followers and OFFSCRIPT news will show up here.",
      action: "Browse conversations",
      href: routes.conversations,
    };
  }
  if (pathname === "/explore/collections") {
    return {
      eyebrow: "Collections",
      title: "No collections found.",
      description:
        "Curated shelves will show up here as they are published. Explore titles in the meantime.",
      action: "Explore titles",
      href: routes.discovery,
    };
  }
  if (pathname.startsWith("/features")) {
    return {
      eyebrow: "OFFSCRIPT features",
      title: "No features to show yet.",
      description:
        "Editorial picks and community features will appear here when available.",
      action: "Explore titles",
      href: routes.discovery,
    };
  }
  if (pathname.startsWith("/settings")) {
    return {
      eyebrow: "Settings",
      title: "You’re all set.",
      description: "There’s nothing else to show in this preview.",
      action: "Go home",
      href: routes.home,
    };
  }
  if (pathname.startsWith("/film") || pathname.startsWith("/series")) {
    return {
      eyebrow: "Title",
      title: "This title has no details yet.",
      description: "Try another title or head back to Explore.",
      action: "Explore titles",
      href: routes.discovery,
    };
  }
  if (pathname.startsWith("/explore")) {
    return {
      eyebrow: "Explore",
      title: "Nothing new in this direction.",
      description: "Try another category to find your next watch.",
      action: "Explore all titles",
      href: routes.discovery,
    };
  }
  return {
    eyebrow: "Home feed",
    title: "Your feed starts with who you follow.",
    description:
      "Follow a few people or titles and their thoughts land here. Browsing without posting is perfectly fine.",
    action: "Find people",
    href: routes.people,
  };
}

function SkeletonLine({ className = "" }: { className?: string }) {
  return (
    <span
      className={`block animate-pulse rounded-sm bg-offscript-surface ${className}`}
    />
  );
}

function LoadingPreview({ pathname }: { pathname: string }) {
  const isLanding = pathname === "/";
  const isHomeFeed = pathname === "/home";
  const isTitle =
    pathname.startsWith("/film") || pathname.startsWith("/series");
  const isCollection = pathname.startsWith("/collections/");
  const isMyBest = pathname === "/profile/edit-mybest";
  const isConversationDetail = pathname.startsWith("/conversations/");
  const isList =
    pathname === "/notifications" ||
    pathname === "/conversations" ||
    pathname === "/explore/conversations";
  const isSettings = pathname.startsWith("/settings");
  const isAuth = pathname.startsWith("/auth");
  const isOnboarding = pathname.startsWith("/onboarding");
  const isProfileEdit = pathname === "/profile/edit";
  const isSearch = pathname.startsWith("/search");
  const isMemberProfile =
    pathname.startsWith("/profile") ||
    pathname.startsWith("/members/") ||
    pathname.startsWith("/people/");

  if (isLanding) {
    return (
      <div className="mx-auto max-w-content">
        <div className="flex min-h-[min(58vh,560px)] flex-col justify-end gap-5 py-12">
          <SkeletonLine className="h-3 w-28" />
          <SkeletonLine className="h-20 w-[min(680px,90%)]" />
          <SkeletonLine className="h-4 w-[min(480px,75%)]" />
          <SkeletonLine className="h-11 w-36" />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <SkeletonLine className="aspect-[2/3]" key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (isHomeFeed) {
    return (
      <div className="mx-auto max-w-[720px]">
        <SkeletonLine className="mb-7 h-12 w-[min(520px,85%)]" />
        <div className="mb-6 flex gap-4 border-b border-[#333] pb-3">
          <SkeletonLine className="h-8 w-28" />
          <SkeletonLine className="h-8 w-28" />
        </div>
        {Array.from({ length: 4 }, (_, index) => (
          <article className="border-t border-[#333] py-5" key={index}>
            <SkeletonLine className="mb-4 h-4 w-44" />
            <SkeletonLine className="mb-3 h-6 w-[85%]" />
            <SkeletonLine className="mb-2 h-4 w-full" />
            <SkeletonLine className="h-4 w-[70%]" />
          </article>
        ))}
      </div>
    );
  }

  if (isAuth) {
    return (
      <div className="mx-auto grid min-h-[min(72vh,680px)] max-w-[960px] content-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
        <div className="hidden content-center gap-5 md:grid">
          <SkeletonLine className="h-3 w-36" />
          <SkeletonLine className="h-20 w-[90%]" />
          <SkeletonLine className="h-4 w-[75%]" />
        </div>
        <div className="grid content-center gap-5 border border-[#333] p-5 sm:p-8">
          <SkeletonLine className="h-10 w-48" />
          <SkeletonLine className="h-4 w-64 max-w-full" />
          <SkeletonLine className="h-12 w-full" />
          <SkeletonLine className="h-12 w-full" />
          <SkeletonLine className="h-12 w-full" />
          <SkeletonLine className="mt-2 h-12 w-full" />
        </div>
      </div>
    );
  }

  if (isOnboarding) {
    return (
      <div className="mx-auto max-w-[900px]">
        <SkeletonLine className="mb-4 h-3 w-28" />
        <SkeletonLine className="mb-4 h-16 w-[min(600px,90%)]" />
        <SkeletonLine className="mb-8 h-4 w-[min(480px,80%)]" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <SkeletonLine className="aspect-[2/3]" key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (isTitle) {
    return (
      <div className="mx-auto grid max-w-[1084px] items-center gap-8 md:grid-cols-[minmax(220px,32%)_1fr] md:gap-12">
        <SkeletonLine className="mx-auto aspect-[2/3] w-full max-w-[360px]" />
        <div className="grid gap-5">
          <SkeletonLine className="h-3 w-28" />
          <SkeletonLine className="h-16 w-[85%]" />
          <SkeletonLine className="h-4 w-40" />
          <SkeletonLine className="h-4 w-full" />
          <SkeletonLine className="h-4 w-[90%]" />
          <SkeletonLine className="h-12 w-44" />
        </div>
      </div>
    );
  }

  if (isCollection) {
    return (
      <div className="mx-auto max-w-[1084px]">
        <SkeletonLine className="mb-7 h-4 w-32" />
        <div className="grid gap-8 border-b border-[#333] pb-8 md:grid-cols-[minmax(0,1fr)_minmax(220px,32%)]">
          <div className="grid content-center gap-4">
            <SkeletonLine className="h-3 w-44" />
            <SkeletonLine className="h-16 w-[90%]" />
            <SkeletonLine className="h-4 w-[75%]" />
            <div className="mt-2 flex gap-3">
              <SkeletonLine className="h-10 w-36" />
              <SkeletonLine className="h-10 w-36" />
            </div>
          </div>
          <SkeletonLine className="h-[150px] w-full md:h-[180px]" />
        </div>
        <SkeletonLine className="mb-5 mt-8 h-10 w-40" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              className={`grid min-w-0 gap-2 ${index === 2 ? "col-span-2" : ""}`}
              key={index}
            >
              <SkeletonLine className="aspect-[2/3]" />
              <SkeletonLine className="h-4 w-4/5" />
              <SkeletonLine className="h-3 w-2/5" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isMyBest) {
    return (
      <div className="mx-auto max-w-[1084px]">
        <SkeletonLine className="mb-4 h-4 w-24" />
        <SkeletonLine className="h-16 w-[min(520px,85%)]" />
        <SkeletonLine className="mb-6 mt-3 h-4 w-[min(460px,85%)]" />
        <div className="grid min-w-0 gap-8 min-[901px]:grid-cols-[minmax(0,1fr)_340px] min-[901px]:gap-[clamp(24px,5vw,64px)]">
          <div className="grid content-start gap-3">
            <SkeletonLine className="h-4 w-52" />
            <SkeletonLine className="h-12 w-full" />
            {Array.from({ length: 6 }, (_, index) => (
              <div
                className="grid grid-cols-[36px_minmax(0,1fr)_56px] items-center gap-3 border-t border-[#333] py-2.5"
                key={index}
              >
                <SkeletonLine className="aspect-[2/3] w-9" />
                <span className="grid gap-2">
                  <SkeletonLine className="h-4 w-4/5" />
                  <SkeletonLine className="h-3 w-2/5" />
                </span>
                <SkeletonLine className="h-8 w-14" />
              </div>
            ))}
          </div>
          <div className="grid content-start">
            <SkeletonLine className="my-[18px] aspect-[1/1] w-full min-[901px]:min-h-[300px]" />
            <SkeletonLine className="mb-2 mt-4 h-4 w-40" />
            {Array.from({ length: 5 }, (_, index) => (
              <SkeletonLine
                className="h-12 w-full border-t border-[#333]"
                key={index}
              />
            ))}
            <SkeletonLine className="mt-4 h-10 w-36" />
          </div>
        </div>
      </div>
    );
  }

  if (isConversationDetail) {
    return (
      <div className="mx-auto grid max-w-[1084px] gap-10 md:grid-cols-[minmax(0,1fr)_300px]">
        <div className="grid content-start gap-5">
          <SkeletonLine className="h-4 w-36" />
          <SkeletonLine className="h-12 w-[90%]" />
          <SkeletonLine className="h-4 w-28" />
          <SkeletonLine className="my-4 h-56 w-full" />
          <SkeletonLine className="h-4 w-full" />
          <SkeletonLine className="h-4 w-[80%]" />
          <SkeletonLine className="mt-5 h-24 w-full" />
        </div>
        <div className="grid content-start gap-4 max-md:hidden">
          <SkeletonLine className="aspect-[2/3] w-36" />
          <SkeletonLine className="h-4 w-40" />
          <SkeletonLine className="h-3 w-24" />
        </div>
      </div>
    );
  }

  if (isList) {
    return (
      <div className="mx-auto max-w-[720px]">
        <SkeletonLine className="mb-8 h-16 w-[min(460px,85%)]" />
        <div className="mb-6 flex gap-4 border-b border-[#333] pb-3">
          {Array.from({ length: 4 }, (_, index) => (
            <SkeletonLine className="h-8 w-24" key={index} />
          ))}
        </div>
        {Array.from({ length: 5 }, (_, index) => (
          <div
            className="flex items-center gap-4 border-t border-[#333] py-5"
            key={index}
          >
            <SkeletonLine className="size-11 shrink-0 rounded-full" />
            <div className="grid flex-1 gap-2">
              <SkeletonLine className="h-3 w-1/3" />
              <SkeletonLine className="h-4 w-[90%]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isSettings) {
    return (
      <div className="mx-auto max-w-[1084px]">
        <SkeletonLine className="mb-8 h-16 w-[min(420px,85%)]" />
        <div className="grid gap-8 min-[901px]:grid-cols-[220px_minmax(0,1fr)]">
          <div className="grid content-start gap-4">
            {Array.from({ length: 5 }, (_, index) => (
              <SkeletonLine className="h-8 w-full" key={index} />
            ))}
          </div>
          <div className="grid content-start gap-5">
            <SkeletonLine className="h-10 w-48" />
            {Array.from({ length: 5 }, (_, index) => (
              <SkeletonLine className="h-16 w-full" key={index} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isProfileEdit) {
    return (
      <div className="mx-auto max-w-[1084px]">
        <SkeletonLine className="mb-4 h-4 w-24" />
        <SkeletonLine className="mb-8 h-16 w-[min(480px,85%)]" />
        <div className="grid gap-8 md:grid-cols-2 md:gap-12">
          <div className="grid content-start gap-5">
            <SkeletonLine className="h-20 w-20 rounded-full" />
            {Array.from({ length: 3 }, (_, index) => (
              <SkeletonLine className="h-20 w-full" key={index} />
            ))}
            <SkeletonLine className="h-10 w-36" />
          </div>
          <div className="grid content-start gap-4 border-t border-[#333] pt-4">
            <SkeletonLine className="h-4 w-36" />
            <SkeletonLine className="h-16 w-full" />
            <SkeletonLine className="h-4 w-40" />
          </div>
        </div>
      </div>
    );
  }

  if (isSearch) {
    return (
      <div className="mx-auto max-w-[1084px]">
        <SkeletonLine className="mb-6 h-16 w-[min(440px,85%)]" />
        <SkeletonLine className="mb-8 h-12 w-full" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 10 }, (_, index) => (
            <div className="grid gap-2" key={index}>
              <SkeletonLine className="aspect-[2/3]" />
              <SkeletonLine className="h-4 w-4/5" />
              <SkeletonLine className="h-3 w-2/5" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isMemberProfile) {
    return (
      <div className="mx-auto max-w-content">
        <div className="relative min-h-[min(54vw,540px)] overflow-hidden py-12">
          <div className="absolute right-0 top-0 grid w-[46%] grid-cols-3 gap-3 max-md:w-[62%]">
            {Array.from({ length: 5 }, (_, index) => (
              <SkeletonLine
                className={`aspect-[2/3] ${index % 2 ? "mt-10" : ""}`}
                key={index}
              />
            ))}
          </div>
          <div className="absolute bottom-8 left-0 grid w-[min(560px,85%)] gap-4">
            <SkeletonLine className="h-20 w-[90%]" />
            <SkeletonLine className="h-12 w-48 rounded-full" />
            <SkeletonLine className="h-4 w-[75%]" />
          </div>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <SkeletonLine className="aspect-[2/3]" key={index} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1084px]">
      <SkeletonLine className="mb-4 h-16 w-[min(520px,85%)]" />
      <SkeletonLine className="mb-8 h-4 w-[min(340px,70%)]" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 10 }, (_, index) => (
          <div className="grid gap-2" key={index}>
            <SkeletonLine className="aspect-[2/3]" />
            <SkeletonLine className="h-4 w-4/5" />
            <SkeletonLine className="h-3 w-2/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

type PreviewRegion =
  | "feed"
  | "following"
  | "conversations"
  | "people"
  | "replies"
  | "profile"
  | "industry";

const regionCopy: Record<
  PreviewRegion,
  {
    eyebrow: string;
    title: string;
    description: string;
    networkError?: boolean;
  }
> = {
  feed: {
    eyebrow: "Home feed",
    title: "Your feed starts with who you follow.",
    description:
      "Follow a few people or titles and their thoughts land here. Browsing without posting is perfectly fine.",
  },
  following: {
    eyebrow: "Following",
    title: "Nobody here yet.",
    description: "Posts from people you follow show up here, newest first.",
  },
  conversations: {
    eyebrow: "Conversations",
    title: "No conversations match this.",
    description: "Try another topic, or start the one you wish existed.",
  },
  people: {
    eyebrow: "People",
    title: "No recommendations yet.",
    description:
      "Follow a few people or save a few titles and we’ll suggest members who share your taste.",
    networkError: true,
  },
  replies: {
    eyebrow: "Replies",
    title: "Quiet in here.",
    description: "Be the first to reply. Use @ to bring someone in.",
  },
  profile: {
    eyebrow: "This section",
    title: "Nothing here yet.",
    description: "Members choose what to show. This section is still empty.",
  },
  industry: {
    eyebrow: "Community",
    title: "No thoughts on this person yet.",
    description: "Be the first to share a thought about their work.",
    networkError: true,
  },
};

export function PreviewStateRegion({
  region,
  children,
  emptyActions,
}: PropsWithChildren<{ region: PreviewRegion; emptyActions?: ReactNode }>) {
  const { previewState, setPreviewState } = usePrototypeState();
  if (previewState === "live") return children;

  if (previewState === "loading") {
    return (
      <div aria-busy="true" className="grid gap-3 py-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-4 border-t border-[#333] py-4"
            key={index}
          >
            <SkeletonLine className="aspect-[2/3] w-16" />
            <div className="grid gap-2">
              <SkeletonLine className="h-3 w-2/5" />
              <SkeletonLine className="h-5 w-[90%]" />
              <SkeletonLine className="h-5 w-3/5" />
              <SkeletonLine className="h-3 w-[30%]" />
            </div>
          </div>
        ))}
        <span className="sr-only" role="status">
          Loading preview
        </span>
      </div>
    );
  }

  const copy = regionCopy[region];
  if (previewState === "empty") {
    return (
      <EmptyState
        eyebrow={copy.eyebrow}
        title={copy.title}
        actions={emptyActions}
      >
        {copy.description}
      </EmptyState>
    );
  }

  const errorTitle = copy.networkError
    ? "Looks like we lost the plot."
    : "Well, this wasn’t in the script.";
  const errorDescription = copy.networkError
    ? "We couldn’t reach OFFSCRIPT. Check your connection."
    : "The feed didn’t load. Your navigation and everything else still work.";

  return (
    <section className="max-w-[620px] border-t border-[#333] py-6" role="alert">
      <p className="mono text-offscript-lime">Couldn’t load this section</p>
      <DisplayText as="h2" className="mt-3 text-[clamp(34px,6vw,52px)]">
        {errorTitle}
      </DisplayText>
      <p className="mt-3 text-offscript-muted">{errorDescription}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          className="rounded-[3px] bg-offscript-lime px-4 py-2 text-sm font-semibold text-offscript-background"
          type="button"
          onClick={() => {
            setPreviewState("loading");
            window.setTimeout(() => setPreviewState("live"), 900);
          }}
        >
          Try again
        </button>
        <Link
          className="rounded-[3px] border border-[#4a4a4a] px-4 py-2 text-sm no-underline"
          href={routes.appHome}
          onClick={() => setPreviewState("live")}
        >
          Go home
        </Link>
      </div>
    </section>
  );
}

function keepsV9ContentVisible(pathname: string) {
  return (
    pathname === "/home" ||
    pathname === "/conversations" ||
    pathname.startsWith("/conversations/") ||
    pathname === "/explore/people" ||
    pathname === "/profile" ||
    pathname.startsWith("/members/") ||
    pathname.startsWith("/people/") ||
    pathname.startsWith("/library") ||
    pathname.startsWith("/notifications") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/onboarding") ||
    pathname === "/profile/edit"
  );
}

export function PreviewStateBoundary({ children }: PropsWithChildren) {
  const { previewState, setPreviewState } = usePrototypeState();
  const pathname = usePathname();

  if (keepsV9ContentVisible(pathname)) return children;
  if (previewState === "live") return children;

  if (previewState === "loading") {
    return (
      <PageShell
        className="min-h-[calc(100vh-var(--header-height)-var(--mobile-nav-height))]"
        aria-busy="true"
        aria-label="Loading preview"
      >
        <LoadingPreview pathname={pathname} />
        <span className="sr-only" role="status">
          Loading preview
        </span>
      </PageShell>
    );
  }

  if (previewState === "error") {
    return (
      <PageShell className="flex min-h-[calc(100vh-var(--header-height)-var(--mobile-nav-height))] items-center">
        <section
          className="max-w-[620px] border-t border-[#333] pt-6"
          role="alert"
        >
          <p className="mono text-offscript-lime">Couldn’t load this section</p>
          <DisplayText as="h1" className="mt-3 text-[clamp(38px,7vw,72px)]">
            Well, this wasn’t in the script.
          </DisplayText>
          <p className="mt-4 max-w-[56ch] text-offscript-muted">
            The page didn’t load. Your navigation and everything else still
            work.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              className="rounded-[3px] bg-offscript-lime px-4 py-2 text-sm font-semibold text-offscript-background"
              type="button"
              onClick={() => {
                setPreviewState("loading");
                window.setTimeout(() => setPreviewState("live"), 900);
              }}
            >
              Try again
            </button>
            <Link
              className="rounded-[3px] border border-[#4a4a4a] px-4 py-2 text-sm no-underline"
              href={routes.home}
              onClick={() => setPreviewState("live")}
            >
              Go home
            </Link>
          </div>
        </section>
      </PageShell>
    );
  }

  const content = emptyCopyFor(pathname);

  return (
    <PageShell className="flex min-h-[calc(100vh-var(--header-height)-var(--mobile-nav-height))] items-center">
      <section className="max-w-[680px] border-t border-[#333] pt-6">
        <p className="mono mb-2 text-offscript-lime">{content.eyebrow}</p>
        <DisplayText as="h1" className="mt-3 text-[clamp(38px,7vw,72px)]">
          {content.title}
        </DisplayText>
        <p className="mt-4 max-w-[56ch] text-offscript-muted">
          {content.description}
        </p>
        <Link
          className="mt-6 inline-flex rounded-[3px] border border-[#4a4a4a] px-4 py-2 text-sm no-underline transition-colors hover:border-offscript-lime hover:text-offscript-lime"
          href={content.href}
          onClick={() => setPreviewState("live")}
        >
          {content.action}
        </Link>
      </section>
    </PageShell>
  );
}
