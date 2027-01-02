"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { Composer } from "@/components/publish/Composer";
import {
  clearDraft,
  emptyDraft,
  isWorthKeeping,
  loadDraft,
  missing,
  saveFiles,
  saveText,
  type Draft,
  type Kind,
} from "@/components/publish/draft";
import type { PickerMode } from "@/components/publish/SubjectPicker";
import {
  contextFromLocation,
  type PublishContext,
  type SubjectRef,
} from "@/lib/data/subjects";

export type Post = {
  key: string;
  kind: Kind;
  primary?: SubjectRef;
  focus?: SubjectRef[];
  headline: string;
  body: string;
  spoiler: boolean;
  username: string;
  images?: string[];
  at?: PublishContext["at"];
  /** Set on the member’s own posts. */
  created?: number;
  seeds?: readonly (readonly [string, string, ...unknown[]])[];
  /** Sample replies with threading; takes the place of `seeds`. */
  sampleThread?: readonly SampleReply[];
};
/** `parent` and `replyTo` are indexes into the same list. */
export type SampleReply = {
  username: string;
  body: string;
  minutes: number;
  reactions: number;
  spoiler?: boolean;
  parent?: number;
  replyTo?: number;
};
type Contribution = Post & { id: number };

export type Reply = {
  id: number;
  post: string;
  parent: number | null;
  /** The reply being answered; differs from `parent` inside a thread. */
  replyTo?: number;
  body: string;
  spoiler: boolean;
  liked: boolean;
  created: number;
};

type OpenOptions = PublishContext & { kind?: Kind };

const Context = createContext<{
  items: Contribution[];
  seen: Record<string, Post>;
  register: (post: Post) => void;
  replies: Reply[];
  addReply: (reply: Omit<Reply, "id" | "liked" | "created">) => void;
  toggleLike: (id: number) => void;
  open: (options?: OpenOptions) => void;
} | null>(null);

