"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthCredentialsForm, ForgotPasswordForm, type AuthMode } from "@/components/auth/AuthForms";
import { AuthEditorialFrame } from "@/components/auth/AuthEditorialFrame";
import { DisplayText } from "@/components/shared/DisplayText";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { routes } from "@/lib/constants/routes";

type PageAuthState = AuthMode | "forgot";

export default function AuthPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-offscript-background" />}>
      <AuthPageContent />
    </Suspense>
  );
}

function AuthPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setLoggedIn } = usePrototypeState();
  const initialMode = searchParams.get("mode");
  const [state, setState] = useState<PageAuthState>(
    initialMode === "signup" || initialMode === "forgot"
      ? initialMode
      : "login",
  );
  const [resetEmail, setResetEmail] = useState("");

  const completePrototypeAuth = () => {
    setLoggedIn(true);
    router.push(routes.appHome);
  };

  return (
    <main className="grid min-h-screen grid-cols-1 bg-offscript-background text-offscript-text lg:grid-cols-[52%_48%]">
      <AuthEditorialFrame />
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-[clamp(32px,7vw,88px)]">
        <div className="w-full max-w-[440px]">
          <Link
            className="font-display text-xl font-black uppercase leading-none tracking-[.02em] text-inherit no-underline [font-stretch:80%]"
            href={routes.home}
            aria-label="OFFSCRIPT home"
          >
            OFFSCRIPT<i className="text-offscript-lime">.</i>
          </Link>

          {state === "forgot" ? (
            resetEmail ? (
              <div className="mt-10">
                <p className="mono mb-4 text-offscript-lime">Check your inbox</p>
                <DisplayText as="h1" className="text-[clamp(42px,7vw,64px)]">
                  Reset link sent.
                </DisplayText>
                <p className="mt-5 max-w-[38ch] leading-relaxed text-offscript-muted">
                  If an account exists for <strong className="text-offscript-text">{resetEmail}</strong>,
                  a reset link would be sent. This prototype does not send email.
                </p>
                <button
                  className="mt-8 h-12 w-full rounded-[3px] bg-offscript-lime font-semibold text-offscript-background"
                  type="button"
                  onClick={() => setState("login")}
                >
                  Back to Login
                </button>
                <button
                  className="mt-4 text-sm text-offscript-muted underline underline-offset-4"
                  type="button"
                  onClick={() => setResetEmail("")}
                >
                  Send it again
                </button>
              </div>
            ) : (
              <div className="mt-10">
                <DisplayText as="h1" className="text-[clamp(42px,7vw,64px)]">
                  Forgot your password?
                </DisplayText>
                <p className="mt-5 max-w-[38ch] leading-relaxed text-offscript-muted">
                  Enter the email you signed up with and we’ll explain the next step.
                </p>
                <div className="mt-8">
                  <ForgotPasswordForm scope="page-reset" onSubmitted={setResetEmail} />
                </div>
                <button
                  className="mt-5 text-sm text-offscript-muted underline decoration-[#777] underline-offset-4"
                  type="button"
                  onClick={() => setState("login")}
                >
                  ← Back to Login
                </button>
              </div>
            )
          ) : (
            <div className="mt-10">
              <DisplayText as="h1" className="text-[clamp(42px,7vw,64px)]">
                {state === "login" ? "Welcome back." : "Join OFFSCRIPT."}
              </DisplayText>

              <div className="mt-7 grid grid-cols-2 border-b border-[#3a3a3a]" role="tablist" aria-label="Authentication mode">
                {(["login", "signup"] as const).map((mode) => (
                  <button
                    key={mode}
                    className={`border-b-2 px-3 pb-3 font-mono text-xs uppercase tracking-[.12em] ${
                      state === mode
                        ? "border-offscript-lime text-offscript-text"
                        : "border-transparent text-offscript-muted"
                    }`}
                    type="button"
                    role="tab"
                    aria-selected={state === mode}
                    onClick={() => setState(mode)}
                  >
                    {mode === "login" ? "Log in" : "Sign up"}
                  </button>
                ))}
              </div>

              <div className="mt-7">
                <AuthCredentialsForm
                  mode={state}
                  scope="page"
                  onSuccess={completePrototypeAuth}
                  onForgotPassword={() => setState("forgot")}
                  onModeChange={setState}
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
