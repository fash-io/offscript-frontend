"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AccentButton } from "@/components/shared/AccentButton";
import { ActionButton } from "@/components/shared/ActionButton";
import { Artwork } from "@/components/media/Artwork";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { communityPeople } from "@/lib/data/community";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

const genres = [
  ["Drama", 20],
  ["Comedy", 48],
  ["Thriller", 215],
  ["Horror", 350],
  ["Sci-Fi", 200],
  ["Romance", 330],
  ["Animation", 150],
  ["Documentary", 90],
  ["Action", 10],
  ["Fantasy", 280],
  ["Crime", 300],
  ["Mystery", 170],
] as const;
const formats = ["Movies", "TV Shows", "Anime", "Documentaries"];
const suggestions = [
  ["maro.k", "Also into silent horror"],
  ["sade.s", "Mystery and romance, first episode last"],
  ["dami.d", "Crime films and long drives"],
  ["tola_3am", "Comfort rewatches, cold takes"],
  ["yinka.reels", "Documentaries at parties"],
  ["ife_watches", "Slow TV and animation"],
];
const bannerPositions = [
  { desktop: ["17%", "6%", "140px", "-3deg"], mobile: ["8%", "4%", "42%"] },
  { desktop: ["32%", "44%", "108px", "2deg"], mobile: ["52%", "12%", "32%"] },
  { desktop: ["40%", "3%", "160px", "1deg"], mobile: ["30%", "26%", "38%"] },
  {
    desktop: ["55%", "26%", "92px", "-2deg"],
    mobile: ["42%", "20%", "24%"],
  },
  { desktop: ["20%", "56%", "84px", "3deg"], mobile: ["4%", "24%", "26%"] },
];

const exampleBest = [
  "Nosferatu",
  "Metropolis",
  "A Trip to the Moon",
  "The Kid",
  "The Phantom of the Opera",
];

function titleForSlug(slug: string) {
  return titles.find((title) => slugify(title.name) === slugify(slug));
}

const bestPosters = exampleBest
  .map(titleForSlug)
  .filter((title): title is NonNullable<typeof title> => Boolean(title))
  .slice(0, 5);

