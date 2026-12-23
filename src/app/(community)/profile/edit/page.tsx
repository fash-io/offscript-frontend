"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AccentButton } from "@/components/shared/AccentButton";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { MembersOnly } from "@/components/app/MembersOnly";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { PageShell } from "@/components/app/PageShell";

export default function EditProfilePage() {
  const { loggedIn } = usePrototypeState();
  const router = useRouter();
  const [displayName, setDisplayName] = useState("Tola Adeyemi");
  const [username, setUsername] = useState("tola_3am");
  const [bio, setBio] = useState("Comfort rewatches, cold takes.");
  const [hue, setHue] = useState(190);
  const [message, setMessage] = useState("");

  if (!loggedIn) return <MembersOnly pageName="Profile" />;

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!displayName.trim() || displayName.length > 40) {
      setMessage("Enter a display name under 40 characters.");
      return;
    }
    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
      setMessage(
        "Username must be 3–20 characters: letters, numbers or underscores.",
      );
      return;
    }
    setMessage("Profile changes saved (prototype).");
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-[1084px]">
        <Link
          className="mono border-b border-offscript-lime pb-1 text-offscript-text no-underline"
          href="/profile"
        >
          ← Profile
        </Link>
        <DisplayText as="h1" className="mt-5 text-[clamp(56px,11vw,120px)]">
          Edit profile<span className="text-offscript-lime">.</span>
        </DisplayText>
        <div className="mt-[26px] grid grid-cols-[minmax(0,1fr)_340px] gap-[clamp(24px,5vw,64px)] max-[900px]:grid-cols-1">
          <form className="grid content-start gap-4" onSubmit={save} noValidate>
            <div className="my-[18px] flex items-center gap-4">
              <Avatar hue={hue} size="large" />
              <div>
                <button
                  className="rounded-[3px] border border-offscript-text px-4 py-[7px] text-[13px]"
                  type="button"
                  onClick={() => setHue((current) => (current + 80) % 360)}
                >
                  Change photo
                </button>
                <button
                  className="ml-3 text-sm text-offscript-muted underline underline-offset-4"
                  type="button"
                  onClick={() => setHue(190)}
                >
                  Remove
                </button>
              </div>
            </div>
            <div>
              <label
                className="mb-1.5 block text-[13px] font-medium"
                htmlFor="edit-name"
              >
                Display name
              </label>
              <input
                id="edit-name"
                className="w-full rounded-[2px] border border-[#333] bg-offscript-surface p-3"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                maxLength={40}
              />
            </div>
            <div>
              <label
                className="mb-1.5 block text-[13px] font-medium"
                htmlFor="edit-username"
              >
                Username
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-offscript-muted">
                  @
                </span>
                <input
                  id="edit-username"
                  className="w-full rounded-[2px] border border-[#333] bg-offscript-surface p-3 pl-7"
                  value={username}
                  onChange={(event) =>
                    setUsername(
                      event.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9_]/g, ""),
                    )
                  }
                  maxLength={20}
                />
              </div>
              <p className="mono mt-1.5">
                Your username is unique. Changing it changes your profile link.
              </p>
            </div>
            <div>
              <label
                className="mb-1.5 block text-[13px] font-medium"
                htmlFor="edit-bio"
              >
                Bio
              </label>
              <textarea
                id="edit-bio"
                className="min-h-[110px] w-full resize-y rounded-[2px] border border-[#333] bg-offscript-surface p-3"
                value={bio}
                onChange={(event) => setBio(event.target.value.slice(0, 160))}
                maxLength={160}
              />
              <p className="mono mt-1.5">{bio.length}/160</p>
            </div>
            {message && (
              <p className="mono" role="status">
                {message}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <AccentButton className="rounded-[3px]" type="submit">
                Save changes
              </AccentButton>
              <button
                className="text-sm text-offscript-muted underline underline-offset-4"
                type="button"
                onClick={() => router.push("/profile")}
              >
                Cancel
              </button>
            </div>
          </form>

          <aside className="sticky top-[90px] self-start border-t border-[#333] pt-3.5 max-[900px]:static max-[900px]:order-first">
            <p className="mono text-offscript-lime">How people see you</p>
            <div className="mt-3 grid grid-cols-[auto_1fr] items-center gap-3.5">
              <Avatar hue={hue} size="large" />
              <div>
                <strong className="text-[22px]">
                  {displayName || "Your name"}
                </strong>
                <p className="mono">@{username}</p>
              </div>
              <p className="col-span-full m-0">
                {bio || <span className="mono">No bio yet.</span>}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </PageShell>
  );
}
