import React, { useState } from "react";
import { analyzeDebate } from "../api";
import { Swords, Loader, AlertTriangle, CheckCircle } from "lucide-react";

export default function DebateArena() {
  const [posA, setPosA] = useState("");
  const [posB, setPosB] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!posA.trim() || !posB.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const data = await analyzeDebate(posA, posB);
      setResult(data);
    } catch (e) {
      setError(e?.response?.data?.detail || "Analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-1">Debate Arena</h1>
      <p className="text-muted text-sm mb-6">
        Enter two opposing positions. Gemini finds factual distortions, emotional manipulation, and the strongest counter-argument to each.
      </p>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="card">
          <p className="text-xs font-semibold text-sky-400 uppercase tracking-wide mb-2">Position A</p>
          <textarea
            className="input min-h-[120px] resize-y text-xs font-mono"
            placeholder='e.g. "This policy will boost GDP and create jobs..."'
            value={posA}
            onChange={(e) => setPosA(e.target.value)}
          />
        </div>
        <div className="card">
          <p className="text-xs font-semibold text-rose-400 uppercase tracking-wide mb-2">Position B</p>
          <textarea
            className="input min-h-[120px] resize-y text-xs font-mono"
            placeholder='e.g. "This policy will harm low-income communities..."'
            value={posB}
            onChange={(e) => setPosB(e.target.value)}
          />
        </div>
      </div>

      <button
        className="btn-primary flex items-center gap-2 mb-6"
        onClick={handleAnalyze}
        disabled={loading || !posA.trim() || !posB.trim()}
      >
        {loading ? <Loader size={14} className="animate-spin" /> : <Swords size={14} />}
        {loading ? "Analyzing..." : "Analyze Debate"}
      </button>

      {error && (
        <div className="card border-red-500/30 flex items-start gap-3 mb-4">
          <AlertTriangle size={16} className="text-red-400 mt-0.5 shrink-0" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      {result && (
        <div className="space-y-4">
          {/* Side-by-side analysis */}
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { key: "position_a_analysis", label: "Position A", color: "text-sky-400", border: "border-sky-500/20" },
              { key: "position_b_analysis", label: "Position B", color: "text-rose-400", border: "border-rose-500/20" },
            ].map(({ key, label, color, border }) => {
              const side = result[key];
              if (!side) return null;
              return (
                <div key={key} className={`card ${border}`}>
                  <p className={`text-xs font-semibold uppercase tracking-wide mb-3 ${color}`}>{label}</p>

                  {side.factual_distortions?.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs text-muted mb-1.5">Factual Distortions</p>
                      <ul className="space-y-1">
                        {side.factual_distortions.map((d, i) => (
                          <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                            <span className="text-red-400 mt-0.5">•</span>{d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {side.emotional_manipulation?.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs text-muted mb-1.5">Emotional Manipulation</p>
                      <ul className="space-y-1">
                        {side.emotional_manipulation.map((m, i) => (
                          <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                            <span className="text-amber-400 mt-0.5">•</span>{m}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {side.missing_context && (
                    <div className="mb-3 bg-white/5 rounded-lg p-2.5">
                      <p className="text-xs text-muted mb-1">Missing Context</p>
                      <p className="text-xs text-slate-300">{side.missing_context}</p>
                    </div>
                  )}

                  {side.strongest_counter_argument && (
                    <div className="bg-white/5 rounded-lg p-2.5">
                      <p className="text-xs text-muted mb-1">Strongest Counter</p>
                      <p className="text-xs text-slate-200 leading-relaxed">{side.strongest_counter_argument}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Common ground */}
          {result.common_ground?.length > 0 && (
            <div className="card border-green-500/20">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle size={14} className="text-green-400" />
                <span className="text-xs font-semibold text-green-400 uppercase tracking-wide">Common Ground</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.common_ground.map((g, i) => (
                  <span key={i} className="badge bg-green-500/10 text-green-300">{g}</span>
                ))}
              </div>
            </div>
          )}

          {/* Synthesis */}
          {result.synthesis && (
            <div className="card">
              <p className="text-xs text-muted uppercase tracking-wide mb-2">Synthesis</p>
              <p className="text-sm text-slate-200 leading-relaxed">{result.synthesis}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
