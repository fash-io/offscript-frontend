"use client";

import { useState } from "react";
import { FilmReaction } from "@/components/title/FilmReaction";
import { TitleActions } from "@/components/title/TitleActions";
import { FilmConversations } from "@/components/title/FilmConversations";
import { FilmPersonPreview } from "@/components/title/FilmPersonPreview";
import { FilmRelatedTitles } from "@/components/title/FilmRelatedTitles";
import { FilmSynopsis } from "@/components/title/FilmSynopsis";
import { CastAndCrew } from "@/components/title/CastAndCrew";
import { TitleDetailSections } from "@/components/title/TitleDetailSections";
import { TitleFacts } from "@/components/title/TitleFacts";
import { TitleHero } from "@/components/title/TitleHero";
import { TitlePageBar } from "@/components/title/TitlePageBar";
import { getFilmCast } from "@/lib/data/film-cast";
import { titleGenres } from "@/lib/data/genres";
import { titles } from "@/lib/data/titles";
import { routes } from "@/lib/constants/routes";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";
import { DisplayText } from "@/components/shared/DisplayText";

export function FilmDetail({ title }: { title: Title }) {
  const [selectedPerson, setSelectedPerson] = useState<string | null>(null);
  const credits = getFilmCast(title);
  const titleSlug = slugify(title.name);
  const titleIndex = titles.findIndex(
    (entry) => slugify(entry.name) === titleSlug,
  );
  const directors = title.director.split(" & ");
  const genres = titleGenres[titleSlug] ?? [];
  const headingDesktopSize = `min(${Math.max(7, Math.min(15, 95 / (title.name.length * 0.46)))}vw, 230px)`;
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
      <TitlePageBar
        backHref={routes.home}
        breadcrumb={`Film · ${title.year}`}
      />
      <TitleHero
        title={title}
        heading={title.name}
        headingSize={headingDesktopSize}
        headingClassName="w-[56rem]"
        metaClassName="mt-8"
        meta={
          <>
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
          </>
        }
        actions={<TitleActions title={title} watchedFirst />}
      />

      <TitleDetailSections>
        <CastAndCrew
          credits={credits.map((credit, index) => ({
            ...credit,
            hue: (titleIndex * 40 + index * 55) % 360,
          }))}
          onSelectPerson={setSelectedPerson}
        >
          <>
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
          </>
        </CastAndCrew>

        <section className="min-w-0">
          <FilmReaction title={title} />
        </section>

        <FilmConversations title={title} />

        <section className="min-w-0">
          <p className="mono text-offscript-lime">Synopsis</p>
          <FilmSynopsis title={title} />
          <TitleFacts
            items={[
              { label: "Released", value: title.year },
              { label: "Runtime", value: `${title.runtime} min` },
              { label: "Directed by", value: directors.join(" & ") },
              { label: "Genres", value: genres.join(" · ") || "Not listed" },
              {
                label: "Rights",
                value: "Public domain in the US. Verify for your region.",
              },
              {
                label: "Artwork",
                value: "Wikimedia Commons, where available",
              },
            ]}
          />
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
            <FilmRelatedTitles
              title={`More from ${directors[0]}`}
              items={sameDirector}
            />
          )}
          {sameCast.length > 0 && (
            <FilmRelatedTitles
              title="Also featuring familiar cast"
              items={sameCast}
            />
          )}
          <FilmRelatedTitles title="Similar films" items={similar} />
          <p className="mono mt-8">
            Join to see recommendations from people with your taste.
          </p>
        </section>
      </TitleDetailSections>

      {selectedPerson && (
        <FilmPersonPreview
          person={selectedPerson}
          titles={personTitles}
          isDirector={isDirector}
          isActor={isActor}
          onClose={() => setSelectedPerson(null)}
        />
      )}
    </main>
  );
}
