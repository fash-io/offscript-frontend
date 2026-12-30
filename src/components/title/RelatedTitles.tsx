import Link from "next/link";
import { findTitle, titleHref } from "@/components/feed/titles";
import { Artwork } from "@/components/media/Artwork";
import { DisplayText } from "@/components/shared/DisplayText";
import { allConversations } from "@/lib/data/conversation-directory";
import { getFilmCast } from "@/lib/data/film-cast";
import { titleGenres } from "@/lib/data/genres";
import { series } from "@/lib/data/series";
import { titles } from "@/lib/data/titles";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

function facts(title: Title) {
  const show = series.find((item) => item.slug === slugify(title.name));
  return show
    ? {
        makers: show.creators,
        cast: show.cast.map((item) => item.name),
        genres: show.genres,
        placeholder: show.placeholder,
      }
    : {
        makers: title.director.split(" & "),
        cast: getFilmCast(title).map((item) => item.name),
        genres: titleGenres[slugify(title.name)] ?? [],
        placeholder: false,
      };
}

type Pick = { title: Title; why: string };

function related(title: Title) {
  const own = facts(title);
  const slug = slugify(title.name);
  const others = titles.filter(
    (item) => item.name !== title.name && !facts(item).placeholder,
  );
  const used = new Set<string>();
  const take = (picks: (Pick | null)[]) =>
    picks
      .filter(
        (pick): pick is Pick => pick !== null && !used.has(pick.title.name),
      )
      .slice(0, 3)
      .map((pick) => (used.add(pick.title.name), pick));

  const people = take(
    others.map((item) => {
      const other = facts(item);
      const maker = other.makers.find((name) => own.makers.includes(name));
      const actor = other.cast.find((name) => own.cast.includes(name));
      if (maker) return { title: item, why: `Also from ${maker}` };
      return actor ? { title: item, why: `Also features ${actor}` } : null;
    }),
  );

  const talkers = allConversations
    .filter((item) => item.titleSlug === slug)
    .map((item) => item.username);
  const discussed = take(
    [...allConversations]
      .filter(
        (item) => item.titleSlug !== slug && talkers.includes(item.username),
      )
      .sort((a, b) => b.replies - a.replies)
      .map((item) => {
        const found = findTitle(item.titleSlug);
        return found && !facts(found).placeholder
          ? {
              title: found,
              why: `@${item.username} has been talking about both`,
            }
          : null;
      })
      .filter(
        (pick, index, list) =>
          list.findIndex((other) => other?.title.name === pick?.title.name) ===
          index,
      ),
  );

  const liked = take(
    others
      .map((item) => ({
        item,
        shared: facts(item).genres.filter((genre) =>
          own.genres.includes(genre),
        ),
      }))
      .filter(
        ({ item, shared }) => item.kind === title.kind && shared.length > 0,
      )
      .sort((a, b) => b.shared.length - a.shared.length)
      .map(({ item, shared }) => ({
        title: item,
        why: `Shares ${shared.slice(0, 2).join(" and ").toLowerCase()}`,
      })),
  );

  return [
    { label: "If you liked this", picks: liked },
    { label: "From the same people", picks: people },
    { label: "People are also discussing", picks: discussed },
  ].filter((group) => group.picks.length > 0);
}

export function RelatedTitles({ title }: { title: Title }) {
  const groups = related(title);
  if (!groups.length) return null;
  return (
    <section className="min-w-0">
      <DisplayText as="h2" className="text-[clamp(30px,5.2vw,90px)]">
        Where next
      </DisplayText>
      {groups.map((group) => (
        <div className="mt-8" key={group.label}>
          <p className="mono mb-4 text-offscript-lime">{group.label}</p>
          <div className="grid gap-x-6 gap-y-5 md:grid-cols-3">
            {group.picks.map((pick) => (
              <Link
                className="group grid grid-cols-[72px_minmax(0,1fr)] items-center gap-4 no-underline md:grid-cols-[88px_minmax(0,1fr)]"
                href={titleHref(pick.title)}
                key={pick.title.name}
              >
                <Artwork title={pick.title} variant="p" />
                <span>
                  <b className="block leading-snug group-hover:text-offscript-lime">
                    {pick.title.name}
                  </b>
                  <span className="mono">{pick.why}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
