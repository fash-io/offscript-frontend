"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MembersOnly } from "@/components/app/MembersOnly";
import { PageShell } from "@/components/app/PageShell";
import { InitialAvatar } from "@/components/shared/InitialAvatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { routes } from "@/lib/constants/routes";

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
  {
    id: 101,
    group: "Today",
    type: "conv",
    username: "sade.s",
    message: "Sample · @sade.s replied to your reply",
    age: "5m",
    unread: true,
    href: "/conversations/phantom-tragic",
  },
  {
    id: 102,
    group: "Today",
    type: "conv",
    username: "maro.k",
    message:
      "Sample · @maro.k replied in your conversation, answering another member",
    age: "5m",
    unread: true,
    href: "/conversations/phantom-tragic",
  },
  {
    id: 103,
    group: "Today",
    type: "conv",
    username: "dami.d",
    message: "Sample · @dami.d mentioned you in a reply",
    age: "5m",
    unread: true,
    href: "/conversations/phantom-tragic",
  },
  {
    id: 1,
    group: "Today",
    type: "conv",
    username: "dami.d",
    message: (
      <>
        <strong>@dami</strong> and 4 others liked your conversation “The clock
        scene”
      </>
    ),
    age: "12m",
    unread: true,
    href: "/conversations",
  },
  {
    id: 2,
    group: "Today",
    type: "conv",
    username: "sade.s",
    message: (
      <>
        <strong>@sade</strong> replied: “@tola the ending hit me later, on the
        bus.”
      </>
    ),
    age: "40m",
    unread: true,
    href: "/conversations",
  },
  {
    id: 3,
    group: "Today",
    type: "people",
    username: "yinka.reels",
    message: (
      <>
        <strong>@yinka</strong> and 2 others started following you
      </>
    ),
    age: "2h",
    unread: true,
    href: routes.people,
  },
  {
    id: 4,
    group: "Today",
    type: "conv",
    username: "maro.k",
    message: (
      <>
        <strong>@maro</strong> mentioned you: “@tola what did you watch?”
      </>
    ),
    age: "3h",
    unread: false,
    href: "/conversations",
  },
  {
    id: 5,
    group: "Yesterday",
    type: "off",
    message: (
      <>
        <strong>Under the Radar</strong> is live on Home. Three overlooked
        titles, hand-picked.
      </>
    ),
    age: "1d",
    unread: true,
    href: "/home",
  },
  {
    id: 6,
    group: "Yesterday",
    type: "people",
    username: "ife_watches",
    message: (
      <>
        <strong>@ife</strong> started following you
      </>
    ),
    age: "1d",
    unread: false,
    href: routes.people,
  },
  {
    id: 7,
    group: "Yesterday",
    type: "conv",
    username: "maro.k",
    message: (
      <>
        <strong>@maro</strong> liked your reply
      </>
    ),
    age: "1d",
    unread: false,
    href: "/conversations",
  },
  {
    id: 8,
    group: "Earlier",
    type: "off",
    message: (
      <>
        Spoiler protection is now on by default. You can change it in Settings.
      </>
    ),
    age: "4d",
    unread: false,
    href: "/settings/viewing",
  },
  {
    id: 9,
    group: "Earlier",
    type: "conv",
    username: "dami.d",
    message: (
      <>
        <strong>@dami</strong> replied to your thought on The General
      </>
    ),
    age: "5d",
    unread: false,
    href: "/conversations",
  },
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
  ife_watches: 280,
};

