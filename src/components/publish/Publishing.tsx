"use client";

import { createContext, useContext, useRef, useState, type FormEvent, type PropsWithChildren } from "react";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

type Kind = "thought" | "conversation";
type Contribution = { id: number; kind: Kind; subject: string; headline: string; body: string; spoiler: boolean };

const Context = createContext<{ items: Contribution[]; open: (subject?: string) => void } | null>(null);
const field = "w-full border border-white/20 bg-transparent p-3 text-offscript-text";

export function PublishingProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<Contribution[]>([]);
  const [kind, setKind] = useState<Kind>("thought");
  const [subject, setSubject] = useState("");
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);

  const open = (next = "") => {
    setSubject(next);
    setError("");
    dialog.current?.showModal();
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const headline = String(data.get("headline") ?? "").trim();
    const body = String(data.get("body")).trim();
    if (kind === "conversation" && !headline) return setError("Give your conversation a title.");
    if (!body) return setError(kind === "thought" ? "Write your thought first." : "Add an opening message.");
    setItems((current) => [
      { id: current.length + 1, kind, subject, headline: kind === "conversation" ? headline : "", body, spoiler: data.has("spoiler") },
      ...current,
    ]);
    form.current?.reset();
    dialog.current?.close();
  };

  return (
    <Context.Provider value={{ items, open }}>
      {children}
      <dialog ref={dialog} aria-label="Create" className="w-[min(36rem,calc(100%-2rem))] bg-[#242424] p-5 text-offscript-text backdrop:bg-black/70">
        <form ref={form} onSubmit={submit} className="grid gap-4">
          <div className="flex flex-wrap gap-2">
            {(["thought", "conversation"] as const).map((option) => (
              <button key={option} type="button" aria-pressed={kind === option} onClick={() => { setKind(option); setError(""); }} className="border border-white/20 px-3 py-2 aria-pressed:bg-[#D8FF3E] aria-pressed:text-[#171717]">
                {option === "thought" ? "Share a thought" : "Start a conversation"}
              </button>
            ))}
          </div>
          {kind === "conversation" && <input name="headline" aria-label="Title" placeholder="Title" className={field} />}
          <textarea name="body" rows={5} aria-label={kind === "thought" ? "Your thought" : "Opening message"} placeholder={kind === "thought" ? "What's on your mind?" : "Set the scene, or ask your question"} className={field} />
          <select aria-label="Subject" value={subject} onChange={(event) => setSubject(event.target.value)} className={`${field} bg-[#242424]`}>
            <option value="">No subject</option>
            {titles.map((title) => (
              <option key={title.name} value={slugify(title.name)}>{title.name}</option>
            ))}
          </select>
          <label className="flex gap-2"><input type="checkbox" name="spoiler" /> Contains spoilers</label>
          {error && <p role="alert">{error}</p>}
          <div className="flex justify-end gap-4">
            <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
            <button type="submit" className="bg-[#D8FF3E] px-5 py-2 text-[#171717]">Publish</button>
          </div>
        </form>
      </dialog>
    </Context.Provider>
  );
}

function usePublishing() {
  const value = useContext(Context);
  if (!value) throw new Error("PublishingProvider is missing");
  return value;
}

export function CreateButton() {
  const { open } = usePublishing();
  const { loggedIn } = usePrototypeState();
  return loggedIn ? <button type="button" onClick={() => open()} className="whitespace-nowrap text-[#D8FF3E]">+ Create</button> : null;
}

export function PublishedContributions({ subject }: { subject: string }) {
  const { items, open } = usePublishing();
  const { loggedIn, titles: actions } = usePrototypeState();
  const [revealed, setRevealed] = useState<number[]>([]);
  if (!loggedIn) return null;
  const mine = items.filter((item) => item.subject === subject);

  return (
    <section aria-label="Your contributions" className="mx-auto w-full max-w-3xl px-5 py-8">
      <button type="button" onClick={() => open(subject)} className="border border-white/20 px-4 py-2">Share something</button>
      {mine.map((item) => (
        <article key={item.id} className="mt-6 border-t border-white/15 pt-4 [overflow-wrap:anywhere]">
          <p className="font-mono text-xs uppercase text-[#D8FF3E]">{item.kind} · You · just now</p>
          {item.spoiler && !actions.watched.has(subject) && !revealed.includes(item.id) ? (
            <button type="button" onClick={() => setRevealed([...revealed, item.id])} className="mt-2 underline">Reveal spoiler</button>
          ) : (
            <>
              {item.headline && <h3 className="mt-2 text-xl font-semibold">{item.headline}</h3>}
              <p className="mt-2 whitespace-pre-wrap">{item.body}</p>
            </>
          )}
        </article>
      ))}
    </section>
  );
}