export default function OnboardingClient({
  step: stepParam,
}: {
  step: string;
}) {
  const router = useRouter();
  const step = stepParam === "done" ? 5 : Number(stepParam);
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [avatarHue, setAvatarHue] = useState(30);
  const [genreSelection, setGenreSelection] = useState<string[]>([]);
  const [formatSelection, setFormatSelection] = useState<string[]>([]);
  const [followed, setFollowed] = useState<string[]>([]);

  if (step === 5) {
    return (
      <main className="min-h-screen">
        <div className="mx-auto max-w-[640px] px-5 pb-20 pt-[clamp(24px,5vw,56px)]">
          <p className="mono text-offscript-lime">All set</p>
          <DisplayText as="h1" className="mt-4 text-[clamp(40px,5vw,60px)]">
            You&apos;re in.
          </DisplayText>
          <p className="mt-4 max-w-[50ch] text-offscript-muted">
            {displayName || username || genreSelection.length
              ? "Your choices are saved."
              : "No setup needed."}{" "}
            Anything you skipped can be finished later from your profile.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <AccentButton
              className="rounded-[3px]"
              onClick={() => router.push("/home")}
            >
              Go to Home
            </AccentButton>
            <ActionButton onClick={() => router.push("/profile")}>
              Finish my profile
            </ActionButton>
          </div>
        </div>
      </main>
    );
  }

  const toggle = (
    value: string,
    selected: string[],
    setSelected: (values: string[]) => void,
  ) => {
    setSelected(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value],
    );
  };
  const next = () =>
    router.push(step === 4 ? "/onboarding/done" : `/onboarding/${step + 1}`);
  const skipAll = () => router.push("/onboarding/done");

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-[640px] px-5 pb-20 pt-[clamp(24px,5vw,56px)]">
        <header className="mb-7 flex items-center gap-4">
          <Link
            className="shrink-0 font-display text-xl font-black uppercase no-underline [font-stretch:80%]"
            href="/home"
          >
            OFFSCRIPT<i className="text-offscript-lime">.</i>
          </Link>
          <div className="flex flex-1 gap-1.5" aria-label={`Step ${step} of 4`}>
            {[1, 2, 3, 4].map((item) => (
              <span
                className="h-[3px] flex-1 bg-[#333] data-[active=true]:bg-offscript-lime"
                key={item}
                data-active={item <= step}
              />
            ))}
          </div>
          <span className="mono">0{step} / 04</span>
          <button
            className="text-sm text-offscript-muted underline underline-offset-4"
            type="button"
            onClick={skipAll}
          >
            Skip all
          </button>
        </header>

        {step === 1 && (
          <>
            <DisplayText as="h1" className="text-[clamp(40px,5vw,60px)]">
              Make yourself at home.
            </DisplayText>
            <p className="mt-3 text-sm text-offscript-muted">
              Your display name can be anything. Your username is unique to you.
            </p>
            <div className="my-[18px] flex items-center gap-4">
              <button
                className="grid size-24 shrink-0 place-items-center rounded-full text-[30px] font-semibold text-[#171717]"
                style={{
                  background: `linear-gradient(135deg,hsl(${avatarHue} 80% 62%),hsl(${avatarHue + 50} 60% 45%))`,
                }}
                aria-label="Change profile photo"
                type="button"
                onClick={() => setAvatarHue((current) => (current + 80) % 360)}
              >
                {(displayName || "+")[0].toUpperCase()}
              </button>
              <div>
                <button
                  className="rounded-[3px] border border-offscript-text px-4 py-2 text-[13px]"
                  type="button"
                  onClick={() =>
                    setAvatarHue((current) => (current + 80) % 360)
                  }
                >
                  Change photo
                </button>
                <p className="mono mt-1.5">Optional. You can add one later.</p>
              </div>
            </div>
            <div className="grid gap-4">
              <div>
                <label
                  className="mb-1.5 block text-[13px] font-medium"
                  htmlFor="display-name"
                >
                  Display name
                </label>
                <input
                  id="display-name"
                  className="w-full rounded-[2px] border border-[#333] bg-offscript-surface p-3"
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  placeholder="What should we call you?"
                  maxLength={40}
                />
              </div>
              <div>
                <label
                  className="mb-1.5 block text-[13px] font-medium"
                  htmlFor="username"
                >
                  Username
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-offscript-muted">
                    @
                  </span>
                  <input
                    id="username"
                    className="w-full rounded-[2px] border border-[#333] bg-offscript-surface p-3 pl-7"
                    value={username}
                    onChange={(event) =>
                      setUsername(
                        event.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9_]/g, ""),
                      )
                    }
                    placeholder={
                      displayName.toLowerCase().replace(/[^a-z0-9]+/g, "_") ||
                      "username"
                    }
                    maxLength={20}
                  />
                </div>
                <p className="mono mt-1.5">
                  3–20 characters: letters, numbers and underscores.
                </p>
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <DisplayText as="h1" className="text-[clamp(40px,5vw,60px)]">
              What are you into?
            </DisplayText>
            <p className="mt-3 text-sm text-offscript-muted">
              Help OFFSCRIPT understand the kind of entertainment you enjoy.
              Pick as many as you like.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-2.5 max-[900px]:grid-cols-2">
              {genres.map(([genre, hue]) => (
                <button
                  className="flex aspect-[3/2] min-w-0 items-end overflow-wrap-anywhere bg-[hsl(var(--genre-hue)_35%_16%)] p-3.5 text-left font-display text-[clamp(22px,3.4vw,30px)] font-black uppercase leading-none [font-stretch:62%] [overflow-wrap:anywhere] aria-pressed:bg-offscript-lime aria-pressed:text-offscript-background max-[900px]:text-[clamp(18px,5.2vw,26px)]"
                  style={{ "--genre-hue": hue } as React.CSSProperties}
                  key={genre}
                  type="button"
                  aria-pressed={genreSelection.includes(genre)}
                  onClick={() =>
                    toggle(genre, genreSelection, setGenreSelection)
                  }
                >
                  {genre}
                </button>
              ))}
            </div>
            <p className="mono mt-6 text-offscript-lime">Formats</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {formats.map((format) => (
                <button
                  className={`rounded-[3px] border px-[13px] py-[6px] text-[13px] ${formatSelection.includes(format) ? "border-offscript-text bg-offscript-text text-offscript-background" : "border-[#333] text-offscript-muted"}`}
                  key={format}
                  type="button"
                  aria-pressed={formatSelection.includes(format)}
                  onClick={() =>
                    toggle(format, formatSelection, setFormatSelection)
                  }
                >
                  {format}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <DisplayText
              as="h1"
              className="max-w-[14ch] text-[clamp(40px,5vw,60px)]"
            >
              Good taste finds good company.
            </DisplayText>
            <p className="mt-3 text-sm text-offscript-muted">
              A few members worth knowing. Follow none, some or all.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-x-7 gap-y-0 max-[900px]:grid-cols-1">
              {suggestions.map(([personUsername, reason]) => {
                const person = communityPeople.find(
                  (item) => item.username === personUsername,
                );
                if (!person) return null;
                const isFollowing = followed.includes(personUsername);
                return (
                  <article
                    className="grid content-start gap-1.5 border-t border-[#333] py-3.5"
                    key={personUsername}
                  >
                    <Link
                      className="flex items-center gap-3 no-underline"
                      href={`/members/${personUsername}`}
                    >
                      <Avatar hue={person.hue} size="small" />
                      <span>
                        <strong className="block">{person.name}</strong>
                        <span className="mono">@{person.username}</span>
                      </span>
                    </Link>
                    <p className="why m-0">{reason}</p>
                    <ActionButton
                      active={isFollowing}
                      onClick={() =>
                        toggle(personUsername, followed, setFollowed)
                      }
                    >
                      {isFollowing ? "Following" : "Follow"}
                    </ActionButton>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <DisplayText as="h1" className="text-[clamp(40px,5vw,60px)]">
              Your taste. Your picks.
            </DisplayText>
            <p className="mt-3 max-w-[56ch] text-sm text-offscript-muted">
              My Best is the five films or shows that best represent your taste.
              It sits on your profile and helps people understand you.
            </p>
            <div
              className="app-mybest-preview relative mt-5 h-[300px] overflow-hidden"
              style={{ "--h": 30 } as React.CSSProperties}
            >
              {bestPosters.map((title, index) => (
                <Link
                  aria-label={`Open ${title.name}`}
                  className="absolute left-[var(--desktop-left)] top-[var(--desktop-top)] w-[var(--poster-width)] rotate-[var(--poster-rotation)] shadow-[0_18px_40px_rgba(0,0,0,.35)] max-md:left-[var(--mobile-left)] max-md:top-[var(--mobile-top)] max-md:w-[var(--mobile-poster-width)] max-md:rotate-0"
                  href={
                    title.kind === "Series"
                      ? `/series/${slugify(title.name)}`
                      : `/film/${slugify(title.name)}`
                  }
                  key={title.name}
                  style={
                    {
                      "--desktop-left": bannerPositions[index]?.desktop[0],
                      "--desktop-top": bannerPositions[index]?.desktop[1],
                      "--mobile-left": bannerPositions[index]?.mobile[0],
                      "--mobile-top": bannerPositions[index]?.mobile[1],
                      "--poster-width": bannerPositions[index]?.desktop[2],
                      "--poster-rotation": bannerPositions[index]?.desktop[3],
                      "--mobile-poster-width":
                        bannerPositions[index]?.mobile[2],
                    } as React.CSSProperties
                  }
                >
                  <Artwork title={title} variant={title.shape} />
                </Link>
              ))}
            </div>
            <p className="mono mt-2">
              Example arrangement. Yours will use the titles you choose.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ActionButton onClick={() => router.push("/profile/edit-mybest")}>
                Build My Best
              </ActionButton>
              <button
                className="text-sm text-offscript-muted underline underline-offset-4"
                type="button"
                onClick={next}
              >
                I’ll do this later
              </button>
            </div>
          </>
        )}

        <footer className="max-w-[600px] mx-auto mt-[34px] fixed w-full bottom-0 left-0 right-0 bg-offscript-background px-5 pb-5 z-[100] flex items-center justify-between gap-3.5 border-t border-[#333] pt-4">
          <button
            className="text-sm text-offscript-muted underline underline-offset-4 disabled:opacity-40"
            type="button"
            disabled={step === 1}
            onClick={() => router.push(`/onboarding/${step - 1}`)}
          >
            Back
          </button>
          {step < 4 ? (
            <div className="flex items-center gap-4">
              <button
                className="text-sm text-offscript-muted underline underline-offset-4"
                type="button"
                onClick={next}
              >
                Skip this step
              </button>
              <AccentButton className="rounded-[3px] px-4" onClick={next}>
                Continue
              </AccentButton>
            </div>
          ) : null}
        </footer>
      </div>
    </main>
  );
}
