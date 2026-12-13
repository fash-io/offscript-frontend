"use client";

import Link from "next/link";
import { routes } from "@/lib/constants/routes";

export function MobileNavigation() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 hidden justify-around bg-[rgba(23,23,23,0.94)] px-1 pb-[calc(8px+env(safe-area-inset-bottom,0px))] pt-2 backdrop-blur-xl max-md:flex"
      aria-label="Community navigation"
    >
      {[
        ["Home", routes.home],
        ["Explore", routes.discovery],
        ["Profile", routes.profile],
      ].map(([label, href]) => (
        <Link
          key={label}
          className="border-t-2 border-transparent px-1.5 py-2 font-mono text-[11px] text-offscript-muted no-underline"
          href={href}
        >
          {label}
        </Link>
      ))}
    </div>
  );
}
