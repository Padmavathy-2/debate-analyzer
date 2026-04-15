import { motion } from "framer-motion";
import { Filter } from "lucide-react";

export default function StatsBar({ noiseRatio, analyzed, total }) {
  const noiseCount = total - analyzed;
  const cleanPct = ((analyzed / Math.max(total, 1)) * 100).toFixed(1);
  const noisePct = ((noiseCount / Math.max(total, 1)) * 100).toFixed(1);

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-xs font-mono text-muted">
          <Filter className="w-3.5 h-3.5 text-accent" />
          NOISE FILTER RESULTS
        </div>
        <span className="text-xs font-mono text-muted">
          {analyzed} clean / {total} total
        </span>
      </div>
      <div className="h-3 bg-panel rounded-full overflow-hidden flex">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${cleanPct}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full bg-pro rounded-l-full"
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${noisePct}%` }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          className="h-full bg-con/60 rounded-r-full"
        />
      </div>
      <div className="flex justify-between text-xs font-mono mt-2">
        <span className="text-pro">{cleanPct}% substantive</span>
        <span className="text-con/70">{noisePct}% noise removed</span>
      </div>
    </div>
  );
}
