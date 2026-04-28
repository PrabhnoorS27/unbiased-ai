import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { recommendPolicy } from "../api";
import { Landmark, Loader, AlertTriangle, ExternalLink } from "lucide-react";

const BIAS_TYPES = ["political", "racial", "gender", "economic", "none"];

export default function PolicyRecommender() {
  const location = useLocation();
  const prefill = location.state || {};

  const [summary, setSummary] = useState(prefill.bias_summary || "");
  const [biasType, setBiasType] = useState(prefill.bias_type || "political");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  
  useEffect(() => {
    if (prefill.bias_summary && prefill.bias_type) {
      handleRecommend();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRecommend = async () => {
    if (!summary.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const data = await recommendPolicy(summary, biasType);
      setResult(data);
    } catch (e) {
      setError(e?.response?.data?.detail || "Recommendation failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-1">Policy Recommender</h1>
      <p className="text-muted text-sm mb-6">
        Describe the bias or problem context. Gemini will recommend an ethical policy backed by historical precedent.
      </p>

      <div className="card mb-4 space-y-4">
        <div>
          <label className="text-xs text-muted uppercase tracking-wide mb-1.5 block">Bias / Problem Summary</label>
          <textarea
            className="input min-h-[100px] resize-y text-sm"
            placeholder="e.g. News coverage systematically frames immigrants as economic burdens..."
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </div>
        <div>
          <label className="text-xs text-muted uppercase tracking-wide mb-1.5 block">Bias Type</label>
          <select
            className="input text-sm"
            value={biasType}
            onChange={(e) => setBiasType(e.target.value)}
          >
            {BIAS_TYPES.map((t) => (
              <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
            ))}
          </select>
        </div>
        <button
          className="btn-primary flex items-center gap-2"
          onClick={handleRecommend}
          disabled={loading || !summary.trim()}
        >
          {loading ? <Loader size={14} className="animate-spin" /> : <Landmark size={14} />}
          {loading ? "Generating..." : "Recommend Policy"}
        </button>
      </div>

      {error && (
        <div className="card border-red-500/30 flex items-start gap-3 mb-4">
          <AlertTriangle size={16} className="text-red-400 mt-0.5 shrink-0" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      {result && (
        <div className="space-y-4">
          {/* Header */}
          <div className="card">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <h2 className="text-lg font-semibold text-white">{result.policy_title}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="badge bg-accent/10 text-accent">
                    Confidence {result.confidence_score}/10
                  </span>
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{result.description}</p>
          </div>

          {/* Impact */}
          <div className="grid md:grid-cols-2 gap-4">
            {result.economic_impact && (
              <div className="card">
                <p className="text-xs text-muted uppercase tracking-wide mb-2">Economic Impact</p>
                <p className="text-sm text-slate-200">{result.economic_impact}</p>
              </div>
            )}
            {result.social_impact && (
              <div className="card">
                <p className="text-xs text-muted uppercase tracking-wide mb-2">Social Impact</p>
                <p className="text-sm text-slate-200">{result.social_impact}</p>
              </div>
            )}
          </div>

          {/* Historical precedents */}
          {result.historical_precedents?.length > 0 && (
            <div className="card">
              <p className="text-xs text-muted uppercase tracking-wide mb-3">Historical Precedents</p>
              <div className="space-y-3">
                {result.historical_precedents.map((p, i) => (
                  <div key={i} className="bg-white/5 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="badge bg-accent/10 text-accent font-mono">{p.year}</span>
                      <span className="text-xs font-semibold text-white">{p.country}</span>
                    </div>
                    <p className="text-xs text-slate-300">{p.outcome}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Risks */}
          {result.potential_risks?.length > 0 && (
            <div className="card border-amber-500/20">
              <p className="text-xs text-amber-400 uppercase tracking-wide mb-2">Potential Risks</p>
              <ul className="space-y-1">
                {result.potential_risks.map((r, i) => (
                  <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                    <span className="text-amber-400 mt-0.5">⚠</span>{r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Citations */}
          {result.citations?.length > 0 && (
            <div className="card">
              <p className="text-xs text-muted uppercase tracking-wide mb-2">Citations</p>
              <ul className="space-y-1">
                {result.citations.map((c, i) => (
                  <li key={i} className="text-xs text-slate-400 flex items-center gap-1.5">
                    <ExternalLink size={10} className="text-muted shrink-0" />{c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
