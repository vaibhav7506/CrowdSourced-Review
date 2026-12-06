type RatingStarsProps = {
  value: number;
};

export function RatingStars({ value }: RatingStarsProps) {
  const full = Math.floor(value);
  const half = value - full >= 0.5;

  return (
    <div className="flex items-center gap-0.5" aria-label={`Rating ${value} out of 5`}>
      {Array.from({ length: 5 }).map((_, idx) => {
        const i = idx + 1;
        const active = i <= full;
        const halfActive = !active && half && i === full + 1;

        return (
          <span
            key={i}
            className={
              active
                ? "text-amber-500"
                : halfActive
                  ? "text-amber-400"
                  : "text-zinc-300"
            }
          >
            ★
          </span>
        );
      })}
    </div>
  );
}
