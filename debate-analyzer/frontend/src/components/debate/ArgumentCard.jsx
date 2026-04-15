import { motion } from "framer-motion";
import { Shield, Zap } from "lucide-react";

export default function ArgumentCard({ argument, rank }) {
  const importance = argument.importance ?? 1;
  const pct = Math.round(importance * 100);
  const barColor = importance > 0.7 ? "#e8ff47" : importance > 0.4 ? "#4ade80" : "#94a3b8";

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: rank * 0.05 }}
      className="bg-surface border border-border rounded-xl p-5 hover:border-accent/30 transition-colors group"
    >
      <div className="flex items-start gap-4">
        {/* Rank badge */}
        <div className="shrink-0 w-9 h-9 bg-panel border border-border rounded-lg flex items-center justify-center font-display text-lg text-muted group-hover:border-accent/40 transition-colors">
          {rank}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm text-slate-300 leading-relaxed mb-3">
            {argument.text}
          </p>

          {/* Importance bar */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-1 bg-panel rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.6, delay: rank * 0.05 + 0.2 }}
                className="h-full rounded-full"
                style={{ background: barColor }}
              />
            </div>
            <span className="text-xs font-mono shrink-0" style={{ color: barColor }}>
              {pct}% relevance
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
