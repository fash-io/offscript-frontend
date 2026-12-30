"use client";

import { createContext, useContext, useRef, useState, type FormEvent, type PropsWithChildren } from "react";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { titles } from "@/lib/data/titles";
import { series } from "@/lib/data/series";
import { slugify } from "@/lib/utils/slug";

type Kind = "thought" | "conversation";
export type Post = { key: string; kind: Kind; subject: string; headline: string; body: string; spoiler: boolean; username: string; topic?: string; images?: string[]; at?: { season: number; episode?: number }; seeds?: readonly (readonly [string, string, ...unknown[]])[] };
type Contribution = Post & { id: number };

export type Reply = { id: number; post: string; parent: number | null; body: string; spoiler: boolean; liked: boolean };

const Context = createContext<{ items: Contribution[]; seen: Record<string, Post>; register: (post: Post) => void; replies: Reply[]; addReply: (reply: Omit<Reply, "id" | "liked">) => void; toggleLike: (id: number) => void; open: (subject?: string, kind?: Kind, at?: Post["at"], topic?: string) => void } | null>(null);
const field = "w-full border border-white/20 bg-transparent p-3 text-offscript-text";

export function PublishingProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<Contribution[]>([]);
  const [replies, setReplies] = useState<Reply[]>([]);
  const addReply = (reply: Omit<Reply, "id" | "liked">) =>
    setReplies((current) => [...current, { ...reply, id: current.length + 1, liked: false }]);
  const toggleLike = (id: number) =>
    setReplies((current) => current.map((reply) => (reply.id === id ? { ...reply, liked: !reply.liked } : reply)));
  const [published, setPublished] = useState(false);
  const [seen, setSeen] = useState<Record<string, Post>>({});
  const register = (post: Post) => setSeen((current) => ({ ...current, [post.key]: post }));
  const [kind, setKind] = useState<Kind>("thought");
  const [files, setFiles] = useState("");
  const [subject, setSubject] = useState("");
  const [at, setAt] = useState<Post["at"]>();
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);

  const open = (next = "", nextKind: Kind = "thought", nextAt?: Post["at"], topic = "") => {
    setAt(nextAt);
    setPublished(false);
    form.current?.reset();
    setFiles("");
    const topicInput = form.current?.elements.namedItem("topic") as HTMLInputElement | null;
    if (topicInput) topicInput.value = topic;
    setSubject(next);
    setKind(nextKind);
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
    const images = data.getAll("images").filter((file): file is File => file instanceof File && file.size > 0);
    if (images.some((file) => !file.type.startsWith("image/"))) return setError("Only image files can be attached.");
    if (images.length > 4) return setError("Attach up to 4 images.");
    const topic = String(data.get("topic") ?? "").trim();
    const urls = images.map((file) => URL.createObjectURL(file));
    setItems((current) => [
      { id: current.length + 1, key: `mine-${current.length + 1}`, username: "you", kind, subject, at, topic, images: urls, headline: kind === "conversation" ? headline : "", body, spoiler: data.has("spoiler") },
      ...current,
    ]);
    setPublished(true);
    setFiles("");
    form.current?.reset();
    dialog.current?.close();
  };

  return (
    <Context.Provider value={{ seen, register, items, replies, addReply, toggleLike, open }}>
      {children}
      {published && (
        <p role="status" className="fixed inset-x-4 bottom-24 z-[90] mx-auto flex max-w-sm justify-between gap-3 border border-[#D8FF3E] bg-[#242424] p-3 text-offscript-text">
          Published.
          <button type="button" className="underline" onClick={() => setPublished(false)}>Dismiss</button>
        </p>
      )}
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
          <select aria-label="Subject" value={subject} onChange={(event) => { setSubject(event.target.value); setAt(undefined); }} className={`${field} bg-[#242424]`}>
            <option value="">No subject</option>
            {titles.map((title) => (
              <option key={title.name} value={slugify(title.name)}>{title.name}</option>
            ))}
            {series.map(({ slug }) => (
              <option key={slug} value={slug}>{slug.split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join(" ")} (series)</option>
            ))}
          </select>
          <input name="topic" aria-label="Person or topic" placeholder="Person or topic (optional)" className={field} />
          <label className="grid gap-1 text-sm">
            Images (optional, up to 4)
            <input type="file" name="images" accept="image/*" multiple className="min-w-0 max-w-full" onChange={(event) => setFiles(Array.from(event.target.files ?? [], (file) => file.name).join(", "))} />
          </label>
          {files && <p className="text-sm [overflow-wrap:anywhere]">Attached: {files}</p>}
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

export function usePublishing() {
  const value = useContext(Context);
  if (!value) throw new Error("PublishingProvider is missing");
  return value;
}

export function CreateButton() {
  const { open } = usePublishing();
  const { loggedIn } = usePrototypeState();
  return loggedIn ? <button type="button" onClick={() => open()} className="whitespace-nowrap text-[#D8FF3E]">+ Create</button> : null;
}

export function ShareAbout({ name }: { name: string }) {
  const { open } = usePublishing();
  const { requireAuth } = usePrototypeState();
  return (
    <button type="button" className="my-3 min-h-11 border border-white/20 px-4" onClick={() => requireAuth("share on Offscript", () => open("", "thought", undefined, name))}>
      Share a thought about {name}
    </button>
  );
}
