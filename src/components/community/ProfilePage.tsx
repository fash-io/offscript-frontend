"use client";

import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { MyPosts } from "@/components/publish/MyPosts";
import { MembersOnly } from "@/components/app/MembersOnly";
import { MemberProfile } from "@/components/members/MemberProfile";
import { communityPeople } from "@/lib/data/community";

export function ProfilePage() {
  const { loggedIn } = usePrototypeState();

  if (!loggedIn) return <MembersOnly pageName="Profile" />;
  const person = communityPeople.find((item) => item.username === "tola_3am");
  if (!person) throw new Error("Own profile prototype data is missing.");
  return (
    <>
      <MemberProfile person={person} />
      <div className="mx-auto max-w-[720px] px-page-gutter pb-28">
        <MyPosts />
      </div>
    </>
  );
}
