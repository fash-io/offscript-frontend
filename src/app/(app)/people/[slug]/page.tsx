import { Suspense } from "react";
import { notFound } from "next/navigation";
import { industryPeople } from "@/lib/data/people";
import { slugify } from "@/lib/utils/slug";
import { IndustryProfile } from "@/components/people/IndustryProfile";

export function generateStaticParams() {
  return industryPeople.map((person) => ({ slug: slugify(person.name) }));
}

export default async function IndustryPersonPage({
  params,
}: PageProps<"/people/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <IndustryPersonContent params={params} />
    </Suspense>
  );
}

async function IndustryPersonContent({
  params,
}: Pick<PageProps<"/people/[slug]">, "params">) {
  const { slug } = await params;
  const person = industryPeople.find((candidate) => slugify(candidate.name) === slug);
  if (!person) notFound();
  return <IndustryProfile person={person} />;
}
