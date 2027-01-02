import Link from "next/link";
import { DisplayText } from "@/components/shared/DisplayText";
import { routes } from "@/lib/constants/routes";

export function MembersOnly({ pageName }: { pageName: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 pb-24 pt-24 max-md:px-4">
      <div className="w-full max-w-[620px] border-t border-[#333] pt-7">
        <p className="mono text-offscript-lime">Members only</p>
        <DisplayText as="h1" className="mt-4 text-[clamp(48px,9vw,112px)]">
          {pageName}
        </DisplayText>
        <p className="why mt-5 max-w-[46ch]">
          Sign in to access this page and keep your activity, preferences and
          library in one place.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            className="rounded-[3px] bg-offscript-lime px-5 py-3 text-sm font-semibold text-offscript-background no-underline"
            href={`${routes.auth}?mode=login`}
          >
            Log in
          </Link>
          <Link
            className="rounded-[3px] border border-[#4a4a4a] px-5 py-3 text-sm no-underline"
            href={`${routes.authSignup}`}
          >
            Join OFFSCRIPT
          </Link>
        </div>
      </div>
    </main>
  );
}
