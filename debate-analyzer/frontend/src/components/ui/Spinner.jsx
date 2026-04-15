import clsx from "clsx";

export function Spinner({ size = "md", className = "" }) {
  const sizes = { sm: "w-3 h-3", md: "w-5 h-5", lg: "w-8 h-8" };
  return (
    <div
      className={clsx(
        "border-2 border-accent/20 border-t-accent rounded-full animate-spin",
        sizes[size],
        className
      )}
    />
  );
}

export function LoadingOverlay({ stage = "", stageIndex = 0 }) {
  const stages = [
    "Fetching Reddit",
    "Noise Filter",
    "Arg Extraction",
    "Scoring",
    "Clustering",
    "Summarizing",
    "Finishing",
  ];

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-20">
      <Spinner size="lg" />
      <div className="text-center">
        <p className="text-sm font-mono text-accent mb-1">{stage}</p>
        <p className="text-xs text-muted">NLP pipeline running...</p>
      </div>
      {/* Stage progress dots */}
      <div className="flex items-center gap-2">
        {stages.map((s, i) => (
          <div
            key={s}
            className={clsx(
              "h-1.5 rounded-full transition-all duration-500",
              i <= stageIndex ? "bg-accent w-6" : "bg-border w-2"
            )}
            title={s}
          />
        ))}
      </div>
    </div>
  );
}
