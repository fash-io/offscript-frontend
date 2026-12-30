import { CastAndCrew } from "@/components/title/CastAndCrew";
import { Disclosure } from "@/components/title/Disclosure";
import { FilmConversations } from "@/components/title/FilmConversations";
import { PublishedContributions } from "@/components/publish/Publishing";
import { FilmReaction } from "@/components/title/FilmReaction";
import { FilmSynopsis } from "@/components/title/FilmSynopsis";
import { PeopleLinks } from "@/components/title/PersonLink";
import { RelatedTitles } from "@/components/title/RelatedTitles";
import { TitleActions } from "@/components/title/TitleActions";
import { TitleDetailSections } from "@/components/title/TitleDetailSections";
import { TitleFacts } from "@/components/title/TitleFacts";
import { TitleHero } from "@/components/title/TitleHero";
import { TitlePageBar } from "@/components/title/TitlePageBar";
import { TrailerButton } from "@/components/title/TrailerButton";
import { routes } from "@/lib/constants/routes";
import { getFilmCast } from "@/lib/data/film-cast";
import { titleGenres } from "@/lib/data/genres";
import { titles } from "@/lib/data/titles";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

export function FilmDetail({ title }: { title: Title }) {
  const slug = slugify(title.name);
  const titleIndex = titles.findIndex((entry) => slugify(entry.name) === slug);
  const credits = getFilmCast(title);
  const directors = title.director.split(" & ");
  const genres = titleGenres[slug] ?? [];

  return (
    <main className="min-h-screen">
      <TitlePageBar
        backHref={routes.home}
        breadcrumb={`Film · ${title.year}`}
      />
      <TitleHero
        title={title}
        heading={title.name}
        metaClassName="mt-8"
        meta={
          <p className="mono">
            {title.year} · {title.runtime} min · {genres.join(" · ")}
          </p>
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <TitleActions title={title} watchedFirst />
            <TrailerButton name={title.name} slug={slug} />
          </div>
        }
      />

      <TitleDetailSections>
        <section className="min-w-0">
          <p className="mono text-offscript-lime">Synopsis</p>
          <FilmSynopsis title={title} />
          <p className="mt-8">
            <span className="mono block">Directed by</span>
            <PeopleLinks names={directors} />
          </p>
          {credits.length > 0 && (
            <p>
              <span className="mono block">Starring</span>
              <PeopleLinks
                names={credits.slice(0, 3).map((credit) => credit.name)}
              />
            </p>
          )}
          <Disclosure label="More details">
            <TitleFacts
              items={[
                { label: "Released", value: title.year },
                { label: "Runtime", value: `${title.runtime} min` },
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
          </Disclosure>
          <div className="mt-12">
            <FilmReaction title={title} />
          </div>
        </section>

        <CastAndCrew
          credits={credits.map((credit, index) => ({
            ...credit,
            hue: (titleIndex * 40 + index * 55) % 360,
          }))}
        >
          <p className="mono">Director</p>
          <p>
            <PeopleLinks names={directors} />
          </p>
          <p className="mono">
            Writers, cinematographers and other crew aren’t listed yet.
          </p>
        </CastAndCrew>

        <PublishedContributions subject={slugify(title.name)} />
        <FilmConversations title={title} />

        <RelatedTitles title={title} />
      </TitleDetailSections>
    </main>
  );
}
