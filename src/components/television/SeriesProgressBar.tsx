export function SeriesProgressBar({
  watched,
  total,
}: {
  watched: number;
  total: number;
}) {
  const percentage = total ? Math.round((watched / total) * 100) : 0;
  return (
    <div
      className="h-1.5 bg-[#3a3a3a]"
      role="progressbar"
      aria-label="Watched episodes"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={watched}
    >
      <i
        className="block h-full bg-offscript-lime"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
