import { motion } from "framer-motion";
import { ThumbsUp, ThumbsDown, Minus, Shield, ExternalLink } from "lucide-react";
import clsx from "clsx";

const STANCE_CONFIG = {
  pro: { icon: ThumbsUp, color: "text-pro", bg: "bg-pro/10 border-pro/20", label: "PRO" },
  con: { icon: ThumbsDown, color: "text-con", bg: "bg-con/10 border-con/20", label: "CON" },
  neutral: { icon: Minus, color: "text-neutral", bg: "bg-neutral/10 border-neutral/20", label: "NEUTRAL" },
};

const SENTIMENT_COLOR = {
  positive: "text-pro",
  negative: "text-con",
  neutral: "text-neutral",
};

export default function CommentCard({ comment, rank }) {
  const stance = STANCE_CONFIG[comment.stance] || STANCE_CONFIG.neutral;
  const StanceIcon = stance.icon;
  const scoreColor =
    comment.debate_score >= 70 ? "#e8ff47" :
    comment.debate_score >= 40 ? "#4ade80" : "#94a3b8";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: rank * 0.06 }}
      className="bg-surface border border-border rounded-xl p-5 hover:border-accent/20 transition-colors"
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="font-display text-2xl text-muted">#{rank}</span>
          <div>
            <p className="text-sm font-semibold text-white">u/{comment.author}</p>
            <p className="text-xs font-mono text-muted">
              Reddit score: <span className="text-white">{comment.score}</span>
              {" · "}
              {comment.word_count} words
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Stance badge */}
          <div className={clsx("flex items-center gap-1.5 border rounded-lg px-2.5 py-1 text-xs font-mono", stance.bg, stance.color)}>
            <StanceIcon className="w-3 h-3" />
            {stance.label}
          </div>

          {/* Debate score */}
          <div className="bg-panel border border-border rounded-lg px-3 py-1 text-xs font-mono font-semibold" style={{ color: scoreColor }}>
            {comment.debate_score}/100
          </div>
        </div>
      </div>

      {/* Comment body */}
      <p className="text-sm text-slate-400 leading-relaxed mb-4 line-clamp-4">
        {comment.body}
      </p>

      {/* NLP tags */}
      <div className="flex flex-wrap items-center gap-2">
        <span className={clsx("text-xs font-mono", SENTIMENT_COLOR[comment.sentiment] || "text-neutral")}>
          ● {comment.sentiment}
        </span>

        {comment.has_evidence && (
          <span className="flex items-center gap-1 text-xs font-mono text-accent bg-accent/10 border border-accent/20 rounded-md px-2 py-0.5">
            <Shield className="w-3 h-3" /> evidence
          </span>
        )}

        {comment.arguments?.length > 0 && (
          <span className="text-xs font-mono text-muted border border-border rounded-md px-2 py-0.5">
            {comment.arguments.length} argument{comment.arguments.length > 1 ? "s" : ""}
          </span>
        )}

        <span className={clsx(
          "text-xs font-mono border rounded-md px-2 py-0.5",
          comment.sentiment_score > 0.8 ? "text-pro border-pro/20" : "text-muted border-border"
        )}>
          confidence: {Math.round(comment.sentiment_score * 100)}%
        </span>
      </div>
    </motion.div>
  );
}
