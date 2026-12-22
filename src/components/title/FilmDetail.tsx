"use client";

import Link from "next/link";
import { useState } from "react";
import { Artwork } from "@/components/media/Artwork";
import { CopyLinkButton } from "@/components/shared/CopyLinkButton";
import { FilmReaction } from "@/components/title/FilmReaction";
import { TitleActions } from "@/components/title/TitleActions";
import { FilmConversations } from "@/components/title/FilmConversations";
import { FilmSynopsis } from "@/components/title/FilmSynopsis";
import { getFilmCast } from "@/lib/data/film-cast";
import { titleGenres } from "@/lib/data/genres";
import { titles } from "@/lib/data/titles";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";
import { routes } from "@/lib/constants/routes";
import { DisplayText } from "@/components/shared/DisplayText";
import { InitialAvatar } from "@/components/shared/InitialAvatar";
import { Toast } from "@/components/overlays/Toast";
import { useToast } from "@/hooks/useToast";
import { DiscoveryTitleTile } from "../community/DiscoveryTitleTile";
import { CARD_LAYOUTS } from "@/lib/constants/card-layout";

export function FilmDetail({ title }: { title: Title }) {
  const [crewOpen, setCrewOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<string | null>(null);
  const [toast, setToast] = useToast();
  const credits = getFilmCast(title);
  const titleSlug = slugify(title.name);
  const titleIndex = titles.findIndex(
    (entry) => slugify(entry.name) === titleSlug,
  );
  const directors = title.director.split(" & ");
  const genres = titleGenres[titleSlug] ?? [];
  const headingDesktopSize = `min(${Math.max(7, Math.min(15, 95 / (title.name.length * 0.46)))}vw, 230px)`;
  const headingMobileSize = `min(19vw, calc(88vw / ${title.name.length * 0.75}))`;
  const sameDirector: Title[] = [];
  const sameCast: Title[] = [];
  const similar: Title[] = [];
  titles
    .filter(
      (candidate) => candidate.kind === "Film" && candidate.name !== title.name,
    )
    .forEach((candidate) => {
      if (
        candidate.director
          .split(" & ")
          .some((director) => directors.includes(director))
      ) {
        sameDirector.push(candidate);
        return;
      }
      const candidateCast = getFilmCast(candidate).map((credit) => credit.name);
      if (credits.some((credit) => candidateCast.includes(credit.name))) {
        sameCast.push(candidate);
        return;
      }
      if (
        (titleGenres[slugify(candidate.name)] ?? []).some((genre) =>
          genres.includes(genre),
        )
      )
        similar.push(candidate);
    });

  const personTitles = selectedPerson
    ? titles.filter(
        (candidate) =>
          candidate.kind === "Film" &&
          (candidate.director.split(" & ").includes(selectedPerson) ||
            getFilmCast(candidate).some(
              (credit) => credit.name === selectedPerson,
            )),
      )
    : [];
  const isDirector = selectedPerson
    ? directors.includes(selectedPerson)
    : false;
  const isActor = selectedPerson
    ? credits.some((credit) => credit.name === selectedPerson)
    : false;

  return (
    <main className="min-h-screen">
      <header className="sticky top-0 left-0 z-[5] flex items-center justify-between bg-[rgba(23,23,23,0.72)] px-page-gutter py-[calc(14px+env(safe-area-inset-top,0px))] backdrop-blur-xl max-md:flex-wrap">
        <Link
          className="border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold no-underline"
          href={routes.home}
        >
          ← Back
        </Link>
        <span className="mono">Film · {title.year}</span>
        <CopyLinkButton onMessage={setToast} />
      </header>

      <section className="relative isolate grid min-h-[calc(100svh-60px)] grid-cols-[repeat(12,minmax(0,1fr))] grid-rows-[1fr_auto_auto] overflow-hidden px-page-gutter pb-8 max-md:min-h-0 max-md:grid-rows-[auto_auto_auto_auto] max-md:pb-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background: `radial-gradient(circle at 75% 30%, hsl(${title.hue} 60% 30% / .55), transparent 60%)`,
          }}
        />
        <div
          className="pointer-events-none absolute -inset-[10%] -z-[1] overflow-hidden opacity-[.28] blur-[46px] saturate-[1.2]"
          aria-hidden="true"
        >
          <Artwork title={title} variant="l" background />
        </div>
        <div className="col-start-8 col-end-11 row-start-1 mt-[clamp(24px,5vw,64px)] self-start max-lg:col-start-7 max-lg:col-end-12 max-md:col-start-1 max-md:col-end-9 max-md:row-start-1 max-md:mt-5 max-md:w-auto max-md:max-w-[300px]">
          <Artwork title={title} variant="p" />
        </div>
        <DisplayText
          as="h1"
          className="w-[56rem] col-span-full row-start-1 z-[2] mb-[-.04em] self-end text-[length:var(--desktop-title-size)] [overflow-wrap:anywhere] [text-shadow:0_4px_40px_rgba(10,10,10,.6)] max-md:row-start-2 max-md:mt-[-.15em] max-md:text-[length:var(--mobile-title-size)]"
          style={
            {
              "--desktop-title-size": headingDesktopSize,
              "--mobile-title-size": headingMobileSize,
            } as React.CSSProperties
          }
        >
          {title.name}
        </DisplayText>
        <div className="col-start-1 col-end-8 row-start-2 mt-8 max-md:col-span-full max-md:row-start-3 max-md:mt-4">
          <p className="mono">
            {title.year} · {title.runtime} min · {genres.join(" · ")}
          </p>
          <p className="mt-5 text-xl font-semibold max-md:text-lg">
            <span className="mono block">Directed by</span>
            {directors.map((director, index) => (
              <span key={director}>
                {index > 0 && " & "}
                <button
                  className="border-b border-[#555] text-left font-semibold transition-colors hover:border-offscript-lime hover:text-offscript-lime focus-visible:border-offscript-lime focus-visible:text-offscript-lime"
                  type="button"
                  onClick={() => setSelectedPerson(director)}
                >
                  {director}
                </button>
              </span>
            ))}
          </p>
        </div>
        <div className="col-span-full row-start-3 mt-5 max-md:row-start-4">
          <TitleActions title={title} watchedFirst />
        </div>
      </section>

      <div className="mx-auto grid max-w-[1100px] gap-[clamp(64px,9vw,120px)] px-page-gutter pb-[120px] pt-[clamp(48px,8vw,96px)] max-md:gap-14">
        <section className="min-w-0">
          <p className="mono text-offscript-lime">Cast and crew</p>
          <div className="my-5 mb-7 flex flex-wrap gap-x-[clamp(20px,4vw,56px)] gap-y-5">
            {credits.map((credit, index) => (
              <div
                className="flex items-center gap-3"
                style={{ marginTop: `${(index * 23) % 40}px` }}
                key={credit.name}
              >
                <InitialAvatar
                  hue={(titleIndex * 40 + index * 55) % 360}
                  initials={credit.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                  large
                />
                <span>
                  <button
                    className="border-b border-[#555] text-left font-semibold transition-colors hover:border-offscript-lime hover:text-offscript-lime focus-visible:border-offscript-lime focus-visible:text-offscript-lime"
                    type="button"
                    onClick={() => setSelectedPerson(credit.name)}
                  >
                    {credit.name}
                  </button>
                  <i className="block font-mono text-[11px] not-italic text-offscript-muted">
                    {credit.character}
                  </i>
                </span>
              </div>
            ))}
          </div>
          <button
            className="border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold"
            type="button"
            aria-expanded={crewOpen}
            onClick={() => setCrewOpen((open) => !open)}
          >
            {crewOpen ? "Hide full cast and crew" : "Full cast and crew"}
          </button>
          {crewOpen && (
            <div className="mt-5 grid gap-2">
              <p className="mono">Directed by</p>
              <p>
                {directors.map((director) => (
                  <button
                    className="mr-2 border-b border-[#555] text-left font-semibold transition-colors hover:border-offscript-lime hover:text-offscript-lime"
                    type="button"
                    key={director}
                    onClick={() => setSelectedPerson(director)}
                  >
                    {director}
                  </button>
                ))}
              </p>
              <p className="mono">Cast, as listed</p>
              {credits.map((credit) => (
                <p key={credit.name}>
                  <button
                    className="border-b border-[#555] text-left font-semibold transition-colors hover:border-offscript-lime hover:text-offscript-lime"
                    type="button"
                    onClick={() => setSelectedPerson(credit.name)}
                  >
                    {credit.name}
                  </button>
                  <span className="mono"> as {credit.character}</span>
                </p>
              ))}
              <p className="mono mt-2">
                Writers, cinematographers and the rest of the crew aren’t in the
                prototype data.
              </p>
            </div>
          )}
        </section>

        <section className="min-w-0">
          <FilmReaction title={title} />
        </section>

        <FilmConversations title={title} />

        <section className="min-w-0">
          <p className="mono text-offscript-lime">Synopsis</p>
          <FilmSynopsis title={title} />
          <dl className="mt-7 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 max-md:grid-cols-1 max-md:gap-y-0">
            <dt className="font-mono text-xs font-normal text-offscript-muted">
              Released
            </dt>
            <dd className="m-0 max-md:mb-3">{title.year}</dd>
            <dt className="font-mono text-xs font-normal text-offscript-muted">
              Runtime
            </dt>
            <dd className="m-0 max-md:mb-3">{title.runtime} min</dd>
            <dt className="font-mono text-xs font-normal text-offscript-muted">
              Directed by
            </dt>
            <dd className="m-0 max-md:mb-3">{directors.join(" & ")}</dd>
            <dt className="font-mono text-xs font-normal text-offscript-muted">
              Genres
            </dt>
            <dd className="m-0 max-md:mb-3">
              {genres.join(" · ") || "Not listed"}
            </dd>
            <dt className="font-mono text-xs font-normal text-offscript-muted">
              Rights
            </dt>
            <dd className="m-0 max-md:mb-3">
              Public domain in the US. Verify for your region.
            </dd>
            <dt className="font-mono text-xs font-normal text-offscript-muted">
              Artwork
            </dt>
            <dd className="m-0 max-md:mb-3">
              Wikimedia Commons, where available
            </dd>
          </dl>
          <p className="mono mt-4">
            Production and release details beyond this aren’t in the prototype
            data.
          </p>
        </section>

        <section className="min-w-0">
          <DisplayText as="h2" className="text-[clamp(30px,5.2vw,90px)]">
            Where next
          </DisplayText>
          {sameDirector.length > 0 && (
            <RelatedTitles
              title={`More from ${directors[0]}`}
              items={sameDirector}
            />
          )}
          {sameCast.length > 0 && (
            <RelatedTitles
              title="Also featuring familiar cast"
              items={sameCast}
            />
          )}
          <RelatedTitles title="Similar films" items={similar} />
          <p className="mono mt-8">
            Join to see recommendations from people with your taste.
          </p>
        </section>
      </div>

      {selectedPerson && (
        <div
          className="fixed inset-0 z-[85] bg-[rgba(10,10,10,0.55)]"
          role="presentation"
          onMouseDown={() => setSelectedPerson(null)}
        >
          <dialog
            className="fixed left-1/2 top-1/2 m-0 max-h-[90vh] w-[min(760px,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-md border-0 bg-offscript-surface p-0 text-offscript-text backdrop:bg-transparent"
            open
            aria-label={`${selectedPerson} profile`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              className="sticky top-0 z-[2] float-right mx-4 mt-3.5 border-b-2 border-offscript-lime bg-offscript-surface p-1 font-mono text-xs font-medium uppercase"
              type="button"
              onClick={() => setSelectedPerson(null)}
            >
              Close
            </button>
            <div className="grid gap-4 p-7">
              <div className="flex items-center gap-3">
                <InitialAvatar
                  hue={(selectedPerson.length * 37) % 360}
                  initials={selectedPerson
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                  large
                />
                <span>
                  <h2>{selectedPerson}</h2>
                  <span className="mono">
                    {isDirector && isActor
                      ? "Director and actor"
                      : isDirector
                        ? "Director"
                        : "Actor"}{" "}
                    · profile preview
                  </span>
                </span>
              </div>
              <p className="mono">In this catalogue</p>
              <div className="my-6 flex flex-wrap items-start gap-x-3.5 gap-y-[18px]">
                {personTitles.map((item, i) => (
                  <RelatedTitleTile item={item} index={i} key={item.name} />
                ))}
              </div>
              {!personTitles.length && (
                <p className="mono">
                  No other credits are listed in the prototype catalogue.
                </p>
              )}
            </div>
          </dialog>
        </div>
      )}
      <Toast message={toast} />
    </main>
  );
}

function RelatedTitles({ title, items }: { title: string; items: Title[] }) {
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState<"next" | "previous" | null>(null);
  const pageSize = 4;
  const pageCount = Math.ceil(items.length / pageSize);
  const visibleItems = items.slice(page * pageSize, (page + 1) * pageSize);

  const changePage = (offset: number) => {
    setDirection(offset > 0 ? "next" : "previous");
    setPage((current) =>
      Math.max(0, Math.min(pageCount - 1, current + offset)),
    );
  };

  return (
    <div className="mt-7">
      <div className="flex items-center justify-between gap-4">
        <p className="mono text-offscript-lime">{title}</p>
        {pageCount > 1 && (
          <div className="flex shrink-0 items-center gap-2">
            <span className="font-mono text-[11px] text-offscript-muted">
              {page * pageSize + 1}–
              {Math.min((page + 1) * pageSize, items.length)} / {items.length}
            </span>
            <button
              aria-label="Previous four films"
              className="grid size-9 place-items-center border border-[#4a4a4a] text-xl leading-none transition-colors hover:border-offscript-lime hover:text-offscript-lime disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-[#4a4a4a] disabled:hover:text-inherit"
              disabled={page === 0}
              onClick={() => changePage(-1)}
              type="button"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              aria-label="Next four films"
              className="grid size-9 place-items-center border border-[#4a4a4a] text-xl leading-none transition-colors hover:border-offscript-lime hover:text-offscript-lime disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-[#4a4a4a] disabled:hover:text-inherit"
              disabled={page === pageCount - 1}
              onClick={() => changePage(1)}
              type="button"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )}
      </div>
      <div
        aria-live="polite"
        className={`my-6 flex flex-wrap items-start gap-x-3.5 gap-y-[18px] motion-reduce:animate-none ${
          direction === "next"
            ? "animate-related-films-next"
            : direction === "previous"
              ? "animate-related-films-previous"
              : ""
        }`}
        key={page}
      >
        {visibleItems.map((item) => (
          <RelatedTitleTile
            item={item}
            index={items.findIndex((t) => t.name === item.name)}
            key={item.name}
          />
        ))}
      </div>
    </div>
  );
}

function RelatedTitleTile({ item, index }: { item: Title; index: number }) {
  const slug = slugify(item.name);
  const layout = CARD_LAYOUTS[index % CARD_LAYOUTS.length];
  return (
    <DiscoveryTitleTile
      title={item}
      width={layout.width}
      marginTop={layout.marginTop}
      subtitle={`${item.name} · ${item.year}`}
      key={item.name}
    />
  );
  return (
    <Link
      className="block flex-none no-underline [&_.artwork-surface]:mb-2 [&:hover_.mono]:text-offscript-lime"
      href={routes.film(slug)}
      style={{ width: 110 }}
    >
      <Artwork title={item} />
      <span className="mono">{item.name}</span>
    </Link>
  );
}
