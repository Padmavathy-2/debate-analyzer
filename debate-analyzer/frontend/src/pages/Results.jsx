import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Brain, TrendingUp, TrendingDown, Minus, Shield, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { RadialBarChart, RadialBar, ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import StatsBar from "../components/debate/StatsBar.jsx";
import ArgumentCard from "../components/debate/ArgumentCard.jsx";
import CommentCard from "../components/debate/CommentCard.jsx";
import SummaryPanel from "../components/debate/SummaryPanel.jsx";

const STANCE_COLORS = { pro: "#4ade80", con: "#f87171", neutral: "#94a3b8" };

export default function Results() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [showAllComments, setShowAllComments] = useState(false);

  if (!state?.data) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 mb-4">No analysis data found.</p>
          <button onClick={() => navigate("/")} className="text-accent font-mono text-sm hover:underline">
            ← Go back
          </button>
        </div>
      </div>
    );
  }

  const { thread, analysis, summary } = state.data;
  const { stats, key_arguments, top_comments, stance_breakdown } = analysis;

  const pieData = [
    { name: "Pro", value: stance_breakdown.pro, color: "#4ade80" },
    { name: "Con", value: stance_breakdown.con, color: "#f87171" },
    { name: "Neutral", value: stance_breakdown.neutral, color: "#94a3b8" },
  ].filter((d) => d.value > 0);

  const displayedComments = showAllComments ? top_comments : top_comments.slice(0, 5);

  const TABS = ["overview", "arguments", "comments", "summary"];

  return (
    <div className="min-h-screen bg-ink text-slate-200">
      {/* Grid bg */}
      <div
        className="fixed inset-0 opacity-[0.025]"
        style={{
          backgroundImage: "linear-gradient(#e8ff47 1px, transparent 1px), linear-gradient(90deg, #e8ff47 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Header */}
      <header className="relative z-10 sticky top-0 bg-ink/90 backdrop-blur border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-sm text-muted hover:text-accent transition-colors font-mono"
          >
            <ArrowLeft className="w-4 h-4" /> BACK
          </button>
          <div className="w-px h-5 bg-border" />
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4 text-accent" />
            <span className="font-display text-xl tracking-wider text-white">DEBATESCOPE</span>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs font-mono text-muted">
          <span className="text-accent">{stats.analyzed}</span> comments analyzed
          <span className="text-border mx-1">·</span>
          <span className="text-accent">{stats.noise_filtered}</span> noise filtered
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-10">
        {/* Thread Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 text-xs font-mono text-muted mb-3">
            <span className="text-accent">r/{thread.subreddit}</span>
            <span>·</span>
            <span>by u/{thread.author}</span>
            <span>·</span>
            <span>{thread.num_comments} comments</span>
            <span>·</span>
            <span>{thread.reddit_score} upvotes</span>
          </div>
          <h1 className="text-2xl font-semibold text-white leading-snug max-w-3xl">
            {thread.title}
          </h1>
        </motion.div>

        {/* Tab Navigation */}
        <div className="flex gap-1 bg-surface border border-border rounded-xl p-1 mb-8 w-fit">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-xs font-mono uppercase tracking-widest transition-colors ${
                activeTab === tab
                  ? "bg-accent text-ink font-semibold"
                  : "text-muted hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW TAB ── */}
        {activeTab === "overview" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Analyzed", value: stats.analyzed, color: "text-white" },
                { label: "Noise Filtered", value: stats.noise_filtered, color: "text-con" },
                { label: "Avg Debate Score", value: `${stats.avg_debate_score}/100`, color: "text-accent" },
                { label: "Evidence-Rich", value: stats.evidence_rich_count, color: "text-pro" },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-surface border border-border rounded-xl p-5">
                  <p className="text-xs font-mono text-muted uppercase tracking-widest mb-2">{label}</p>
                  <p className={`text-3xl font-display tracking-wider ${color}`}>{value}</p>
                </div>
              ))}
            </div>

            {/* Noise Ratio Bar */}
            <StatsBar
              noiseRatio={stats.noise_ratio}
              analyzed={stats.analyzed}
              total={stats.total_fetched}
            />

            {/* Stance Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-surface border border-border rounded-xl p-6">
                <h3 className="text-xs font-mono text-muted tracking-widest uppercase mb-6">Stance Distribution</h3>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {pieData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: "#16161f", border: "1px solid #1f1f2e", borderRadius: 8, fontSize: 12 }}
                        itemStyle={{ color: "#e2e8f0" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-6 mt-2">
                  {pieData.map(({ name, color, value }) => (
                    <div key={name} className="flex items-center gap-2 text-xs font-mono">
                      <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                      <span className="text-muted">{name}</span>
                      <span className="text-white font-semibold">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dominant stance summary */}
              <div className="bg-surface border border-border rounded-xl p-6">
                <h3 className="text-xs font-mono text-muted tracking-widest uppercase mb-4">Debate Health</h3>
                <div className="space-y-4">
                  {[
                    {
                      label: "Noise Ratio",
                      value: stats.noise_ratio,
                      max: 1,
                      color: stats.noise_ratio > 0.5 ? "#f87171" : "#4ade80",
                      format: (v) => `${Math.round(v * 100)}%`,
                    },
                    {
                      label: "Evidence Quality",
                      value: stats.evidence_rich_count / Math.max(stats.analyzed, 1),
                      max: 1,
                      color: "#e8ff47",
                      format: (v) => `${Math.round(v * 100)}%`,
                    },
                    {
                      label: "Avg Debate Score",
                      value: stats.avg_debate_score / 100,
                      max: 1,
                      color: "#4ade80",
                      format: (v) => `${Math.round(v * 100)}/100`,
                    },
                  ].map(({ label, value, color, format }) => (
                    <div key={label}>
                      <div className="flex justify-between text-xs font-mono mb-1.5">
                        <span className="text-muted">{label}</span>
                        <span style={{ color }}>{format(value)}</span>
                      </div>
                      <div className="h-1.5 bg-panel rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${value * 100}%` }}
                          transition={{ duration: 0.8, delay: 0.2 }}
                          className="h-full rounded-full"
                          style={{ background: color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── ARGUMENTS TAB ── */}
        {activeTab === "arguments" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-mono text-muted tracking-widest uppercase">
                Key Arguments Extracted — <span className="text-accent">{key_arguments.length}</span>
              </h2>
              <span className="text-xs font-mono text-muted">Ranked by TF-IDF importance</span>
            </div>
            {key_arguments.map((arg, i) => (
              <ArgumentCard key={i} argument={arg} rank={i + 1} />
            ))}
          </motion.div>
        )}

        {/* ── COMMENTS TAB ── */}
        {activeTab === "comments" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-mono text-muted tracking-widest uppercase">
                Top Scored Comments — <span className="text-accent">{top_comments.length}</span>
              </h2>
              <span className="text-xs font-mono text-muted">By NLP debate score</span>
            </div>
            {displayedComments.map((comment, i) => (
              <CommentCard key={comment.id} comment={comment} rank={i + 1} />
            ))}
            {top_comments.length > 5 && (
              <button
                onClick={() => setShowAllComments(!showAllComments)}
                className="w-full py-3 border border-border rounded-xl text-xs font-mono text-muted hover:text-accent hover:border-accent/40 transition-colors flex items-center justify-center gap-2"
              >
                {showAllComments ? (
                  <><ChevronUp className="w-4 h-4" /> SHOW LESS</>
                ) : (
                  <><ChevronDown className="w-4 h-4" /> SHOW {top_comments.length - 5} MORE</>
                )}
              </button>
            )}
          </motion.div>
        )}

        {/* ── SUMMARY TAB ── */}
        {activeTab === "summary" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <SummaryPanel summary={summary} thread={thread} />
          </motion.div>
        )}
      </main>
    </div>
  );
}
