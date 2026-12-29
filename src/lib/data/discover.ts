// Hand-edited by the OFFSCRIPT desk. Nothing here depends on who is signed in.
export type DiscoverSectionId = "pick" | "trending" | "radar" | "news" | "person" | "collections";

/** Reorder to let the strongest thing lead. Leave an id out to drop that section. */
export const discoverOrder: DiscoverSectionId[] = ["pick", "news", "trending", "radar", "person", "collections"];

export const pick = {
    note: "Nosferatu still works because it is patient: a shadow on a stair does more than any jump. The four beside it get under the skin the same quiet way.",
    // Indexes into the title catalogue: lead first.
    lead: 0,
    supporting: [15, 12, 5, 16],
    conversationId: "nosferatu-opinion",
    feature: { slug: "slowburn", label: "Read: The Art of the Slow Burn" },
};

export const underTheRadar = [
    { slug: "d-o-a", why: "A man walks in to report a murder: his own. Lean, frantic and easy to miss beside the bigger noirs." },
    { slug: "detour", why: "Made cheaply and quickly, and it feels like a bad dream you cannot argue with." },
    { slug: "i-may-destroy-you", why: "Funny, unsettling and formally daring. It deals with sexual assault, so go in knowing that." },
    { slug: "dark", why: "A German puzzle box that rewards patience and a notepad." },
    { slug: "the-little-shop-of-horrors", why: "A scrappy comedy often overshadowed by the musical it inspired." },
];

export const personSpotlight = {
    name: "F. W. Murnau",
    why: "Behind this week’s pick. Follow the thread to Faust, where he turns light and smoke into something enormous.",
    titleSlugs: ["nosferatu", "faust"],
};

export const newsIds = ["harbour-record", "salt-trailer", "lagoon-lineup", "okoro-cast", "shift-episode", "metropolis-100"];
