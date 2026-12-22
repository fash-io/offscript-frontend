"use client";

import { useState, type FormEvent } from "react";
import { AccentButton } from "@/components/shared/AccentButton";

export type AuthMode = "login" | "signup";

type AuthCredentialsProps = {
  mode: AuthMode;
  scope: string;
  compact?: boolean;
  onSuccess: () => void;
  onForgotPassword?: () => void;
  onModeChange?: (mode: AuthMode) => void;
};

type FieldErrors = Partial<Record<"name" | "email" | "password" | "form", string>>;

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function AuthCredentialsForm({
  mode,
  scope,
  compact = false,
  onSuccess,
  onForgotPassword,
  onModeChange,
}: AuthCredentialsProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [googleNotice, setGoogleNotice] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FieldErrors = {};

    if (mode === "signup" && !name.trim()) {
      nextErrors.name = "Enter a display name.";
    }
    if (!email.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (!isValidEmail(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!password) {
      nextErrors.password = "Enter your password.";
    } else if (mode === "signup" && password.length < 8) {
      nextErrors.password = "Use at least 8 characters.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    setGoogleNotice("");
    window.setTimeout(() => {
      setSubmitting(false);
      onSuccess();
    }, 450);
  };

  const fieldClass =
    "h-12 w-full rounded-[3px] border border-[#4a4a4a] bg-[#171717] px-3.5 text-[15px] text-offscript-text placeholder:text-[#777] focus:border-offscript-lime";

  return (
    <form className="grid gap-4" onSubmit={submit} noValidate>
      <button
        className="flex h-12 w-full items-center justify-center gap-2 rounded-[3px] border border-[#4a4a4a] bg-transparent text-sm font-medium text-offscript-text transition-colors hover:border-offscript-muted"
        type="button"
        onClick={() =>
          setGoogleNotice(
            "Google sign-in is unavailable in this prototype.",
          )
        }
      >
        <span aria-hidden="true" className="text-base font-bold text-[#ea4335]">
          G
        </span>
        {mode === "login" ? "Continue with Google" : "Sign up with Google"}
      </button>
      {googleNotice && (
        <p className="mono mt-[-8px] text-[#d7b9a1]" role="status">
          {googleNotice}
        </p>
      )}

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <span className="h-px bg-[#3a3a3a]" />
        <span className="mono text-[10px] tracking-[.18em]">OR</span>
        <span className="h-px bg-[#3a3a3a]" />
      </div>

      {mode === "signup" && (
        <div>
          <label className="mono mb-2 block text-offscript-text" htmlFor={`${scope}-name`}>
            Display name
          </label>
          <input
            id={`${scope}-name`}
            className={fieldClass}
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="What should we call you?"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${scope}-name-error` : undefined}
          />
          {errors.name && (
            <p id={`${scope}-name-error`} className="mt-1.5 text-xs text-[#f0a0a0]" role="alert">
              {errors.name}
            </p>
          )}
        </div>
      )}

      <div>
        <label className="mono mb-2 block text-offscript-text" htmlFor={`${scope}-email`}>
          Email address
        </label>
        <input
          id={`${scope}-email`}
          className={fieldClass}
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? `${scope}-email-error` : undefined}
        />
        {errors.email && (
          <p id={`${scope}-email-error`} className="mt-1.5 text-xs text-[#f0a0a0]" role="alert">
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label className="mono mb-2 block text-offscript-text" htmlFor={`${scope}-password`}>
          Password
        </label>
        <div className="relative">
          <input
            id={`${scope}-password`}
            className={`${fieldClass} pr-12`}
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? `${scope}-password-error` : undefined}
          />
          <button
            className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] uppercase tracking-[.08em] text-offscript-muted"
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        {errors.password && (
          <p id={`${scope}-password-error`} className="mt-1.5 text-xs text-[#f0a0a0]" role="alert">
            {errors.password}
          </p>
        )}
      </div>

      {mode === "login" && onForgotPassword && (
        <div className="-mt-1 text-right">
          <button
            className="text-xs text-offscript-muted underline decoration-[#555] underline-offset-4 hover:text-offscript-text"
            type="button"
            onClick={onForgotPassword}
          >
            Forgot password?
          </button>
        </div>
      )}

      <AccentButton
        className="mt-1 h-12 w-full rounded-[3px] disabled:cursor-wait disabled:opacity-70"
        type="submit"
        size="large"
        disabled={submitting}
      >
        {submitting
          ? mode === "login"
            ? "Logging in..."
            : "Creating account..."
          : mode === "login"
            ? "Log In"
            : "Create Account"}
      </AccentButton>

      {onModeChange && (
        <p className={`text-center text-sm text-offscript-muted ${compact ? "mt-1" : "mt-2"}`}>
          {mode === "login" ? "New here?" : "Already a member?"}{" "}
          <button
            className="font-medium text-offscript-text underline decoration-[#777] underline-offset-4"
            type="button"
            onClick={() => onModeChange(mode === "login" ? "signup" : "login")}
          >
            {mode === "login" ? "Create an account" : "Log in"}
          </button>
        </p>
      )}
    </form>
  );
}

export function ForgotPasswordForm({
  scope,
  onSubmitted,
}: {
  scope: string;
  onSubmitted: (email: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) {
      setError("Enter your email address.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }

    setError("");
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      onSubmitted(email.trim());
    }, 450);
  };

  return (
    <form className="grid gap-4" onSubmit={submit} noValidate>
      <div>
        <label className="mono mb-2 block text-offscript-text" htmlFor={`${scope}-reset-email`}>
          Email address
        </label>
        <input
          id={`${scope}-reset-email`}
          className="h-12 w-full rounded-[3px] border border-[#4a4a4a] bg-[#171717] px-3.5 text-[15px] text-offscript-text placeholder:text-[#777] focus:border-offscript-lime"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${scope}-reset-error` : undefined}
        />
        {error && (
          <p id={`${scope}-reset-error`} className="mt-1.5 text-xs text-[#f0a0a0]" role="alert">
            {error}
          </p>
        )}
      </div>
      <AccentButton
        className="mt-1 h-12 w-full rounded-[3px] disabled:cursor-wait disabled:opacity-70"
        type="submit"
        size="large"
        disabled={submitting}
      >
        {submitting ? "Sending..." : "Send Reset Link"}
      </AccentButton>
    </form>
  );
}
