"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { MembersOnly } from "@/components/app/MembersOnly";
import { DisplayText } from "@/components/shared/DisplayText";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { PageShell } from "./PageShell";

const sections = [
  ["account", "Account"],
  ["privacy", "Privacy"],
  ["notifications", "Notifications"],
  ["viewing", "Viewing Preferences"],
  ["appearance", "Appearance"],
] as const;
type SettingsSection = (typeof sections)[number][0];
type InlineField = "email" | "user" | "password" | null;
type DialogMode = "password-first" | "disconnect" | "delete" | null;
const themeSwatchClasses = {
  dark: "bg-[linear-gradient(135deg,var(--color-background)_60%,var(--color-accent)_60%,var(--color-accent)_70%,var(--color-background)_70%)]",
  light:
    "bg-[linear-gradient(135deg,var(--color-foreground)_60%,var(--color-accent)_60%,var(--color-accent)_70%,var(--color-foreground)_70%)]",
  system:
    "bg-[linear-gradient(90deg,var(--color-background)_50%,var(--color-foreground)_50%)]",
} as const;

export default function SettingsSectionClient({
  section: requestedSection,
  listView = false,
}: {
  section: string;
  listView?: boolean;
}) {
  const { loggedIn, setLoggedIn } = usePrototypeState();
  const router = useRouter();
  const section: SettingsSection = sections.some(
    ([key]) => key === requestedSection,
  )
    ? (requestedSection as SettingsSection)
    : "account";
  const [email, setEmail] = useState("tola@example.com");
  const [username, setUsername] = useState("tola_3am");
  const [passwordSet, setPasswordSet] = useState(false);
  const [googleConnected, setGoogleConnected] = useState(true);
  const [inlineField, setInlineField] = useState<InlineField>(null);
  const [fieldValue, setFieldValue] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [dialog, setDialog] = useState<DialogMode>(null);
  const [deleteText, setDeleteText] = useState("");
  const [mentionSetting, setMentionSetting] = useState<"everyone" | "follow">(
    "everyone",
  );
  const [blocked, setBlocked] = useState(["ghostreel", "spamtown"]);
  const [muted, setMuted] = useState(["loudtakes"]);
  const [toggles, setToggles] = useState({
    replies: true,
    mentions: true,
    followers: true,
    announcements: true,
    spoilers: true,
    mature: false,
  });
  const [theme, setTheme] = useState<"dark" | "light" | "system">("dark");
  const [notice, setNotice] = useState("");

  if (!loggedIn) return <MembersOnly pageName="Settings" />;

  const beginEdit = (field: Exclude<InlineField, null>) => {
    setInlineField(field);
    setFieldValue(field === "email" ? email : field === "user" ? username : "");
    setFieldError("");
  };
  const saveField = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inlineField === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fieldValue)) {
        setFieldError("Enter a valid email address.");
        return;
      }
      setEmail(fieldValue);
      setNotice("Email updated. Check your inbox to verify.");
    } else if (inlineField === "user") {
      if (!/^[a-z0-9_]{3,20}$/.test(fieldValue)) {
        setFieldError("3 to 20 characters: letters, numbers, underscore.");
        return;
      }
      setUsername(fieldValue);
      setNotice("Username updated.");
    } else if (inlineField === "password") {
      if (fieldValue.length < 8) {
        setFieldError("Use at least 8 characters.");
        return;
      }
      setPasswordSet(true);
      setNotice("Password updated.");
    }
    setInlineField(null);
  };
  const toggle = (key: keyof typeof toggles) =>
    setToggles((current) => ({ ...current, [key]: !current[key] }));

  return (
    <PageShell className="min-h-screen">
      <div
        className="mx-auto max-w-[1084px]"
        data-view={listView ? "list" : "section"}
      >
        <DisplayText as="h1" className="text-[clamp(56px,11vw,140px)]">
          Settings<span className="text-offscript-lime">.</span>
        </DisplayText>
        <div className="mt-7 grid grid-cols-[220px_minmax(0,1fr)] gap-[clamp(24px,5vw,72px)] max-[900px]:grid-cols-1">
          <nav
            className={listView ? "" : "max-[900px]:hidden"}
            aria-label="Settings sections"
          >
            {sections.map(([key, label]) => (
              <Link
                className={`flex w-full justify-between border-b border-[#333] py-[11px] text-[15px] text-offscript-muted no-underline ${
                  section === key && (!listView || key === "account")
                    ? "border-offscript-lime text-offscript-text"
                    : ""
                }`}
                aria-current={
                  section === key && (!listView || key === "account")
                    ? "page"
                    : undefined
                }
                href={`/settings/${key}`}
                key={key}
              >
                {label}
                <span aria-hidden="true">›</span>
              </Link>
            ))}
          </nav>

          <section className={listView ? "max-[900px]:hidden" : ""}>
            {listView && (
              <button
                className="mono mb-3 block min-[901px]:hidden"
                type="button"
                onClick={() => router.push("/settings/account")}
              >
                ← Settings
              </button>
            )}
            {section === "account" && (
              <>
                <h2 className="mb-2 font-display text-[clamp(30px,4vw,44px)] font-black uppercase [font-stretch:62%]">
                  Account
                </h2>
                <SettingsRow
                  title="Email address"
                  description={
                    <>
                      {email} ·{" "}
                      <span className="text-offscript-lime">Verified</span>
                    </>
                  }
                >
                  <SettingsLink onClick={() => beginEdit("email")}>
                    Change email
                  </SettingsLink>
                </SettingsRow>
                {inlineField === "email" && (
                  <InlineEditor
                    value={fieldValue}
                    setValue={setFieldValue}
                    error={fieldError}
                    onCancel={() => setInlineField(null)}
                    onSubmit={saveField}
                    placeholder="New email address"
                  />
                )}
                <SettingsRow title="Username" description={`@${username}`}>
                  <SettingsLink onClick={() => beginEdit("user")}>
                    Change username
                  </SettingsLink>
                </SettingsRow>
                {inlineField === "user" && (
                  <InlineEditor
                    value={fieldValue}
                    setValue={setFieldValue}
                    error={fieldError}
                    onCancel={() => setInlineField(null)}
                    onSubmit={saveField}
                    placeholder="New username"
                  />
                )}
                <SettingsRow
                  title="Password"
                  description={
                    passwordSet
                      ? "Password set"
                      : "No password yet. You sign in with Google."
                  }
                >
                  <SettingsLink onClick={() => beginEdit("password")}>
                    {passwordSet ? "Change password" : "Set a password"}
                  </SettingsLink>
                </SettingsRow>
                {inlineField === "password" && (
                  <InlineEditor
                    value={fieldValue}
                    setValue={setFieldValue}
                    error={fieldError}
                    onCancel={() => setInlineField(null)}
                    onSubmit={saveField}
                    placeholder="New password, 8+ characters"
                    password
                  />
                )}
                <SettingsRow
                  title="Connected accounts"
                  description={`Google · ${googleConnected ? "connected" : "not connected"}`}
                >
                  <SettingsLink
                    onClick={() => {
                      if (!googleConnected) {
                        setGoogleConnected(true);
                        setNotice("Google connected (prototype).");
                      } else if (!passwordSet) {
                        setDialog("password-first");
                      } else {
                        setDialog("disconnect");
                      }
                    }}
                  >
                    {googleConnected ? "Disconnect" : "Connect"}
                  </SettingsLink>
                </SettingsRow>
                <div className="mt-7 border border-dashed border-[#777] p-5">
                  <strong>Delete account</strong>
                  <p className="mono mt-1.5">
                    This removes your profile, conversations and Library
                    permanently. It can’t be undone.
                  </p>
                  <button
                    className="mt-3 rounded-[3px] border border-[#f0a0a0] px-4 py-[7px] text-[13px] text-[#f0a0a0]"
                    type="button"
                    onClick={() => setDialog("delete")}
                  >
                    Delete my account
                  </button>
                </div>
              </>
            )}

            {section === "privacy" && (
              <>
                <SettingsHeading>Privacy</SettingsHeading>
                <p className="mono max-w-[60ch]">
                  Blocking removes someone from your world: they can’t see or
                  reply to you. Muting just hides them from you, quietly.
                </p>
                <p className="mono mt-6 text-offscript-lime">
                  Blocked accounts
                </p>
                {blocked.length ? (
                  blocked.map((person) => (
                    <SettingsRow key={person} title={`@${person}`}>
                      <SettingsLink
                        onClick={() =>
                          setBlocked((current) =>
                            current.filter((entry) => entry !== person),
                          )
                        }
                      >
                        Unblock
                      </SettingsLink>
                    </SettingsRow>
                  ))
                ) : (
                  <p className="mono">No one blocked. Good vibes.</p>
                )}
                <p className="mono mt-6 text-offscript-lime">Muted accounts</p>
                {muted.length ? (
                  muted.map((person) => (
                    <SettingsRow key={person} title={`@${person}`}>
                      <SettingsLink
                        onClick={() =>
                          setMuted((current) =>
                            current.filter((entry) => entry !== person),
                          )
                        }
                      >
                        Unmute
                      </SettingsLink>
                    </SettingsRow>
                  ))
                ) : (
                  <p className="mono">No one muted.</p>
                )}
                <p className="mono mt-6 text-offscript-lime">
                  Who can mention you
                </p>
                <div className="mt-2 flex w-max max-w-full border border-[#333]">
                  {(["everyone", "follow"] as const).map((value) => (
                    <button
                      className={`px-4 py-2 text-sm text-offscript-muted ${mentionSetting === value ? "bg-offscript-text text-offscript-background" : ""}`}
                      type="button"
                      role="radio"
                      aria-checked={mentionSetting === value}
                      key={value}
                      onClick={() => setMentionSetting(value)}
                    >
                      {value === "everyone" ? "Everyone" : "People you follow"}
                    </button>
                  ))}
                </div>
              </>
            )}

            {section === "notifications" && (
              <>
                <SettingsHeading>Notifications</SettingsHeading>
                <SettingsRow
                  title="Replies"
                  description="When someone replies to your conversation or thought."
                >
                  <Toggle
                    checked={toggles.replies}
                    onClick={() => toggle("replies")}
                  />
                </SettingsRow>
                <SettingsRow
                  title="Mentions"
                  description="When someone @mentions you."
                >
                  <Toggle
                    checked={toggles.mentions}
                    onClick={() => toggle("mentions")}
                  />
                </SettingsRow>
                <SettingsRow
                  title="New followers"
                  description="When someone starts following you."
                >
                  <Toggle
                    checked={toggles.followers}
                    onClick={() => toggle("followers")}
                  />
                </SettingsRow>
                <SettingsRow
                  title="OFFSCRIPT announcements"
                  description="Product news and editorial features. Never ads."
                >
                  <Toggle
                    checked={toggles.announcements}
                    onClick={() => toggle("announcements")}
                  />
                </SettingsRow>
              </>
            )}

            {section === "viewing" && (
              <>
                <SettingsHeading>Viewing preferences</SettingsHeading>
                <SettingsRow
                  title="Spoiler protection"
                  description="Hide marked spoilers until you choose to reveal them. On by default."
                >
                  <Toggle
                    checked={toggles.spoilers}
                    onClick={() => toggle("spoilers")}
                  />
                </SettingsRow>
                <SettingsRow
                  title="Mature content"
                  description="Show titles and conversations marked mature."
                >
                  <Toggle
                    checked={toggles.mature}
                    onClick={() => toggle("mature")}
                  />
                </SettingsRow>
              </>
            )}

            {section === "appearance" && (
              <>
                <SettingsHeading>Appearance</SettingsHeading>
                <p className="mono">Changes apply and save immediately.</p>
                <div className="mt-5 grid max-w-[560px] grid-cols-3 gap-3.5">
                  {(["dark", "light", "system"] as const).map((item) => (
                    <button
                      className={`grid gap-2.5 border p-3 text-left ${theme === item ? "border-offscript-lime" : "border-[#333]"}`}
                      type="button"
                      aria-pressed={theme === item}
                      key={item}
                      onClick={() => {
                        setTheme(item);
                        setNotice(`Appearance set to ${item}.`);
                      }}
                    >
                      <span
                        className={`block aspect-[3/2] border border-[#333] ${themeSwatchClasses[item]}`}
                      />
                      <strong>
                        {item === "system"
                          ? "System default"
                          : item[0].toUpperCase() + item.slice(1)}
                      </strong>
                    </button>
                  ))}
                </div>
              </>
            )}
            {notice && (
              <p className="mono mt-4" role="status">
                {notice}
              </p>
            )}
          </section>
        </div>
      </div>

      {dialog && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center bg-[rgba(10,10,10,.68)] px-4 backdrop-blur-[3px]"
          role="presentation"
          onMouseDown={(event) =>
            event.target === event.currentTarget && setDialog(null)
          }
        >
          <section
            className="w-full max-w-[440px] border border-[#333] bg-offscript-surface p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-dialog-title"
          >
            <p className="mono text-offscript-lime">
              {dialog === "delete"
                ? "Delete account"
                : dialog === "password-first"
                  ? "Before you disconnect"
                  : "Connected accounts"}
            </p>
            <DisplayText
              id="settings-dialog-title"
              as="h2"
              className="mt-2 text-[clamp(30px,5vw,44px)]"
            >
              {dialog === "delete"
                ? "Delete your account?"
                : dialog === "password-first"
                  ? "Set a password first."
                  : "Disconnect Google?"}
            </DisplayText>
            <p className="mono mt-3">
              {dialog === "delete"
                ? "This permanently removes your profile, conversations and Library. It can’t be undone. Type DELETE to confirm."
                : dialog === "password-first"
                  ? "Google is your only way to sign in. Add a password so you can still get into your account."
                  : "You’ll sign in with your email and password instead."}
            </p>
            {dialog === "delete" && (
              <input
                className="mt-5 w-full rounded-[2px] border border-[#333] bg-[#171717] p-3"
                value={deleteText}
                onChange={(event) => setDeleteText(event.target.value)}
                placeholder="DELETE"
                aria-label="Type DELETE to confirm"
              />
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button
                className="px-3 py-2 text-sm text-offscript-muted"
                type="button"
                onClick={() => setDialog(null)}
              >
                Cancel
              </button>
              <button
                className="rounded-[3px] border border-offscript-lime bg-offscript-lime px-4 py-2 text-[13px] font-semibold text-[#171717] disabled:cursor-not-allowed disabled:opacity-40"
                type="button"
                disabled={dialog === "delete" && deleteText !== "DELETE"}
                onClick={() => {
                  if (dialog === "password-first") {
                    setDialog(null);
                    beginEdit("password");
                  } else if (dialog === "disconnect") {
                    setGoogleConnected(false);
                    setDialog(null);
                    setNotice("Google disconnected (prototype).");
                  } else if (dialog === "delete") {
                    setLoggedIn(false);
                    router.push("/home");
                  }
                }}
              >
                {dialog === "password-first"
                  ? "Set a password"
                  : dialog === "delete"
                    ? "Delete my account"
                    : "Disconnect"}
              </button>
            </div>
          </section>
        </div>
      )}
    </PageShell>
  );
}

