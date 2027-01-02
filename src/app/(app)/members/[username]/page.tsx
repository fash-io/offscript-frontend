import { Suspense } from "react";
import { notFound } from "next/navigation";
import { communityPeople } from "@/lib/data/community";
import { MemberProfile } from "@/components/members/MemberProfile";

export function generateStaticParams() {
  return communityPeople.map((person) => ({ username: person.username }));
}

export default async function MemberPage({
  params,
}: PageProps<"/members/[username]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <MemberContent params={params} />
    </Suspense>
  );
}

async function MemberContent({
  params,
}: Pick<PageProps<"/members/[username]">, "params">) {
  const { username } = await params;
  const person = communityPeople.find(
    (candidate) => candidate.username === username,
  );
  if (!person) notFound();

  return <MemberProfile person={person} />;
}
