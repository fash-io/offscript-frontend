"use client";

import { AccentButton } from "@/components/shared/AccentButton";
import { DisplayText } from "@/components/shared/DisplayText";

type AuthDialogProps = {
  mode: "in" | "join";
  onClose: () => void;
  onSuccess: () => void;
};

export function AuthDialog({ mode, onClose, onSuccess }: AuthDialogProps) {
  const title = mode === "in" ? "Sign in" : "Join OFFSCRIPT";
  return (
    <div className="fixed inset-0 z-[85] bg-[rgba(10,10,10,0.55)]" role="presentation" onMouseDown={onClose}>
      <dialog open className="fixed left-1/2 top-1/2 m-0 max-h-[90vh] w-[min(520px,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-md border-0 bg-offscript-surface p-0 text-offscript-text backdrop:bg-transparent" onMouseDown={(event) => event.stopPropagation()}>
        <form className="grid gap-3.5 p-8" onSubmit={(event) => { event.preventDefault(); onSuccess(); }}>
          <DisplayText as="h3" className="text-[clamp(40px,6vw,64px)]">{title}</DisplayText>
          <label className="mono" htmlFor="email">Email</label>
          <input className="rounded-[3px] border border-[#4a4a4a] bg-[#171717] p-3 text-inherit" id="email" type="email" required placeholder="you@example.com" />
          <AccentButton type="submit">{mode === "in" ? "Sign in" : "Create account"}</AccentButton>
          <span className="mono">Prototype only. Nothing is sent.</span>
        </form>
      </dialog>
    </div>
  );
}
