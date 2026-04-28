import React, { useState } from "react";
import { analyzeBias, recommendPolicy } from "../api";
import { Search, Loader, AlertTriangle, CheckCircle, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const BIAS_COLORS = {
  political: "bg-red-500/20 text-red-400",
  racial: "bg-orange-500/20 text-orange-400",
  gender: "bg-pink-500/20 text-pink-400",
  economic: "bg-yellow-500/20 text-yellow-400",
  none: "bg-green-500/20 text-green-400",
};

function ScoreBar({ value, max = 10, color = "bg-accent" }) {
  return (
    <div className="score-bar-track">
      <div
        className={`score-bar-fill ${color}`}
        style={{ width: `${(value / max) * 100}%` }}
      />
    </div>
  );
}

export default function BiasAnalyzer() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const data = await analyzeBias(text);
      setResult(data);
    } catch (e) {
      setError(e?.response?.data?.detail || "Analysis failed. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  };

  const handlePolicy = () => {
    if (!result) return;
    navigate("/policy", {
      state: { bias_summary: result.summary, bias_type: result.bias_type },
    });
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-1">Bias Decoder</h1>
      <p className="text-muted text-sm mb-6">Paste a news headline or article. Gemini will score it for bias.</p>

      <div className="card mb-4">
        <textarea
          className="input min-h-[140px] resize-y mb-4 font-mono text-xs"
          placeholder="Paste headline or article text here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="flex items-center gap-3">
          <button className="btn-primary flex items-center gap-2" onClick={handleAnalyze} disabled={loading || !text.trim()}>
            {loading ? <Loader size={14} className="animate-spin" /> : <Search size={14} />}
            {loading ? "Analyzing..." : "Analyze"}
          </button>
          <span className="text-xs text-muted">{text.length} chars</span>
        </div>
      </div>

      {error && (
        <div className="card border-red-500/30 flex items-start gap-3 mb-4">
          <AlertTriangle size={16} className="text-red-400 mt-0.5 shrink-0" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      {result && (
        <div className="space-y-4">
          {/* Scorecard */}
          <div className="card">
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <span className={`badge ${BIAS_COLORS[result.bias_type] || BIAS_COLORS.none}`}>
                {result.bias_type?.toUpperCase()} BIAS
              </span>
              <span className="text-xs text-muted">{result.summary}</span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-5">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted">Bias Severity</span>
                  <span className="font-mono text-white">{result.severity}/10</span>
                </div>
                <ScoreBar value={result.severity} color="bg-rose-500" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted">Objectivity</span>
                  <span className="font-mono text-white">{result.objectivity_score}/10</span>
                </div>
                <ScoreBar value={result.objectivity_score} color="bg-green-500" />
              </div>
            </div>

            {result.framing_techniques?.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-muted mb-2 uppercase tracking-wide">Framing Techniques</p>
                <div className="flex flex-wrap gap-2">
                  {result.framing_techniques.map((t) => (
                    <span key={t} className="badge bg-white/5 text-slate-300">{t}</span>
                  ))}
                </div>
              </div>
            )}

            {result.loaded_language?.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-muted mb-2 uppercase tracking-wide">Loaded Language</p>
                <div className="flex flex-wrap gap-2">
                  {result.loaded_language.map((w) => (
                    <span key={w} className="badge bg-amber-500/10 text-amber-300 font-mono">{w}</span>
                  ))}
                </div>
              </div>
            )}

            {result.missing_context && (
              <div className="bg-white/5 rounded-xl p-3 mb-4">
                <p className="text-xs text-muted mb-1 uppercase tracking-wide">Missing Context</p>
                <p className="text-sm text-slate-300">{result.missing_context}</p>
              </div>
            )}
          </div>

          {/* Neutral rewrite */}
          {result.neutral_rewrite && (
            <div className="card border-green-500/20">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle size={14} className="text-green-400" />
                <span className="text-xs font-semibold text-green-400 uppercase tracking-wide">Neutral Rewrite</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{result.neutral_rewrite}</p>
            </div>
          )}

          {/* CTA to Policy */}
          <button
            className="btn-ghost w-full flex items-center justify-center gap-2"
            onClick={handlePolicy}
          >
            Recommend a Policy for this bias
            <ArrowRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
