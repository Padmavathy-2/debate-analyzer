import { useState, useCallback } from "react";
import api from "../lib/api.js";

const STAGES = [
  "Connecting to Reddit API...",
  "Fetching thread & comments...",
  "Running noise filter...",
  "Extracting arguments with spaCy...",
  "Scoring with DistilBERT...",
  "Clustering key arguments (TF-IDF + BERT)...",
  "Generating BART summary...",
  "Finalising results...",
];

export function useDebateAnalysis() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [stage, setStage] = useState("");
  const [stageIndex, setStageIndex] = useState(0);

  const analyze = useCallback(async ({ url, maxComments = 200, minCommentScore = -10 }) => {
    setLoading(true);
    setError("");
    setStageIndex(0);

    // Cycle through stages while waiting
    let idx = 0;
    setStage(STAGES[0]);
    const timer = setInterval(() => {
      idx = Math.min(idx + 1, STAGES.length - 1);
      setStage(STAGES[idx]);
      setStageIndex(idx);
    }, 3500);

    try {
      const res = await api.post("/api/debate/analyze", {
        url,
        max_comments: maxComments,
        min_comment_score: minCommentScore,
      });
      return res.data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      clearInterval(timer);
      setLoading(false);
      setStage("");
    }
  }, []);

  return { analyze, loading, error, stage, stageIndex };
}
