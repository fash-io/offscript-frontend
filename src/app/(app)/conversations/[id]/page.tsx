import { Suspense } from "react";
import { notFound } from "next/navigation";
import { allConversations } from "@/lib/data/conversation-directory";
import { titles } from "@/lib/data/titles";
import { ContributionDetail } from "@/components/publish/ContributionDetail";
import { slugify } from "@/lib/utils/slug";
import { ConversationDetailClient } from "@/components/conversations/ConversationDetailClient";

export function generateStaticParams() {
  return allConversations.map((conversation) => ({ id: conversation.id }));
}

export default async function ConversationDetailPage({
  params,
}: PageProps<"/conversations/[id]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <ConversationContent params={params} />
    </Suspense>
  );
}

async function ConversationContent({
  params,
}: Pick<PageProps<"/conversations/[id]">, "params">) {
  const { id } = await params;
  const conversation = allConversations.find((item) => item.id === id);
  if (id.startsWith("mine-")) return <ContributionDetail id={Number(id.slice(5))} />;
  if (!conversation) notFound();
  const title = titles.find((item) => slugify(item.name) === conversation.titleSlug);

  return <ConversationDetailClient conversation={conversation} title={title} />;
}
