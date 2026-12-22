"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MembersOnly } from "@/components/app/MembersOnly";
import { InitialAvatar } from "@/components/shared/InitialAvatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";

type NotificationType = "people" | "conv" | "off";
type NotificationItem = {
  id: number;
  group: "Today" | "Yesterday" | "Earlier";
  type: NotificationType;
  username?: string;
  message: React.ReactNode;
  age: string;
  unread: boolean;
  href: string;
};

const initialNotifications: NotificationItem[] = [
  { id: 1, group: "Today", type: "conv", username: "dami.d", message: <><strong>@dami</strong> and 4 others liked your conversation “The clock scene”</>, age: "12m", unread: true, href: "/conversations" },
  { id: 2, group: "Today", type: "conv", username: "sade.s", message: <><strong>@sade</strong> replied: “@tola the ending hit me later, on the bus.”</>, age: "40m", unread: true, href: "/conversations" },
  { id: 3, group: "Today", type: "people", username: "yinka.reels", message: <><strong>@yinka</strong> and 2 others started following you</>, age: "2h", unread: true, href: "/people" },
  { id: 4, group: "Today", type: "conv", username: "maro.k", message: <><strong>@maro</strong> mentioned you: “@tola what did you watch?”</>, age: "3h", unread: false, href: "/conversations" },
  { id: 5, group: "Yesterday", type: "off", message: <><strong>Under the Radar</strong> is live on Home. Three overlooked titles, hand-picked.</>, age: "1d", unread: true, href: "/home" },
  { id: 6, group: "Yesterday", type: "people", username: "ife_watches", message: <><strong>@ife</strong> started following you</>, age: "1d", unread: false, href: "/people" },
  { id: 7, group: "Yesterday", type: "conv", username: "maro.k", message: <><strong>@maro</strong> liked your reply</>, age: "1d", unread: false, href: "/conversations" },
  { id: 8, group: "Earlier", type: "off", message: <>Spoiler protection is now on by default. You can change it in Settings.</>, age: "4d", unread: false, href: "/settings/viewing" },
  { id: 9, group: "Earlier", type: "conv", username: "dami.d", message: <><strong>@dami</strong> replied to your thought on The General</>, age: "5d", unread: false, href: "/conversations" },
];

const tabs: { key: "all" | NotificationType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "people", label: "People" },
  { key: "conv", label: "Conversations" },
  { key: "off", label: "OFFSCRIPT" },
];
const avatarHues: Record<string, number> = {
  "dami.d": 215,
  "sade.s": 330,
  "yinka.reels": 30,
  "maro.k": 190,
  "ife_watches": 280,
};

export default function NotificationsPage() {
  const { loggedIn } = usePrototypeState();
  const router = useRouter();
  const [tab, setTab] = useState<"all" | NotificationType>("all");
  const [notifications, setNotifications] = useState(initialNotifications);
  if (!loggedIn) return <MembersOnly pageName="Notifications" />;

  const unreadCount = notifications.filter((item) => item.unread).length;
  const visible = notifications.filter((item) => tab === "all" || item.type === tab);
  const groups = (["Today", "Yesterday", "Earlier"] as const).map((group) => ({
    group,
    items: visible.filter((item) => item.group === group),
  })).filter((group) => group.items.length > 0);

  const openNotification = (item: NotificationItem) => {
    setNotifications((current) => current.map((entry) => entry.id === item.id ? { ...entry, unread: false } : entry));
    router.push(item.href);
  };

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-[720px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <DisplayText as="h1" className="text-[clamp(56px,11vw,140px)]">
            Notifications<span className="text-offscript-lime">.</span>
          </DisplayText>
          <button
            className="text-sm text-offscript-muted underline decoration-[#555] underline-offset-4 disabled:opacity-40"
            type="button"
            disabled={!unreadCount}
            onClick={() => setNotifications((current) => current.map((item) => ({ ...item, unread: false })))}
          >
            Mark all as read
          </button>
        </div>
        <nav className="app-page-tabs" role="tablist" aria-label="Notification categories">
          {tabs.map((item) => (
            <button
              aria-selected={tab === item.key}
              key={item.key}
              role="tab"
              type="button"
              onClick={() => setTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="app-page-tabs-selected" aria-hidden="true" />
        {groups.length ? groups.map(({ group, items }) => (
          <section key={group}>
            <p className="mono mt-[26px] mb-1 text-offscript-lime">{group}</p>
            {items.map((item) => (
              <button
                className="app-notification-row"
                data-unread={item.unread}
                key={item.id}
                type="button"
                onClick={() => openNotification(item)}
              >
                {item.type === "off" ? (
                  <span className="grid size-11 shrink-0 place-items-center bg-offscript-lime text-[15px] font-semibold text-offscript-background">O</span>
                ) : (
                  <InitialAvatar hue={avatarHues[item.username ?? ""] ?? 200} initials={(item.username ?? "?").slice(0, 1).toUpperCase()} large />
                )}
                <span className="app-notification-copy grid gap-0.5">
                  <span>{item.message}</span>
                  <span className="mono">{item.age}</span>
                </span>
                {item.unread && <span className="app-unread-dot" aria-label="Unread" />}
              </button>
            ))}
          </section>
        )) : (
          <div className="app-empty-state">
            <p className="mono text-offscript-lime">Notifications</p>
            <DisplayText as="h2" className="text-[clamp(30px,5vw,56px)]">
              {notifications.length === 0 || tab === "all" ? "All quiet." : "Nothing here."}
            </DisplayText>
            <p>
              {notifications.length === 0 || tab === "all"
                ? "Replies, mentions, new followers and OFFSCRIPT news will show up here. Join a conversation to get things moving."
                : "Nothing in this tab yet."}
            </p>
            <button className="rounded-[3px] border border-[#f4f0e8] px-4 py-[7px] text-[13px]" type="button" onClick={() => router.push("/conversations")}>
              Browse conversations
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
