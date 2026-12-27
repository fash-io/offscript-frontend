"use client";

import { useEffect, useRef, useState } from "react";
import {
  AuthCredentialsForm,
  type AuthMode,
} from "@/components/auth/AuthForms";
import { DisplayText } from "@/components/shared/DisplayText";

type AuthDialogProps = {
  mode: "in" | "join";
  reason?: string;
  onClose: () => void;
  onSuccess: () => void;
};

export function AuthDialog({
  mode,
  reason,
  onClose,
  onSuccess,
}: AuthDialogProps) {
  const [activeMode, setActiveMode] = useState<AuthMode>(
    mode === "in" ? "login" : "signup",
  );
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    dialogRef.current?.focus();
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center max-md:items-end justify-center overflow-y-auto bg-[rgba(10,10,10,.68)] backdrop-blur-[3px]"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <dialog
        open
        ref={dialogRef}
        tabIndex={-1}
        aria-modal="true"
        aria-labelledby="quick-auth-title"
        className="m-0 mx-auto max-h-[calc(100vh-32px)] overflow-y-auto rounded-md border border-[#3a3a3a] bg-offscript-surface p-0 text-offscript-text shadow-[0_24px_80px_rgba(0,0,0,.55)] backdrop:bg-transparent"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="p-5 sm:p-7">
          {/* <div className="flex items-start justify-between gap-4">
            <p
              className="font-display text-lg font-black uppercase leading-none tracking-[.02em] [font-stretch:80%]"
              aria-label="OFFSCRIPT"
            >
              OFFSCRIPT<i className="text-offscript-lime">.</i>
            </p>
            <button
              className="h-8 w-8 rounded-full border border-[#4a4a4a] font-mono text-xs text-offscript-muted hover:border-offscript-muted hover:text-offscript-text"
              type="button"
              aria-label="Close authentication"
              onClick={onClose}
            >
              ×
            </button>
          </div> */}
          <DisplayText
            id="quick-auth-title"
            as="h2"
            className="mt-5 text-[clamp(50px,16vw,79px)]"
          >
            {activeMode === "login" ? (
              <span>
                Welcome back<span className="text-offscript-lime">.</span>
              </span>
            ) : (
              <span>
                Join OFFSCRIPT<span className="text-offscript-lime">.</span>
              </span>
            )}
          </DisplayText>

          <div
            className="mt-5 grid grid-cols-2 border-b border-[#3a3a3a]"
            role="tablist"
            aria-label="Authentication mode"
          >
            {(["login", "signup"] as const).map((item) => (
              <button
                key={item}
                className={`border-b-2 px-3 pb-2.5 font-mono text-[11px] uppercase tracking-[.12em] ${
                  activeMode === item
                    ? "border-offscript-lime text-offscript-text"
                    : "border-transparent text-offscript-muted"
                }`}
                type="button"
                role="tab"
                aria-selected={activeMode === item}
                onClick={() => setActiveMode(item)}
              >
                {item === "login" ? "Log in" : "Sign up"}
              </button>
            ))}
          </div>

          {reason && (
            <p className="mono mt-4 text-offscript-lime" role="status">
              {reason}
            </p>
          )}
          <div className="mt-5">
            <AuthCredentialsForm
              mode={activeMode}
              scope="quick"
              compact
              onSuccess={onSuccess}
              onModeChange={setActiveMode}
            />
          </div>
        </div>
      </dialog>
    </div>
  );
}
