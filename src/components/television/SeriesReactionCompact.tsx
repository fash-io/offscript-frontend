import { SeriesReaction } from "@/components/television/SeriesReaction";

type SeriesReactionProps = {
  reactionKey: string;
  label: string;
};

export function SeriesReactionCompact({
  reactionKey,
  label,
}: SeriesReactionProps) {
  return <SeriesReaction compact reactionKey={reactionKey} label={label} />;
}
