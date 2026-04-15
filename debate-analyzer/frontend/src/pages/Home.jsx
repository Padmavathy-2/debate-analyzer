import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Zap, Brain, Filter, BarChart2, FileText, ArrowRight } from "lucide-react";
import { useDebateAnalysis } from "../hooks/useDebateAnalysis.js";

const FEATURES = [
  { icon: Brain, label: "Argument Extraction", desc: "spaCy + dependency parsing isolates every distinct claim" },
  { icon: BarChart2, label: "Debate Scoring", desc: "Multi-factor NLP scoring: evidence, coherence, credibility" },
  { icon: Filter, label: "Noise Filtering", desc: "Removes low-info comments, memes, and one-liners" },
  { icon: FileText, label: "Auto Summarization", desc: "BART abstractive + LexRank extractive summaries" },
  { icon: Zap, label: "Stance Detection", desc: "Classifies each commenter as Pro / Con / Neutral" },
  { icon: Search, label: "Key Arguments", desc: "TF-IDF + sentence embeddings cluster top arguments" },
];

const EXAMPLE_URLS = [
  "https://www.reddit.com/r/technology/comments/example1",
  "https://www.reddit.com/r/science/comments/example2",
  "https://www.reddit.com/r/worldnews/comments/example3",
];

export default function Home() {
  const [url, setUrl] = useState("");
  const [maxComments, setMaxComments] = useState(200);
  const navigate = useNavigate();
  const { analyze, loading, error, stage, stageIndex } = useDebateAnalysis();

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    const data = await analyze({ url: url.trim(), maxComments });
    if (data) navigate("/results", { state: { data } });
  };

  return (
    <div className="min-h-screen bg-ink text-slate-200 overflow-x-hidden">
      {/* Grid background */}
      <div
        className="fixed inset-0 opacity-[0.03]"
        style={{
          backgroundImage: "linear-gradient(#e8ff47 1px, transparent 1px), linear-gradient(90deg, #e8ff47 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-8 py-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-accent rounded-sm flex items-center justify-center">
            <Brain className="w-5 h-5 text-ink" />
          </div>
          <span className="font-display text-2xl tracking-wider text-white">DEBATESCOPE</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-muted">
          <div className="w-2 h-2 rounded-full bg-pro animate-pulse" />
          NLP ENGINE READY
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10 max-w-5xl mx-auto px-6 pt-24 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 border border-border rounded-full px-4 py-1.5 mb-8 text-xs font-mono text-muted">
            <Zap className="w-3 h-3 text-accent" />
            POWERED BY SPACY · BERT · BART · LEXRANK
          </div>

          <h1 className="font-display text-[clamp(56px,10vw,120px)] leading-none text-white tracking-wider mb-6">
            DECODE<br />
            <span className="text-accent">REDDIT</span><br />
            DEBATES
          </h1>

          <p className="text-slate-400 text-lg max-w-xl mx-auto font-body leading-relaxed">
            Paste any Reddit thread URL. Our NLP pipeline extracts arguments,
            scores debaters, filters noise, and surfaces what actually matters.
          </p>
        </motion.div>

        {/* Input Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-surface border border-border rounded-2xl p-8 mb-6"
        >
          <form onSubmit={handleAnalyze} className="space-y-5">
            <div>
              <label className="block text-xs font-mono text-muted mb-2 tracking-widest uppercase">
                Reddit Thread URL
              </label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://www.reddit.com/r/subreddit/comments/..."
                  className="w-full bg-panel border border-border rounded-xl pl-11 pr-4 py-4 text-sm font-mono text-slate-200 placeholder-muted focus:outline-none focus:border-accent transition-colors"
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex-1">
                <label className="block text-xs font-mono text-muted mb-2 tracking-widest uppercase">
                  Max Comments: <span className="text-accent">{maxComments}</span>
                </label>
                <input
                  type="range"
                  min={50}
                  max={500}
                  step={50}
                  value={maxComments}
                  onChange={(e) => setMaxComments(Number(e.target.value))}
                  className="w-full accent-[#e8ff47]"
                />
                <div className="flex justify-between text-xs text-muted mt-1 font-mono">
                  <span>50</span><span>500</span>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-950/40 border border-red-800/50 rounded-xl p-4 text-sm text-red-400 font-mono">
                ⚠ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="w-full bg-accent text-ink font-display tracking-widest text-lg py-4 rounded-xl hover:bg-yellow-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-ink/30 border-t-ink rounded-full animate-spin" />
                  <span className="text-sm font-body font-medium">{stage}</span>
                </>
              ) : (
                <>
                  ANALYZE DEBATE
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        </motion.div>

        {/* Example URLs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center mb-20"
        >
          <p className="text-xs font-mono text-muted mb-3">TRY AN EXAMPLE</p>
          <div className="flex flex-wrap justify-center gap-2">
            {EXAMPLE_URLS.map((u, i) => (
              <button
                key={i}
                onClick={() => setUrl(u)}
                className="text-xs font-mono text-slate-500 hover:text-accent border border-border hover:border-accent/50 rounded-lg px-3 py-1.5 transition-colors"
              >
                r/example{i + 1}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Feature Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          <p className="text-xs font-mono text-muted tracking-widest text-center mb-8">NLP CAPABILITIES</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map(({ icon: Icon, label, desc }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + i * 0.08 }}
                className="bg-surface border border-border rounded-xl p-5 hover:border-accent/30 transition-colors group"
              >
                <div className="w-9 h-9 bg-panel border border-border rounded-lg flex items-center justify-center mb-4 group-hover:border-accent/40 transition-colors">
                  <Icon className="w-4 h-4 text-accent" />
                </div>
                <h3 className="text-sm font-semibold text-white mb-1">{label}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