function SettingsHeading({ children }: { children: string }) {
  return (
    <h2 className="mb-2 font-display text-[clamp(30px,4vw,44px)] font-black uppercase [font-stretch:62%]">
      {children}
    </h2>
  );
}

function SettingsRow({
  title,
  description,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-[#333] py-4">
      <div className="min-w-0">
        <strong>{title}</strong>
        {description && <p className="mono mt-0.5">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function SettingsLink({
  children,
  onClick,
}: {
  children: string;
  onClick: () => void;
}) {
  return (
    <button
      className="text-sm text-offscript-muted underline decoration-[#555] underline-offset-4"
      type="button"
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function Toggle({
  checked,
  onClick,
}: {
  checked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className={`relative h-6 w-11 flex-none rounded-[20px] border after:absolute after:left-[3px] after:top-[3px] after:size-[18px] after:rounded-full after:content-[''] after:transition-transform after:duration-[160ms] ${
        checked
          ? "border-offscript-lime bg-offscript-lime after:translate-x-5 after:bg-offscript-background"
          : "border-[#555] bg-offscript-surface after:bg-offscript-muted"
      }`}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onClick}
    />
  );
}

function InlineEditor({
  value,
  setValue,
  error,
  onCancel,
  onSubmit,
  placeholder,
  password = false,
}: {
  value: string;
  setValue: (value: string) => void;
  error: string;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  placeholder: string;
  password?: boolean;
}) {
  return (
    <form
      className="flex flex-wrap items-center gap-2.5 pb-3.5"
      onSubmit={onSubmit}
    >
      <input
        className="min-w-[200px] flex-1 rounded-[2px] border border-[#333] bg-offscript-surface p-2.5"
        type={password ? "password" : "text"}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
      />
      <button
        className="rounded-[3px] bg-offscript-lime px-3 py-2 text-[13px] font-semibold text-[#171717]"
        type="submit"
      >
        Save
      </button>
      <button
        className="text-sm text-offscript-muted underline underline-offset-4"
        type="button"
        onClick={onCancel}
      >
        Cancel
      </button>
      {error && (
        <p className="w-full text-[13px] text-[#ff8a6b]" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
