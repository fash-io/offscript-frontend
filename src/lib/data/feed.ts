// Sample feed data. Every person, project and event in `stories` is invented.
export type Certainty = "Confirmed" | "Reported" | "Rumour" | "Speculation";

export type Entity = {
  id: string;
  name: string;
  type: "actor" | "director" | "film" | "series";
};

export const entities = {
  marlowe: { id: "ines-marlowe", name: "Ines Marlowe", type: "director" },
  okoro: { id: "dayo-okoro", name: "Dayo Okoro", type: "actor" },
  saltRoad: { id: "salt-road", name: "Salt Road", type: "film" },
  harbour: { id: "harbour-lights", name: "Harbour Lights", type: "film" },
  nightShift: { id: "night-shift", name: "Night Shift", type: "series" },
} satisfies Record<string, Entity>;

export type Story = {
  id: string;
  kind: "recognition" | "industry" | "title";
  weight: "major" | "standard" | "minor";
  certainty: Certainty;
  source: string;
  headline: string;
  detail: string;
  entities: Entity[];
  hue: number;
  minutesAgo: number;
};

const { marlowe, okoro, saltRoad, harbour, nightShift } = entities;

export const stories: Story[] = [
  {
    id: "harbour-record",
    kind: "industry",
    weight: "major",
    certainty: "Confirmed",
    source: "Studio statement",
    headline:
      "Harbour Lights has the biggest opening yet for a first-time director",
    detail:
      "The studio published its opening weekend figures on Monday. It is also holding the film in cinemas for two extra weeks.",
    entities: [harbour],
    hue: 200,
    minutesAgo: 50,
  },
  {
    id: "marlowe-nom",
    kind: "recognition",
    weight: "major",
    certainty: "Confirmed",
    source: "Awards body",
    headline: "Ines Marlowe is nominated for Best Director",
    detail:
      "The nomination is for Harbour Lights. Winners are announced in February.",
    entities: [marlowe, harbour],
    hue: 40,
    minutesAgo: 210,
  },
  {
    id: "salt-trailer",
    kind: "title",
    weight: "standard",
    certainty: "Confirmed",
    source: "Distributor",
    headline: "Salt Road has its first trailer",
    detail: "Two minutes, almost no dialogue, and a release window in 2027.",
    entities: [saltRoad],
    hue: 22,
    minutesAgo: 340,
  },
  {
    id: "okoro-cast",
    kind: "industry",
    weight: "standard",
    certainty: "Reported",
    source: "Trade press",
    headline: "Dayo Okoro is in talks to lead Ines Marlowe’s next film",
    detail: "Neither side has confirmed it, and no deal has been announced.",
    entities: [okoro, marlowe],
    hue: 285,
    minutesAgo: 1500,
  },
  {
    id: "shift-episode",
    kind: "title",
    weight: "minor",
    certainty: "Confirmed",
    source: "Broadcaster",
    headline: "Night Shift episode 6 is out",
    detail: "Two episodes are left in the season.",
    entities: [nightShift],
    hue: 225,
    minutesAgo: 1700,
  },
  {
    id: "salt-delay",
    kind: "industry",
    weight: "standard",
    certainty: "Rumour",
    source: "Unverified social posts",
    headline: "Salt Road may be moving its release date",
    detail:
      "Nothing official supports this. The distributor still lists the original date.",
    entities: [saltRoad],
    hue: 15,
    minutesAgo: 2900,
  },
  {
    id: "shift-renewal",
    kind: "industry",
    weight: "minor",
    certainty: "Speculation",
    source: "Critics’ commentary",
    headline: "Could Night Shift get a second season?",
    detail:
      "Viewing has grown week on week, but the broadcaster has not said anything.",
    entities: [nightShift],
    hue: 250,
    minutesAgo: 4400,
  },
  {
    id: "okoro-interview",
    kind: "industry",
    weight: "minor",
    certainty: "Confirmed",
    source: "Interview",
    headline: "Dayo Okoro on why he turns down most scripts",
    detail:
      "He says he waits for parts where the silence does some of the work.",
    entities: [okoro],
    hue: 300,
    minutesAgo: 5800,
  },
];
