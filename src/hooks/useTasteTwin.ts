"use client";

import { useEffect, useState } from "react";
import { findTitle } from "@/components/feed/titles";
import { communityPeople, YOUR_WATCHED_TITLES } from "@/lib/data/community";

const KEY = "offscript:taste-twin";
const DAY = 86_400_000;
const SHOW_FOR = 3 * DAY;
const CYCLE = 14 * DAY;

function match(username: string) {
  const person = communityPeople.find((item) => item.username === username);
  if (!person) return null;
  const titles = (slugs: string[]) => slugs.map(findTitle).filter((title) => title !== undefined);
  const shared = titles(person.watched.filter((slug) => YOUR_WATCHED_TITLES.includes(slug)));
  const theirs = titles(person.recommends.filter((slug) => !YOUR_WATCHED_TITLES.includes(slug))).slice(0, 3);
  // Three shared films and something new to suggest, or it is not worth showing.
  return shared.length >= 3 && theirs.length >= 2 ? { person, shared, theirs } : null;
}

/** Holds one match for two weeks and shows it for the first three days only. */
export function useTasteTwin(following: ReadonlySet<string>) {
  // Read once: following the suggested person should not make the card vanish.
  const [alreadyFollowed] = useState(() => following);
  const [twin, setTwin] = useState<ReturnType<typeof match>>(null);

  useEffect(() => {
    let saved: { username: string; since: number } | null = null;
    try {
      saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    } catch { }
    const now = Date.now();
    if (!saved || now - saved.since > CYCLE || !match(saved.username) || alreadyFollowed.has(saved.username)) {
      const best = communityPeople
        .filter((person) => !alreadyFollowed.has(person.username))
        .map((person) => match(person.username))
        .filter((item) => item !== null)
        .sort((a, b) => b.shared.length - a.shared.length)[0];
      saved = best ? { username: best.person.username, since: now } : null;
      try {
        if (saved) localStorage.setItem(KEY, JSON.stringify(saved));
      } catch { }
    }
    const next = saved && now - saved.since < SHOW_FOR ? match(saved.username) : null;
    queueMicrotask(() => setTwin(next));
  }, [alreadyFollowed]);

  return twin;
}
