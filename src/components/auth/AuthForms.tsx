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

type FieldErrors = Partial<
  Record<"name" | "email" | "password" | "form", string>
>;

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

    if (mode === "signup" && name.trim().length < 2) {
      nextErrors.name = "Tell us what to call you.";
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
    if (mode === "login" && password === "wrongpass") {
      setErrors({ form: "That email and password don’t match. Try again." });
      return;
    }

    setSubmitting(true);
    setGoogleNotice("");
    window.setTimeout(() => {
      setSubmitting(false);
      onSuccess();
    }, 450);
  };

  const fieldClass =
    "w-full rounded-[2px] border border-[#333] bg-offscript-surface p-3 text-[15px] text-offscript-text outline-none placeholder:text-[#777] focus:border-offscript-lime";

  return (
    <form className="grid gap-4" onSubmit={submit} noValidate>
      <button
        className="flex h-12 w-full items-center justify-center gap-2 rounded-[3px] border border-[#333] bg-offscript-surface text-sm font-medium text-offscript-text transition-colors hover:border-offscript-muted"
        type="button"
        onClick={() =>
          setGoogleNotice("Google sign-in is unavailable in this prototype.")
        }
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
          <path
            fill="#EA4335"
            d="M12 10.2v3.9h5.5c-.2 1.4-1.7 4.1-5.5 4.1a6.2 6.2 0 010-12.4c2 0 3.3.9 4 1.6l2.7-2.6A9.9 9.9 0 0012 2a10 10 0 100 20c5.8 0 9.6-4 9.6-9.8 0-.7-.1-1.2-.2-1.7z"
          />
        </svg>
        Continue with Google
      </button>
      {googleNotice && (
        <p className="mono mt-[-8px] text-[#d7b9a1]" role="status">
          {googleNotice}
        </p>
      )}

      <div className="my-0.5 flex items-center gap-3 font-mono text-[11px] font-medium text-offscript-muted before:h-px before:flex-1 before:bg-[#333] before:content-[''] after:h-px after:flex-1 after:bg-[#333] after:content-['']">
        <span>OR</span>
      </div>

      {mode === "signup" && (
        <div>
          <label
            className="mb-1.5 block text-[13px] font-medium"
            htmlFor={`${scope}-name`}
          >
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
            <p
              id={`${scope}-name-error`}
              className="mt-1.5 text-xs text-[#f0a0a0]"
              role="alert"
            >
              {errors.name}
            </p>
          )}
        </div>
      )}

      <div>
        <label
          className="mb-1.5 block text-[13px] font-medium"
          htmlFor={`${scope}-email`}
        >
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
          <p
            id={`${scope}-email-error`}
            className="mt-1.5 text-xs text-[#f0a0a0]"
            role="alert"
          >
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label
          className="mb-1.5 block text-[13px] font-medium"
          htmlFor={`${scope}-password`}
        >
          Password
        </label>
        <div className="relative">
          <input
            id={`${scope}-password`}
            className={`${fieldClass} pr-12`}
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={
              mode === "signup" ? "At least 8 characters" : "Your password"
            }
            autoComplete={
              mode === "signup" ? "new-password" : "current-password"
            }
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? `${scope}-password-error` : undefined
            }
          />
          <button
            className="absolute right-2 top-1/2 -translate-y-1/2 text-offscript-muted"
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </div>
        {errors.password && (
          <p
            id={`${scope}-password-error`}
            className="mt-1.5 text-xs text-[#f0a0a0]"
            role="alert"
          >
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

      {errors.form && (
        <p className="text-[13px] text-[#ff8a6b]" role="alert">
          {errors.form}
        </p>
      )}

      <AccentButton
        className="mt-1 h-12 text-sm flex items-center justify-center w-full disabled:cursor-wait disabled:opacity-70"
        type="submit"
        size="large"
        disabled={submitting}
        square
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
        <p
          className={`text-center text-sm text-offscript-muted ${compact ? "mt-1" : "mt-2"}`}
        >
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
        <label
          className="mono mb-2 block text-offscript-text"
          htmlFor={`${scope}-reset-email`}
        >
          Email address
        </label>
        <input
          id={`${scope}-reset-email`}
          className="w-full rounded-[2px] border border-[#333] bg-offscript-surface p-3 text-[15px] text-offscript-text placeholder:text-[#777] focus:border-offscript-lime"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${scope}-reset-error` : undefined}
        />
        {error && (
          <p
            id={`${scope}-reset-error`}
            className="mt-1.5 text-xs text-[#f0a0a0]"
            role="alert"
          >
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
