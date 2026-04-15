import express from "express";
import axios from "axios";

const router = express.Router();
const NLP_BASE = process.env.NLP_SERVICE_URL || "http://localhost:8000";

// ─── POST /api/debate/analyze ─────────────────────────────────────────────────
// Full pipeline: fetch Reddit → analyze → summarize
router.post("/analyze", async (req, res) => {
  const { url, max_comments = 200, min_comment_score = -10 } = req.body;

  if (!url) {
    return res.status(400).json({ error: "Reddit URL is required" });
  }

  try {
    // Step 1: Fetch Reddit thread
    console.log(`[1/3] Fetching Reddit thread: ${url}`);
    const fetchRes = await axios.post(`${NLP_BASE}/reddit/fetch`, {
      url,
      max_comments,
    });
    const thread = fetchRes.data;

    // Step 2: Run NLP analysis
    console.log(`[2/3] Running NLP analysis on ${thread.fetched_count} comments...`);
    const analysisRes = await axios.post(`${NLP_BASE}/analyze/thread`, {
      thread_id: thread.thread_id,
      title: thread.title,
      comments: thread.comments,
      min_comment_score,
    });
    const analysis = analysisRes.data;

    // Step 3: Generate summaries
    console.log(`[3/3] Generating debate summaries...`);
    const summaryRes = await axios.post(`${NLP_BASE}/summarize/thread`, {
      title: thread.title,
      key_arguments: analysis.key_arguments,
      top_comments: analysis.top_comments,
      stats: analysis.stats,
      stance_breakdown: analysis.stance_breakdown,
    });
    const summary = summaryRes.data;

    // Return combined result
    return res.json({
      success: true,
      thread: {
        id: thread.thread_id,
        title: thread.title,
        subreddit: thread.subreddit,
        author: thread.author,
        reddit_score: thread.score,
        upvote_ratio: thread.upvote_ratio,
        num_comments: thread.num_comments,
        url: thread.url,
        selftext: thread.selftext,
      },
      analysis: {
        stats: analysis.stats,
        key_arguments: analysis.key_arguments,
        top_comments: analysis.top_comments,
        stance_breakdown: analysis.stance_breakdown,
      },
      summary,
    });

  } catch (err) {
    console.error("Pipeline error:", err.response?.data || err.message);
    const detail = err.response?.data?.detail || err.message;
    return res.status(500).json({ error: `Pipeline failed: ${detail}` });
  }
});

// ─── POST /api/debate/fetch-only ─────────────────────────────────────────────
router.post("/fetch-only", async (req, res) => {
  const { url, max_comments = 100 } = req.body;
  try {
    const response = await axios.post(`${NLP_BASE}/reddit/fetch`, { url, max_comments });
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: err.response?.data?.detail || err.message });
  }
});

export default router;