export function PublishingProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<Contribution[]>([]);
  const [replies, setReplies] = useState<Reply[]>([]);
  const addReply = (reply: Omit<Reply, "id" | "liked" | "created">) => {
    const created = Date.now();
    setReplies((current) => [
      ...current,
      { ...reply, id: current.length + 1, liked: false, created },
    ]);
  };
  const toggleLike = (id: number) =>
    setReplies((current) =>
      current.map((reply) =>
        reply.id === id ? { ...reply, liked: !reply.liked } : reply,
      ),
    );
  const [seen, setSeen] = useState<Record<string, Post>>({});
  const register = (post: Post) =>
    setSeen((current) => ({ ...current, [post.key]: post }));

  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const latest = useRef(draft);
  const [offer, setOffer] = useState<PublishContext>({});
  const [recent, setRecent] = useState<SubjectRef[]>([]);
  const [picking, setPicking] = useState<PickerMode | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<"saving" | "saved" | "failed">("saved");
  // Only the newest write may report the draft as saved.
  const writes = useRef(0);
  const router = useRouter();
  const [session, setSession] = useState(0);
  const sending = useRef(false);
  const loading = useRef<Promise<void>>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const restore = () =>
    (loading.current ??= loadDraft()
      .then((stored) => {
        if (stored) setDraft((latest.current = stored));
      })
      .catch(() => setSaved("failed")));

  useEffect(() => {
    void restore();
    try {
      const stored: unknown = JSON.parse(
        localStorage.getItem("offscript.recent-subjects") ?? "[]",
      );
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once after hydration
      if (Array.isArray(stored)) setRecent(stored);
    } catch {}
  }, []);

  const change = (next: Partial<Draft>) => {
    const value = { ...latest.current, ...next };
    latest.current = value;
    setDraft(value);
    setError("");
    const write = ++writes.current;
    setSaved("saving");
    Promise.all([saveText(value), next.files ? saveFiles(value.files) : null])
      .then(() => write === writes.current && setSaved("saved"))
      .catch(() => write === writes.current && setSaved("failed"));
  };

  const reset = () => {
    latest.current = emptyDraft;
    setDraft(emptyDraft);
    setOffer({});
    writes.current++;
    setSaved("saved");
    clearDraft().catch(() => setSaved("failed"));
  };

  const open = async ({ kind, primary, at }: OpenOptions = {}) => {
    const context = primary
      ? { primary, at }
      : contextFromLocation(window.location);
    await restore();
    const keeping = isWorthKeeping(latest.current);
    if (!keeping)
      change({ ...emptyDraft, kind: kind ?? "thought", ...context, files: [] });
    else {
      if (kind) change({ kind });
      // Same subject, different episode: follow the page the member is on.
      if (context.primary && context.primary === latest.current.primary)
        change({ at: context.at });
    }
    setOffer(keeping ? context : {});
    setPicking(null);
    setError("");
    setSession((current) => current + 1);
  };

  const close = () => {
    dialog.current?.close();
    if (!isWorthKeeping(latest.current)) reset();
  };

  const pick = (mode: PickerMode, ref: SubjectRef) => {
    const { primary, focus } = latest.current;
    if (mode === "focus") change({ focus: [...focus, ref], chosen: true });
    else
      change({
        primary: ref,
        at: ref === primary ? latest.current.at : undefined,
        focus: focus.filter((item) => item !== ref),
        chosen: true,
      });
    const next = [ref, ...recent.filter((item) => item !== ref)].slice(0, 5);
    setRecent(next);
    try {
      localStorage.setItem("offscript.recent-subjects", JSON.stringify(next));
    } catch {}
    setPicking(null);
  };

  const publish = async () => {
    if (sending.current || missing(latest.current).length) return;
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      // Stands in for the request a backend would handle.
      await new Promise((resolve) => setTimeout(resolve, 600));
      if (!navigator.onLine) throw new Error("offline");
      const { kind, title, body, primary, focus, at, spoiler, files } =
        latest.current;
      const id = items.length + 1;
      const key = `mine-${id}`;
      const created = Date.now();
      setItems((current) => [
        {
          id,
          key,
          created,
          username: "you",
          kind,
          primary,
          focus,
          at,
          spoiler,
          headline: kind === "conversation" ? title.trim() : "",
          body: body.trim(),
          images: files.map((file) => URL.createObjectURL(file)),
        },
        ...current,
      ]);
      reset();
      dialog.current?.close();
      router.push(`/conversations/${key}`);
    } catch {
      setError(
        "That didn’t publish. Check your connection and try again; your writing is still here.",
      );
    } finally {
      sending.current = false;
      setBusy(false);
    }
  };

  return (
    <Context.Provider
      value={{ seen, register, items, replies, addReply, toggleLike, open }}
    >
      {children}
      <Composer
        opened={session}
        dialog={dialog}
        draft={draft}
        change={change}
        offer={offer}
        onOffer={() =>
          change({
            primary: offer.primary,
            at: offer.at,
            focus: draft.focus.filter((item) => item !== offer.primary),
            chosen: true,
          })
        }
        recent={recent}
        onPick={pick}
        picking={picking}
        setPicking={setPicking}
        busy={busy}
        error={error}
        saved={saved}
        onClose={close}
        onDiscard={() => {
          reset();
          dialog.current?.close();
        }}
        onPublish={publish}
      />
    </Context.Provider>
  );
}

export function usePublishing() {
  const value = useContext(Context);
  if (!value) throw new Error("PublishingProvider is missing");
  return value;
}

export function ShareAbout({
  primary,
  name,
}: {
  primary: SubjectRef;
  name: string;
}) {
  const { open } = usePublishing();
  const { requireAuth } = usePrototypeState();
  return (
    <button
      type="button"
      className="my-3 min-h-11 justify-self-start border-b-2 border-offscript-lime font-semibold"
      onClick={() => requireAuth("share on Offscript", () => open({ primary }))}
    >
      Write about {name}
    </button>
  );
}