export default function NotificationsPage() {
  const { loggedIn, previewEmpty } = usePrototypeState();
  const router = useRouter();
  const [tab, setTab] = useState<"all" | NotificationType>("all");
  const [notifications, setNotifications] = useState(initialNotifications);
  if (!loggedIn) return <MembersOnly pageName="Notifications" />;

  const unreadCount = notifications.filter((item) => item.unread).length;
  const visible = previewEmpty.notifications
    ? []
    : notifications.filter((item) => tab === "all" || item.type === tab);
  const groups = (["Today", "Yesterday", "Earlier"] as const)
    .map((group) => ({
      group,
      items: visible.filter((item) => item.group === group),
    }))
    .filter((group) => group.items.length > 0);

  const openNotification = (item: NotificationItem) => {
    setNotifications((current) =>
      current.map((entry) =>
        entry.id === item.id ? { ...entry, unread: false } : entry,
      ),
    );
    router.push(item.href);
  };
  const selectTab = (nextTab: "all" | NotificationType) => {
    setTab(nextTab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-[720px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <DisplayText as="h1" className="text-[clamp(44px,11vw,140px)]">
            Notifications<span className="text-offscript-lime">.</span>
          </DisplayText>
          <button
            className="text-sm text-offscript-muted underline decoration-[#555] underline-offset-4 disabled:opacity-40"
            type="button"
            disabled={!unreadCount}
            onClick={() =>
              setNotifications((current) =>
                current.map((item) => ({ ...item, unread: false })),
              )
            }
          >
            Mark all as read
          </button>
        </div>
        <nav
          className="my-[26px] mb-[22px] flex gap-[clamp(18px,3.4vw,40px)] overflow-x-auto [scrollbar-width:none]"
          role="tablist"
          aria-label="Notification categories"
        >
          {tabs.map((item) => (
            <button
              className="flex-none whitespace-nowrap border-b-[3px] border-transparent py-2 font-display text-[clamp(26px,4.2vw,46px)] font-black uppercase leading-none tracking-[.01em] text-offscript-muted [font-stretch:62%] aria-selected:border-offscript-lime aria-selected:text-offscript-text"
              aria-selected={tab === item.key}
              key={item.key}
              role="tab"
              type="button"
              onClick={() => selectTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        {groups.length ? (
          groups.map(({ group, items }) => (
            <section key={group}>
              <p className="mono mt-[26px] mb-1 text-offscript-lime">{group}</p>
              {items.map((item) => (
                <button
                  className="flex w-full items-center gap-3.5 border-t border-[#333] py-3.5 text-left"
                  data-unread={item.unread}
                  key={item.id}
                  type="button"
                  onClick={() => openNotification(item)}
                >
                  {item.type === "off" ? (
                    <span
                      aria-hidden="true"
                      className={`grid shrink-0 place-items-center rounded-full size-14 bg-offscript-lime`}
                    >
                      <span className="bg-offscript-background size-3 rounded-full"></span>
                    </span>
                  ) : (
                    <InitialAvatar
                      hue={avatarHues[item.username ?? ""] ?? 200}
                      initials={(item.username ?? "?")
                        .slice(0, 1)
                        .toUpperCase()}
                      large
                    />
                  )}
                  <span
                    className={`grid min-w-0 flex-1 gap-0.5 leading-[1.4] [&_strong]:font-semibold [&_strong]:text-offscript-text ${item.unread ? "text-offscript-text" : "text-offscript-muted"}`}
                  >
                    <span>{item.message}</span>
                    <span className="mono">{item.age}</span>
                  </span>
                  {item.unread && (
                    <span
                      className="size-2 shrink-0 rounded-full bg-offscript-lime"
                      aria-label="Unread"
                    />
                  )}
                </button>
              ))}
            </section>
          ))
        ) : (
          <div className="max-w-[560px] py-[clamp(28px,6vw,72px)]">
            <p className="mono text-offscript-lime">Notifications</p>
            <DisplayText
              as="h2"
              className="mt-2.5 mb-3 text-[clamp(30px,5vw,56px)]"
            >
              {previewEmpty.notifications ||
              notifications.length === 0 ||
              tab === "all"
                ? "All quiet."
                : "Nothing here."}
            </DisplayText>
            <p className="mb-[18px] text-offscript-muted">
              {previewEmpty.notifications ||
              notifications.length === 0 ||
              tab === "all"
                ? "Replies, mentions, new followers and OFFSCRIPT news will show up here. Join a conversation to get things moving."
                : "Nothing in this tab yet."}
            </p>
            <button
              className="rounded-[3px] border border-[#f4f0e8] px-4 py-[7px] text-[13px]"
              type="button"
              onClick={() => router.push("/conversations")}
            >
              Browse conversations
            </button>
          </div>
        )}
      </div>
    </PageShell>
  );
}
