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
    router.push(state === "signup" ? "/onboarding/1" : routes.appHome);
  };

  return (
    <main className="grid min-h-screen grid-cols-1 bg-offscript-background text-offscript-text min-[901px]:grid-cols-[55fr_45fr]">
      <AuthEditorialFrame />
      <section className="grid min-h-screen content-center px-[clamp(24px,5vw,72px)] max-[900px]:min-h-0 max-[900px]:px-5 max-[900px]:pb-[60px] max-[900px]:pt-6">
        <div className="mx-auto w-full max-w-[400px]">
          <Link
            className="font-display text-xl font-black uppercase leading-none tracking-[.02em] text-inherit no-underline [font-stretch:80%]"
            href={routes.home}
            aria-label="OFFSCRIPT home"
          >
            OFFSCRIPT<i className="text-offscript-lime">.</i>
          </Link>

          {state === "forgot" ? (
            resetEmail ? (
              <div className="mt-5 grid gap-3.5">
                <p className="mono text-offscript-lime">Check your inbox</p>
                <DisplayText as="h1" className="text-[clamp(40px,5vw,60px)]">
                  Reset link sent.
                </DisplayText>
                <p className="max-w-[38ch] text-offscript-muted">
                  If an account exists for <strong className="text-offscript-text">{resetEmail}</strong>,
                  a reset link is on its way. This prototype does not send email.
                </p>
                <button
                  className="h-12 w-full rounded-[3px] bg-offscript-lime font-semibold text-offscript-background"
                  type="button"
                  onClick={() => setState("login")}
                >
                  Back to Login
                </button>
                <button className="justify-self-start text-sm text-offscript-muted underline underline-offset-4" type="button" onClick={() => setResetEmail("")}>Send it again</button>
              </div>
            ) : (
              <div className="mt-5 grid gap-3.5">
                <DisplayText as="h1" className="text-[clamp(40px,5vw,60px)]">
                  Forgot your password?
                </DisplayText>
                <p className="max-w-[38ch] text-offscript-muted">
                  Enter the email you signed up with and we’ll send a link to reset it.
                </p>
                <div className="mt-1">
                  <ForgotPasswordForm scope="page-reset" onSubmitted={setResetEmail} />
                </div>
                <button className="justify-self-start text-sm text-offscript-muted underline decoration-[#777] underline-offset-4" type="button" onClick={() => setState("login")}>← Back to Login</button>
              </div>
            )
          ) : (
            <div className="mt-5 grid gap-3.5">
              <DisplayText as="h1" className="text-[clamp(40px,5vw,60px)]">
                {state === "login" ? "Welcome back." : "Join OFFSCRIPT."}
              </DisplayText>

              <div className="mt-1 flex w-max max-w-full border border-[#333]" role="tablist" aria-label="Authentication mode">
                {(["login", "signup"] as const).map((mode) => (
                  <button
                    key={mode}
                    className={`px-4 py-2 text-sm ${
                      state === mode
                        ? "bg-offscript-text text-offscript-background"
                        : "text-offscript-muted"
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

              <div className="mt-1">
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
