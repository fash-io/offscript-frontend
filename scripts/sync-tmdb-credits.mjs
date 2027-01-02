// Refreshes src/lib/data/tmdb-tv-credits.json from TMDB TV aggregate credits.
// Usage: TMDB_TOKEN=<v4 read access token> node scripts/sync-tmdb-credits.mjs
// A value TMDB does not return is left out, never estimated.
import { readFile, writeFile } from "node:fs/promises";

const SHOWS = [
  { name: "Sherlock", id: 19885 },
  { name: "Patrick Melrose", id: 72787 },
  { name: "Eric", id: 217667 },
  { name: "Parade’s End", query: "Parade's End", year: 2012 },
];
const FILE = new URL("../src/lib/data/tmdb-tv-credits.json", import.meta.url);

if (!process.env.TMDB_TOKEN) throw new Error("Set TMDB_TOKEN first.");

async function tmdb(path) {
  const response = await fetch(`https://api.themoviedb.org/3${path}`, {
    headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}` },
  });
  if (!response.ok) throw new Error(`TMDB ${response.status} for ${path}`);
  return response.json();
}

const slugify = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const data = JSON.parse(await readFile(FILE, "utf8"));

for (const show of SHOWS) {
  const id = show.id ?? (await tmdb(`/search/tv?query=${encodeURIComponent(show.query)}&first_air_date_year=${show.year}`)).results[0]?.id;
  if (!id) continue;
  const details = await tmdb(`/tv/${id}`);
  const { cast } = await tmdb(`/tv/${id}/aggregate_credits`);
  const seasons = [];
  // Season 0 holds specials, so it is not counted as a season.
  for (const { season_number: number } of details.seasons.filter((season) => season.season_number > 0)) {
    const credits = await tmdb(`/tv/${id}/season/${number}/aggregate_credits`);
    const { episodes } = await tmdb(`/tv/${id}/season/${number}`);
    seasons.push({
      number,
      ids: new Set(credits.cast.map((member) => member.id)),
      years: episodes.flatMap((episode) => (episode.air_date ? [Number(episode.air_date.slice(0, 4))] : [])),
    });
  }
  for (const member of cast) {
    const person = data[slugify(member.name)];
    // Only refresh people already listed, so the file stays limited to profiles in the app.
    if (!person) continue;
    const appeared = seasons.filter((season) => season.ids.has(member.id));
    const years = appeared.flatMap((season) => season.years);
    person[show.name] = {
      character: member.roles.map((role) => role.character).filter(Boolean).join(" / ") || undefined,
      episodes: member.total_episode_count || undefined,
      seasons: appeared.length || undefined,
      firstYear: years.length ? Math.min(...years) : undefined,
      lastYear: years.length ? Math.max(...years) : undefined,
      ongoing: years.length ? details.in_production && appeared.some((season) => season.number === Math.max(...seasons.map((item) => item.number))) : undefined,
    };
  }
}

await writeFile(FILE, `${JSON.stringify(data, null, 2)}\n`);
