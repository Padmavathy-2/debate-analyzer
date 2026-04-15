import clsx from "clsx";

export function Badge({ children, variant = "default", className = "" }) {
  const variants = {
    default: "bg-panel border-border text-muted",
    accent: "bg-accent/10 border-accent/30 text-accent",
    pro: "bg-pro/10 border-pro/20 text-pro",
    con: "bg-con/10 border-con/20 text-con",
    neutral: "bg-neutral/10 border-neutral/20 text-neutral",
  };
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 border rounded-md px-2 py-0.5 text-xs font-mono",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
