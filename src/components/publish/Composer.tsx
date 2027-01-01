"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from "react";
import { missing, type Draft, type Kind } from "@/components/publish/draft";
import { SubjectMark } from "@/components/publish/SubjectMark";
import {
  SubjectPicker,
  type PickerMode,
} from "@/components/publish/SubjectPicker";
import {
  getSubject,
  type PublishContext,
  type SubjectRef,
} from "@/lib/data/subjects";

const quiet =
  "min-h-11 text-sm text-offscript-muted hover:text-offscript-text disabled:opacity-40";

function Attachment({
  file,
  label,
  onRemove,
}: {
  file: File;
  label: string;
  onRemove: () => void;
}) {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (image.current) image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <span className="relative block size-20 shrink-0">
      {/* eslint-disable-next-line @next/next/no-img-element -- local object URL */}
      <img ref={image} alt={file.name} className="size-full object-cover" />
      <button
        type="button"
        onClick={onRemove}
        aria-label={label}
        className="absolute right-0 top-0 grid size-8 place-items-center bg-black/75 text-lg text-white"
      >
        ×
      </button>
    </span>
  );
}

export function Composer({
  opened,
  dialog,
  draft,
  change,
  offer,
  onOffer,
  recent,
  onPick,
  picking,
  setPicking,
  busy,
  error,
  saved,
  onClose,
  onDiscard,
  onPublish,
}: {
  /** Counts openings; the sheet is shown once the new state has rendered. */
  opened: number;
  dialog: RefObject<HTMLDialogElement | null>;
  draft: Draft;
  change: (next: Partial<Draft>) => void;
  /** The subject of the page the composer was opened on, when the draft is about something else. */
  offer: PublishContext;
  onOffer: () => void;
  recent: SubjectRef[];
  onPick: (mode: PickerMode, ref: SubjectRef) => void;
  picking: PickerMode | null;
  setPicking: (mode: PickerMode | null) => void;
  busy: boolean;
  error: string;
  saved: "saving" | "saved" | "failed";
  onClose: () => void;
  onDiscard: () => void;
  onPublish: () => void;
}) {
  const body = useRef<HTMLTextAreaElement>(null);
  const [confirming, setConfirming] = useState(false);
  const primary = getSubject(draft.primary);
  const offered = getSubject(offer.primary);
  const conversation = draft.kind === "conversation";
  const needs = missing(draft);
  const ready = needs.length === 0;
  const [attempted, setAttempted] = useState(false);
  const started = Boolean(
    draft.title || draft.body || draft.files.length || draft.primary,
  );

  useLayoutEffect(() => {
    if (!opened) return;
    if (!dialog.current?.open) dialog.current?.showModal();
    body.current?.focus();
  }, [opened, dialog]);

  // Grow with the writing, so the sheet scrolls rather than a box inside it.
  useLayoutEffect(() => {
    const element = body.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [
    draft.body,
    draft.kind,
    draft.files.length,
    error,
    picking,
    opened,
    attempted,
  ]);

  // Keep the full-screen mobile composer above the on-screen keyboard.
  useEffect(() => {
    const viewport = window.visualViewport;
    const element = dialog.current;
    if (!viewport || !element) return;
    const fit = () => {
      element.style.setProperty("--vvh", `${viewport.height}px`);
      element.style.setProperty("--vvt", `${viewport.offsetTop}px`);
    };
    fit();
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      viewport.removeEventListener("scroll", fit);
    };
  }, [dialog]);

  const close = () => {
    setAttempted(false);
    setConfirming(false);
    onClose();
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setAttempted(!ready);
    if (ready) onPublish();
  };

  const remove =
    "grid size-8 place-items-center text-offscript-muted hover:text-offscript-text";

  return (
    <dialog
      ref={dialog}
      aria-label="Write"
      onCancel={(event) => {
        event.preventDefault();
        if (picking) setPicking(null);
        else if (!busy) close();
      }}
      onClick={(event) => {
        if (event.target === dialog.current && !busy) close();
      }}
      className="m-0 h-[var(--vvh,100dvh)] max-h-none w-full max-w-none translate-y-[var(--vvt,0px)] overflow-hidden border-0 bg-offscript-background p-0 text-offscript-text backdrop:bg-black/75 open:flex open:flex-col md:m-auto md:h-[min(720px,88dvh)] md:w-[720px] md:translate-y-0 md:border md:border-[var(--color-border)]"
    >
      {picking ? (
        <SubjectPicker
          mode={picking}
          kind={draft.kind}
          primary={draft.primary}
          taken={[draft.primary, ...(picking === "focus" ? draft.focus : [])]}
          recent={recent}
          onPick={(ref) => onPick(picking, ref)}
          onBack={() => setPicking(null)}
        />
      ) : (
        <form
          onSubmit={submit}
          className="flex min-h-0 flex-1 flex-col pt-[env(safe-area-inset-top,0px)]"
        >
          <header className="grid grid-cols-[1fr_auto] items-center gap-x-4 px-5 py-3 md:grid-cols-[1fr_auto_1fr] md:px-10">
            <button
              type="button"
              onClick={close}
              disabled={busy}
              className={`${quiet} justify-self-start`}
            >
              Close
            </button>
            <div
              role="group"
              aria-label="Type"
              className="order-last col-span-2 flex gap-6 md:order-none md:col-span-1"
            >
              {(["thought", "conversation"] as Kind[]).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  disabled={busy}
                  aria-pressed={draft.kind === kind}
                  onClick={() => change({ kind })}
                  className="min-h-11 border-b-2 border-transparent font-display text-2xl font-black uppercase text-offscript-muted [font-stretch:62%] aria-pressed:border-offscript-lime aria-pressed:text-offscript-text"
                >
                  {kind}
                </button>
              ))}
            </div>
            <button
              type="submit"
              disabled={busy}
              className={`min-h-11 justify-self-end rounded-full px-5 text-sm font-semibold disabled:opacity-60 ${ready ? "bg-[#d8ff3e] text-[#171717]" : "text-offscript-muted ring-1 ring-[var(--color-border)]"}`}
            >
              {busy ? "Publishing…" : "Publish"}
            </button>
          </header>

          <fieldset
            disabled={busy}
            className="m-0 flex min-h-0 min-w-0 flex-1 flex-col border-0 p-0"
          >
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-5 md:px-10">
              <div className="flex flex-wrap items-center gap-x-4 border-t border-[var(--color-border)] py-2 text-sm">
                {primary ? (
                  <span className="flex items-center gap-2">
                    <SubjectMark subject={primary} />
                    <span className="min-w-0">
                      <span className="block font-mono text-[11px] text-offscript-muted">
                        About
                      </span>
                      <button
                        type="button"
                        onClick={() => setPicking("primary")}
                        className="min-h-8 text-left text-lg font-semibold underline decoration-offscript-lime decoration-2 underline-offset-4"
                        aria-label={`Subject: ${primary.name}. Change`}
                      >
                        {primary.name}
                        {draft.at &&
                          ` · S${draft.at.season}${draft.at.episode ? ` E${draft.at.episode}` : ""}`}
                      </button>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        change({
                          primary: undefined,
                          at: undefined,
                          chosen: true,
                        })
                      }
                      aria-label={`Remove ${primary.name}`}
                      className={remove}
                    >
                      ×
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPicking("primary")}
                    className="min-h-11 border border-dashed border-offscript-lime px-4 font-semibold"
                  >
                    {conversation
                      ? "+ Add a subject (optional)"
                      : "+ What’s it about?"}
                  </button>
                )}
                {draft.focus.length > 0 && (
                  <span className="basis-full font-mono text-[11px] text-offscript-muted">
                    Also about
                  </span>
                )}
                {draft.focus.map((ref) => (
                  <span
                    key={ref}
                    className="flex items-center border border-[var(--color-border)] pl-2 text-offscript-muted"
                  >
                    {getSubject(ref)?.name}
                    <button
                      type="button"
                      onClick={() =>
                        change({
                          focus: draft.focus.filter((item) => item !== ref),
                        })
                      }
                      aria-label={`Remove ${getSubject(ref)?.name}`}
                      className={remove}
                    >
                      ×
                    </button>
                  </span>
                ))}
                {primary && (
                  <button
                    type="button"
                    onClick={() => setPicking("focus")}
                    className={quiet}
                  >
                    + Also about
                  </button>
                )}
              </div>
              {offered && offer.primary !== draft.primary && (
                <button
                  type="button"
                  onClick={onOffer}
                  className={`${quiet} self-start text-left`}
                >
                  Your draft was waiting.{" "}
                  <span className="text-offscript-text underline">
                    Make it about {offered.name}
                  </span>
                </button>
              )}

              {conversation && (
                <textarea
                  value={draft.title}
                  rows={1}
                  onChange={(event) =>
                    change({ title: event.target.value.replace(/\n/g, " ") })
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      body.current?.focus();
                    }
                  }}
                  aria-label="Title"
                  placeholder="Give it a title"
                  className="mt-4 shrink-0 resize-none border-0 bg-transparent p-0 font-display text-[34px] font-extrabold leading-[1.05] focus-visible:!outline-none [field-sizing:content] [font-stretch:75%] placeholder:text-offscript-muted/60 md:text-[42px] overflow-hidden"
                />
              )}
              <textarea
                ref={body}
                value={draft.body}
                rows={draft.files.length ? 1 : 4}
                onChange={(event) => change({ body: event.target.value })}
                aria-label={conversation ? "Opening message" : "Your thought"}
                placeholder={
                  conversation
                    ? "Set the scene, or ask your question."
                    : "What stayed with you?"
                }
                className={`mt-4 shrink-0 ${draft.files.length ? "" : "min-h-32 grow"} resize-none overflow-hidden border-0 bg-transparent p-0 leading-relaxed focus-visible:!outline-none placeholder:text-offscript-muted/70 ${conversation ? "text-lg" : "text-[22px] md:text-2xl"}`}
              />
              {draft.spoiler && (
                <p className="m-0 shrink-0 pb-3 font-mono text-[11px] text-offscript-lime">
                  {draft.files.length
                    ? "Your text and images will be covered."
                    : "Your text will be covered."}
                </p>
              )}
              {draft.files.length > 0 && (
                <div className="mt-auto flex shrink-0 gap-2 overflow-x-auto py-3">
                  {draft.files.map((file, index) => (
                    <Attachment
                      key={`${file.name}-${index}`}
                      file={file}
                      label={`Remove image ${index + 1}`}
                      onRemove={() =>
                        change({
                          files: draft.files.filter(
                            (_, item) => item !== index,
                          ),
                        })
                      }
                    />
                  ))}
                </div>
              )}
            </div>

            {attempted && !ready && (
              <p role="alert" className="m-0 px-5 py-2 text-sm md:px-10">
                To publish: {needs.join(", ")}.
              </p>
            )}
            {error && (
              <p role="alert" className="m-0 px-5 py-2 text-sm md:px-10">
                {error}
              </p>
            )}

            <footer className="flex flex-wrap items-center gap-x-5 border-t border-[var(--color-border)] px-5 pb-[env(safe-area-inset-bottom,0px)] md:px-10">
              {confirming ? (
                <>
                  <span className="mr-auto text-sm">Discard this draft?</span>
                  <button
                    type="button"
                    autoFocus
                    onClick={() => setConfirming(false)}
                    className={quiet}
                  >
                    Keep it
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirming(false);
                      onDiscard();
                    }}
                    className="min-h-11 text-sm font-semibold underline"
                  >
                    Discard
                  </button>
                </>
              ) : (
                <>
                  <label
                    className={`flex cursor-pointer items-center focus-within:outline focus-within:outline-2 focus-within:outline-offscript-lime ${quiet} ${draft.files.length >= 4 ? "opacity-40" : ""}`}
                  >
                    + Image
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={draft.files.length >= 4}
                      className="sr-only"
                      onChange={(event) => {
                        const added = Array.from(
                          event.target.files ?? [],
                        ).filter((file) => file.type.startsWith("image/"));
                        change({
                          files: [...draft.files, ...added].slice(0, 4),
                        });
                        event.target.value = "";
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    aria-pressed={draft.spoiler}
                    onClick={() => change({ spoiler: !draft.spoiler })}
                    className={`${quiet} aria-pressed:text-offscript-lime`}
                  >
                    {draft.spoiler ? "✓ Spoilers" : "Spoilers"}
                  </button>
                  {started && (
                    <>
                      <span
                        aria-live="polite"
                        className="ml-auto font-mono text-[11px] text-offscript-muted"
                      >
                        {saved === "saved"
                          ? "Draft saved"
                          : saved === "saving"
                            ? "Saving…"
                            : "Not saved on this device"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setConfirming(true)}
                        className={quiet}
                      >
                        Discard
                      </button>
                    </>
                  )}
                </>
              )}
            </footer>
          </fieldset>
        </form>
      )}
    </dialog>
  );
}
