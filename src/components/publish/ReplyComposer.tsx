"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from "react";

/**
 * The reply box. Inline on desktop; on smaller screens it docks to the bottom,
 * one line tall until focused, and reserves its own height on the page.
 */
export function ReplyComposer({
  boxRef,
  target,
  onCancelTarget,
  onSubmit,
}: {
  boxRef: RefObject<HTMLTextAreaElement | null>;
  target: { username: string; excerpt: string } | null;
  onCancelTarget: () => void;
  onSubmit: (body: string, spoiler: boolean) => void;
}) {
  const form = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  // The compact box has no room for a stale message.
  const collapse = () => {
    setOpen(false);
    setError("");
  };

  // Page padding follows the docked height, so the last reply can clear it.
  useEffect(() => {
    const node = form.current;
    if (!node) return;
    const root = document.documentElement;
    const clear = () => {
      root.style.removeProperty("--reply-bar");
      root.style.removeProperty("scroll-padding-bottom");
      document.body.style.removeProperty("padding-bottom");
    };
    const measure = () => {
      if (getComputedStyle(node).position !== "fixed" || !node.offsetHeight)
        return clear();
      const height = `${node.offsetHeight}px`;
      root.style.setProperty("--reply-bar", height);
      root.style.scrollPaddingBottom = height;
      document.body.style.paddingBottom = height;
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      clear();
    };
  }, []);

  // Collapse on a tap elsewhere. A click, not a blur, so the tapped control
  // doesn't move before it is pressed.
  useEffect(() => {
    if (!open) return;
    const outside = () => {
      if (!form.current?.contains(document.activeElement)) collapse();
    };
    const onClick = (event: MouseEvent) => {
      if (!form.current?.contains(event.target as Node)) outside();
    };
    document.addEventListener("click", onClick);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  // Keeps the docked box above an on-screen keyboard that overlays the page.
  useEffect(() => {
    const view = window.visualViewport;
    const node = form.current;
    if (!open || !view || !node) return;
    const lift = () => {
      const covered = window.innerHeight - view.height - view.offsetTop;
      node.style.setProperty(
        "--keyboard",
        `${view.scale === 1 ? Math.max(0, covered) : 0}px`,
      );
    };
    lift();
    view.addEventListener("resize", lift);
    view.addEventListener("scroll", lift);
    return () => {
      view.removeEventListener("resize", lift);
      view.removeEventListener("scroll", lift);
      node.style.removeProperty("--keyboard");
    };
  }, [open]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = String(data.get("reply")).trim();
    if (!body) {
      setError("Write your reply first.");
      return boxRef.current?.focus();
    }
    onSubmit(body, data.has("spoiler"));
    event.currentTarget.reset();
    setError("");
    setOpen(false);
    (document.activeElement as HTMLElement | null)?.blur();
  };

  return (
    <form
      ref={form}
      onSubmit={submit}
      onFocus={() => setOpen(true)}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        (document.activeElement as HTMLElement | null)?.blur();
        collapse();
      }}
      className="mt-6 grid gap-3 max-[900px]:fixed max-[900px]:inset-x-0 max-[900px]:bottom-[var(--keyboard,0px)] max-[900px]:z-40 max-[900px]:mt-0 max-[900px]:max-h-[70dvh] max-[900px]:grid-cols-[minmax(0,1fr)_auto] max-[900px]:items-center max-[900px]:gap-x-3 max-[900px]:gap-y-2 max-[900px]:overflow-y-auto max-[900px]:border-t max-[900px]:border-[#333] max-[900px]:bg-offscript-background max-[900px]:px-page-gutter max-[900px]:pb-[calc(12px+env(safe-area-inset-bottom,0px))] max-[900px]:pt-3"
    >
      {target && (
        <div className="col-span-full flex items-center gap-3 text-sm">
          <p className="m-0 min-w-0 flex-1 truncate text-offscript-muted">
            Replying to{" "}
            <b className="text-offscript-text">@{target.username}</b>:{" "}
            {target.excerpt}
          </p>
          <button
            type="button"
            className="min-h-11 flex-none underline"
            onClick={() => {
              onCancelTarget();
              boxRef.current?.focus();
            }}
          >
            Cancel
          </button>
        </div>
      )}
      <textarea
        ref={boxRef}
        name="reply"
        rows={3}
        aria-label={target ? `Your reply to @${target.username}` : "Your reply"}
        placeholder={target ? `Reply to @${target.username}` : "Add a reply"}
        onChange={() => setError("")}
        className={`w-full border border-white/20 bg-transparent p-3 text-base placeholder:text-offscript-muted max-[900px]:resize-none max-[900px]:py-2.5 max-[900px]:leading-[22px] ${
          open
            ? "max-[900px]:col-span-full max-[900px]:h-24"
            : "max-[900px]:h-11 max-[900px]:overflow-hidden"
        }`}
      />
      <label
        className={`flex min-h-11 items-center gap-2 ${open ? "" : "max-[900px]:hidden"}`}
      >
        <input type="checkbox" name="spoiler" /> Contains spoilers
      </label>
      {error && (
        <p
          role="alert"
          className="col-span-full m-0 text-sm max-[900px]:order-1"
        >
          {error}
        </p>
      )}
      <button
        type="submit"
        className="min-h-11 justify-self-start bg-[#D8FF3E] px-5 text-[#171717] max-[900px]:justify-self-end"
      >
        <span className="max-[900px]:hidden">Post reply</span>
        <span className="min-[901px]:hidden">Post</span>
      </button>
    </form>
  );
}
