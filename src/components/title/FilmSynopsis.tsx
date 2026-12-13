"use client";

import { useState } from "react";
import { titleSummary } from "@/lib/utils/title-summary";
import type { Title } from "@/lib/types/title";
import { LeadText } from "@/components/shared/LeadText";

export function FilmSynopsis({ title }: { title: Title }) {
  const [expanded, setExpanded] = useState(false);
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (expanded) {
      setExpanded(false);
      return;
    }
    if (!summary) {
      setLoading(true);
      setError("");
      try {
        setSummary(await titleSummary(title));
      } catch (reason) {
        const message =
          reason instanceof Error
            ? reason.message
            : "Could not load the fuller description.";
        setError(message);
      } finally {
        setLoading(false);
      }
    }
    setExpanded(true);
  };

  return (
    <div>
      <LeadText className="text-[clamp(22px,3vw,34px)]">
        {title.synopsis}
      </LeadText>
      <button
        className="mt-4 border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold"
        type="button"
        aria-expanded={expanded}
        onClick={() => void toggle()}
      >
        {expanded ? "Read less" : "Read more"}
      </button>
      {expanded && (
        <div className="mt-4 max-w-[62ch]">
          {loading && <p className="mono">Loading the fuller description…</p>}
          {error && (
            <p className="mono" role="status">
              {error}
            </p>
          )}
          {summary && <p className="m-0 leading-[1.55]">{summary}</p>}
          <p className="mono mt-3">
            From Wikipedia, CC BY-SA. May describe the plot.
          </p>
        </div>
      )}
    </div>
  );
}
