import { motion } from "framer-motion";
import { FileText, Zap, Tag } from "lucide-react";

export default function SummaryPanel({ summary, thread }) {
  const { debate_overview, extractive_summary, abstractive_summary, key_themes } = summary;
  const dominant = debate_overview?.dominant_stance ?? "neutral";
  const dominantColor = { pro: "#4ade80", con: "#f87171", neutral: "#94a3b8" }[dominant];

  return (
    <div className="space-y-6">
      {/* Overview stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Dominant Stance", value: dominant.toUpperCase(), color: dominantColor },
          { label: "Pro %", value: `${debate_overview?.pro_percentage ?? 0}%`, color: "#4ade80" },
          { label: "Con %", value: `${debate_overview?.con_percentage ?? 0}%`, color: "#f87171" },
          { label: "Avg Score", value: `${debate_overview?.avg_debate_score ?? 0}`, color: "#e8ff47" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-surface border border-border rounded-xl p-5">
            <p className="text-xs font-mono text-muted uppercase tracking-widest mb-2">{label}</p>
            <p className="text-2xl font-display tracking-wider" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Abstractive summary */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-surface border border-border rounded-xl p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-4 h-4 text-accent" />
          <h3 className="text-xs font-mono text-muted tracking-widest uppercase">AI Summary (BART)</h3>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">
          {abstractive_summary || "Summary not available."}
        </p>
      </motion.div>

      {/* Extractive summary */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-surface border border-border rounded-xl p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-4 h-4 text-pro" />
          <h3 className="text-xs font-mono text-muted tracking-widest uppercase">Extractive Summary (LexRank)</h3>
        </div>
        <p className="text-sm text-slate-400 leading-relaxed italic">
          {extractive_summary || "Extractive summary not available."}
        </p>
      </motion.div>

      {/* Key themes */}
      {key_themes?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-surface border border-border rounded-xl p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Tag className="w-4 h-4 text-accent" />
            <h3 className="text-xs font-mono text-muted tracking-widest uppercase">Key Themes Detected</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {key_themes.map((theme, i) => (
              <span
                key={i}
                className="text-xs font-mono text-slate-300 bg-panel border border-border rounded-lg px-3 py-1.5 hover:border-accent/40 transition-colors capitalize"
              >
                {theme}
              </span>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
