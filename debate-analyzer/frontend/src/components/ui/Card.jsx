import clsx from "clsx";

export function Card({ children, className = "", hover = false }) {
  return (
    <div
      className={clsx(
        "bg-surface border border-border rounded-xl p-5",
        hover && "hover:border-accent/30 transition-colors",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "" }) {
  return (
    <div className={clsx("mb-4", className)}>{children}</div>
  );
}

export function CardTitle({ children, className = "" }) {
  return (
    <h3 className={clsx("text-xs font-mono text-muted tracking-widest uppercase", className)}>
      {children}
    </h3>
  );
}
