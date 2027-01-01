// Sample feed data. Every person, project and event in `stories` is invented.
export type Certainty = "Confirmed" | "Reported" | "Rumour" | "Speculation";

export type Entity = { id: string; name: string; type: "actor" | "director" | "film" | "series" };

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
  /** Set for real catalogue titles, so the card can use their artwork. */
  titleSlug?: string;
  conversationId?: string;
  /** True for facts about real films. Everything else is invented. */
  real?: boolean;
};

const { marlowe, okoro, saltRoad, harbour, nightShift } = entities;

export const stories: Story[] = [
  { id: "metropolis-100", kind: "title", weight: "major", certainty: "Confirmed", source: "Film history: premiered in Berlin, 10 January 1927", headline: "Metropolis turns 100 next month", detail: "Fritz Lang’s city of the future is about to start its second century.", entities: [{ id: "metropolis", name: "Metropolis", type: "film" }], hue: 210, minutesAgo: 130, titleSlug: "metropolis", conversationId: "metropolis-current", real: true },
  { id: "lagoon-lineup", kind: "industry", weight: "standard", certainty: "Confirmed", source: "Festival announcement", headline: "Lagoon Film Festival names its first ten films", detail: "Harbour Lights opens the programme.", entities: [harbour], hue: 170, minutesAgo: 900 },
  { id: "harbour-record", kind: "industry", weight: "major", certainty: "Confirmed", source: "Studio statement", headline: "Harbour Lights has the biggest opening yet for a first-time director", detail: "The studio published its opening weekend figures on Monday. It is also holding the film in cinemas for two extra weeks.", entities: [harbour], hue: 200, minutesAgo: 50 },
  { id: "marlowe-nom", kind: "recognition", weight: "major", certainty: "Confirmed", source: "Awards body", headline: "Ines Marlowe is nominated for Best Director", detail: "The nomination is for Harbour Lights. Winners are announced in February.", entities: [marlowe, harbour], hue: 40, minutesAgo: 210 },
  { id: "salt-trailer", kind: "title", weight: "standard", certainty: "Confirmed", source: "Distributor", headline: "Salt Road has its first trailer", detail: "Two minutes, almost no dialogue, and a release window in 2027.", entities: [saltRoad], hue: 22, minutesAgo: 340 },
  { id: "okoro-cast", kind: "industry", weight: "standard", certainty: "Reported", source: "Trade press", headline: "Dayo Okoro is in talks to lead Ines Marlowe’s next film", detail: "Neither side has confirmed it, and no deal has been announced.", entities: [okoro, marlowe], hue: 285, minutesAgo: 1500 },
  { id: "shift-episode", kind: "title", weight: "minor", certainty: "Confirmed", source: "Broadcaster", headline: "Night Shift episode 6 is out", detail: "Two episodes are left in the season.", entities: [nightShift], hue: 225, minutesAgo: 1700 },
  { id: "salt-delay", kind: "industry", weight: "standard", certainty: "Rumour", source: "Unverified social posts", headline: "Salt Road may be moving its release date", detail: "Nothing official supports this. The distributor still lists the original date.", entities: [saltRoad], hue: 15, minutesAgo: 2900 },
  { id: "shift-renewal", kind: "industry", weight: "minor", certainty: "Speculation", source: "Critics’ commentary", headline: "Could Night Shift get a second season?", detail: "Viewing has grown week on week, but the broadcaster has not said anything.", entities: [nightShift], hue: 250, minutesAgo: 4400 },
  { id: "okoro-interview", kind: "industry", weight: "minor", certainty: "Confirmed", source: "Interview", headline: "Dayo Okoro on why he turns down most scripts", detail: "He says he waits for parts where the silence does some of the work.", entities: [okoro], hue: 300, minutesAgo: 5800 },
];

/** Where a person, film or series named in a story lives. */
export const entityHref = ({ id, type }: Entity) =>
  `/${type === "film" || type === "series" ? type : "people"}/${id}`;

/** Invented entities, which have no catalogue entry of their own. */
export const sampleEntity = (id: string, ...types: Entity["type"][]) =>
  (Object.values(entities) as Entity[]).find((entity) => entity.id === id && types.includes(entity.type));

// Sample contributions by members inside other people's conversations.
export type Reply = { id: string; conversationId: string; username: string; text: string; responses: number; minutesAgo: number };

export const replies: Reply[] = [
  { id: "r1", conversationId: "nosferatu-opinion", username: "maro.k", text: "The remakes explain him. The original never does, and that is the whole difference.", responses: 24, minutesAgo: 75 },
  { id: "r2", conversationId: "metropolis-current", username: "sade.s", text: "Watch the shift change again and tell me it isn’t about a Monday commute.", responses: 11, minutesAgo: 240 },
  { id: "r3", conversationId: "phantom-tragic", username: "yinka.reels", text: "Tragic until the unmasking. After that the film picks horror and never looks back.", responses: 18, minutesAgo: 40 },
  { id: "r4", conversationId: "safety-clock", username: "maro.k", text: "Camera placement does half the work: the street below is real, the drop is not what it looks like.", responses: 32, minutesAgo: 1600 },
  { id: "r5", conversationId: "kid-ending", username: "maro.k", text: "I came round on this after a second watch.", responses: 0, minutesAgo: 6 },
  { id: "r6", conversationId: "phantom-tragic", username: "sade.s", text: "The quiet stretch is what makes it work for me.", responses: 0, minutesAgo: 52 },
];

// Optional context, only where it adds something to the headline.
export const excerpts: Record<string, string> = {
  "kid-ending": "No speech, no explanation. A door opens and that is enough.",
  "nosferatu-opinion": "It is the stillness. He barely moves and you still want to leave the room.",
};
