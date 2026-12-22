"use client";

import type { ReactNode } from "react";
import { DisplayText } from "@/components/shared/DisplayText";

export function EmptyState({
  eyebrow,
  title,
  children,
  actions,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="max-w-[560px] py-[clamp(28px,6vw,72px)]">
      <p className="mono mb-2 text-offscript-lime">{eyebrow}</p>
      <DisplayText as="h2" className="mb-3 text-[clamp(30px,5vw,56px)]">
        {title}
      </DisplayText>
      <div className="mb-5 text-offscript-muted">{children}</div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </section>
  );
}
