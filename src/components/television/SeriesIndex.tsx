import Link from "next/link";
import { SeriesPageBar } from "@/components/television/SeriesPageBar";
import { routes } from "@/lib/constants/routes";
import { series } from "@/lib/data/series";
import { getSeriesBySlug } from "@/lib/utils/series";
import { DisplayText } from "@/components/shared/DisplayText";
import { LeadText } from "@/components/shared/LeadText";

export function SeriesIndex() {
  return (
    <main className="min-h-screen">
      <SeriesPageBar backHref={routes.home} breadcrumb="Television" />
      <div className="mx-auto grid max-w-[1100px] gap-[clamp(64px,9vw,120px)] px-page-gutter pb-[120px] pt-[clamp(48px,8vw,96px)] max-md:gap-14">
        <div>
          <DisplayText as="h1" className="text-[clamp(56px,12vw,160px)]">
            Television
          </DisplayText>
          <LeadText className="mt-8">
            Three series in the prototype catalogue.
          </LeadText>
        </div>
        <div>
          {series.map((details) => (
            <SeriesIndexLink details={details} key={details.slug} />
          ))}
          <p className="mono mt-7">
            Jumong and Naruto are placeholder series: invented episodes, cast
            and credits under borrowed titles.
          </p>
        </div>
      </div>
    </main>
  );
}

function SeriesIndexLink({ details }: { details: (typeof series)[number] }) {
  const entry = getSeriesBySlug(details.slug);
  if (!entry)
    throw new Error(`Missing series catalogue entry for "${details.slug}".`);

  return (
    <Link
      className="flex w-full flex-wrap items-center justify-between gap-5 border-t border-[#333] py-[18px] text-left no-underline"
      href={routes.series(details.slug)}
    >
      <DisplayText as="span" className="text-[clamp(30px,5vw,64px)]">
        {entry.title.name}
      </DisplayText>
      <span className="mono">
        {details.run}
        {details.seasons.length > 0 &&
          ` · ${details.seasons.length} seasons`} · {details.status}
        {details.placeholder ? " · Placeholder" : ""}
      </span>
    </Link>
  );
}
