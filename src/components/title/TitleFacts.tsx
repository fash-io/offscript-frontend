import { Fragment, type ReactNode } from "react";

export type TitleFact = {
  label: string;
  value: ReactNode;
};

export function TitleFacts({ items }: { items: TitleFact[] }) {
  return (
    <dl className="mt-7 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 max-md:grid-cols-1 max-md:gap-y-0">
      {items.map(({ label, value }) => (
        <Fragment key={label}>
          <dt className="font-mono text-xs font-normal text-offscript-muted">
            {label}
          </dt>
          <dd className="m-0 max-md:mb-3">{value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
