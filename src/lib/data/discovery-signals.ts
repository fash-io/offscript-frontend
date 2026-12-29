import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

const awarenessValues = [
  85, 92, 80, 70, 88, 62, 66, 78, 58, 68, 55, 40, 45, 74, 52, 30, 25, 60, 35,
  42, 58, 64, 38, 72, 96,
];
const discussionGrowthValues = [
  40, 55, 30, 25, 60, 35, 20, 45, 15, 210, 70, 130, 90, 25, 85, 240, 310, 40,
  160, 95, 50, 60, 140, 35, 20,
];
const peopleTalkingValues = [
  420, 610, 260, 180, 540, 210, 170, 380, 120, 960, 340, 190, 150, 210, 330, 310,
  520, 200, 280, 170, 240, 300, 260, 230, 880,
];

export type DiscoverySignal = {
  awareness: number;
  growth: number;
  talking: number;
  trendScore: number;
  radarScore: number;
};

const signals = new Map<string, DiscoverySignal>(
  titles.slice(0, awarenessValues.length).map((title, index) => {
    const awareness = awarenessValues[index];
    const growth = discussionGrowthValues[index];
    const talking = peopleTalkingValues[index];
    return [
      slugify(title.name),
      {
        awareness,
        growth,
        talking,
        trendScore: (growth * Math.sqrt(talking)) / (awareness + 30),
        radarScore: talking / (awareness + 30),
      },
    ];
  }),
);

// Shows have no sample signals yet. This one is tagged by hand so the
// overlooked browser has a series to show.
signals.set("the-wire", { awareness: 44, growth: 0, talking: 0, trendScore: 0, radarScore: 0 });

export function getDiscoverySignal(slug: string): DiscoverySignal {
  return (
    signals.get(slug) ?? {
      awareness: 50,
      growth: 0,
      talking: 0,
      trendScore: 0,
      radarScore: 0,
    }
  );
}

export const trendingTitles = titles
  .slice(0, awarenessValues.length)
  .map((title) => ({ title, ...getDiscoverySignal(slugify(title.name)) }))
  .sort((left, right) => right.trendScore - left.trendScore)
  .slice(0, 6);

export const topTalkingCount = Math.max(
  ...trendingTitles.map((entry) => entry.talking),
);
