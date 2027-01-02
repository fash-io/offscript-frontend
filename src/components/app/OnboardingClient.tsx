"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { AccentButton } from "@/components/shared/AccentButton";
import { ActionButton } from "@/components/shared/ActionButton";
import { Artwork } from "@/components/media/Artwork";
import { DisplayText } from "@/components/shared/DisplayText";
import { useOnboardingAnswers } from "@/components/app/OnboardingAnswers";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

const genreNames = [
  "Drama",
  "Comedy",
  "Thriller",
  "Horror",
  "Sci-Fi",
  "Romance",
  "Animation",
  "Action",
  "Fantasy",
  "Crime",
  "Mystery",
];
const watchOptions = ["Movies", "TV Shows", "Anime", "Documentaries"];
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
  const step = stepParam === "done" ? 4 : Number(stepParam);
  const {
    username,
    setUsername,
    photo,
    setPhoto,
    genres,
    setGenres,
    watching,
    setWatching,
  } = useOnboardingAnswers();
  const { setLoggedIn, myBest } = usePrototypeState();
  // Both ways out are member pages.
  const enter = (href: string) => {
    setLoggedIn(true);
    router.push(href);
  };

  if (step === 4) {
    return (
      <main className="min-h-screen">
        <div className="mx-auto max-w-[640px] px-5 pb-20 pt-[clamp(24px,5vw,56px)]">
          <p className="mono text-offscript-lime">All set</p>
          <DisplayText as="h1" className="mt-4 text-[clamp(40px,5vw,60px)]">
            You&apos;re in.
          </DisplayText>
          <p className="mt-4 max-w-[50ch] text-offscript-muted">
            {username ||
            photo ||
            genres.length ||
            watching.length ||
            myBest.length
              ? "Your choices are saved."
              : "No setup needed."}{" "}
            Anything you skipped can be finished later from your profile.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <AccentButton
              className="rounded-[3px]"
              onClick={() => enter("/home")}
            >
              Go to Home
            </AccentButton>
            <ActionButton onClick={() => enter("/profile")}>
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
    router.push(step === 3 ? "/onboarding/done" : `/onboarding/${step + 1}`);
  const skipAll = () => router.push("/onboarding/done");

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-[640px] px-5 pb-36 scroll-pb-36 pt-[clamp(24px,5vw,56px)]">
        <header className="mb-7 flex items-center gap-4">
          <Link
            className="shrink-0 font-display text-xl font-black uppercase no-underline [font-stretch:80%]"
            href="/home"
          >
            OFFSCRIPT<i className="text-offscript-lime">.</i>
          </Link>
          <div className="flex flex-1 gap-1.5" aria-label={`Step ${step} of 3`}>
            {[1, 2, 3].map((item) => (
              <span
                className="h-[3px] flex-1 bg-[#333] data-[active=true]:bg-offscript-lime"
                key={item}
                data-active={item <= step}
              />
            ))}
          </div>
          <span className="mono">0{step} / 03</span>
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
              Pick a username. A profile picture is optional.
            </p>
            <div className="my-6 flex items-center gap-4">
              <span
                aria-hidden="true"
                className="grid size-24 shrink-0 place-items-center rounded-full border border-[#3a3a3a] bg-offscript-surface bg-cover bg-center text-[30px] font-semibold text-offscript-muted"
                style={photo ? { backgroundImage: `url(${photo})` } : undefined}
              >
                {!photo && (username[0]?.toUpperCase() ?? "+")}
              </span>
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex min-h-11 cursor-pointer items-center rounded-[3px] border border-offscript-text px-4 text-[13px] focus-within:outline focus-within:outline-2 focus-within:outline-offscript-lime">
                  {photo ? "Change picture" : "Add picture"}
                  <input
                    className="sr-only"
                    type="file"
                    accept="image/*"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (!file?.type.startsWith("image/")) return;
                      if (photo) URL.revokeObjectURL(photo);
                      setPhoto(URL.createObjectURL(file));
                      event.target.value = "";
                    }}
                  />
                </label>
                {photo && (
                  <button
                    className="min-h-11 text-sm text-offscript-muted underline underline-offset-4"
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(photo);
                      setPhoto("");
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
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
                    event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
                  )
                }
                placeholder="username"
                maxLength={20}
              />
            </div>
            <p className="mono mt-1.5">
              3–20 characters: letters, numbers and underscores.
            </p>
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
            <div
              className="mt-6 grid grid-cols-3 gap-x-4 max-[600px]:grid-cols-2"
              role="group"
              aria-label="Genres"
            >
              {genreNames.map((genre) => {
                const on = genres.includes(genre);
                return (
                  <button
                    className={`flex min-h-16 min-w-0 items-center justify-between gap-2 border-t px-3 text-left font-display text-[24px] font-black uppercase leading-none [font-stretch:62%] ${on ? "border-offscript-lime bg-offscript-surface text-offscript-lime shadow-[inset_0_2px_0_#D8FF3E]" : "border-[#3a3a3a] text-offscript-muted hover:text-offscript-text"}`}
                    key={genre}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(genre, genres, setGenres)}
                  >
                    {genre}
                    <span
                      aria-hidden="true"
                      className={`font-sans text-sm ${on ? "" : "invisible"}`}
                    >
                      ✓
                    </span>
                  </button>
                );
              })}
            </div>
            <h2 className="mt-10 text-[17px] font-semibold">What you watch</h2>
            <div
              className="mt-3 flex flex-wrap gap-2"
              role="group"
              aria-label="What you watch"
            >
              {watchOptions.map((option) => {
                const on = watching.includes(option);
                return (
                  <button
                    className={`min-h-11 rounded-full border px-4 text-sm font-medium ${on ? "border-offscript-lime bg-offscript-lime text-[#171717]" : "border-[#4a4a4a] text-offscript-muted hover:text-offscript-text"}`}
                    key={option}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(option, watching, setWatching)}
                  >
                    {on && <span aria-hidden="true">✓ </span>}
                    {option}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <DisplayText as="h1" className="text-[clamp(40px,5vw,60px)]">
              Your taste. Your picks.
            </DisplayText>
            <p className="mt-3 max-w-[56ch] text-sm text-offscript-muted">
              My Best is up to five films or shows that represent your taste.
              Add one now and fill the other places whenever you like.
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
              <ActionButton
                onClick={() => enter("/profile/edit-mybest?from=onboarding")}
              >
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
          {step < 3 ? (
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
