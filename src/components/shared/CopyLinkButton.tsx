"use client";

export function CopyLinkButton({
  onMessage,
}: {
  onMessage: (message: string) => void;
}) {
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      onMessage("Link copied");
    } catch (error) {
      console.error("Could not copy the current page URL.", error);
      onMessage("Copy the link from the address bar");
    }
  };

  return (
    <button
      className="inline-block border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold"
      type="button"
      onClick={copyLink}
    >
      Share
    </button>
  );
}
