import React, { useState } from "react";
import { analyzeDebate } from "../api";
import { Handshake, Loader, AlertTriangle } from "lucide-react";

export default function CommonGround() {
  const [posA, setPosA] = useState("");
  const [posB, setPosB] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFind = async () => {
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
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-1">Common Ground Finder</h1>
      <p className="text-muted text-sm mb-6">
        Enter two opposing viewpoints. The AI strips away rhetoric and surfaces what both sides actually share.
      </p>

      <div className="card mb-4 space-y-4">
        <div>
          <label className="text-xs text-muted uppercase tracking-wide mb-1.5 block">Side A</label>
          <textarea
            className="input min-h-[90px] resize-y text-sm"
            placeholder='e.g. "Stricter gun laws are essential to stop violence"'
            value={posA}
            onChange={(e) => setPosA(e.target.value)}
          />
        </div>
        <div>
          <label className="text-xs text-muted uppercase tracking-wide mb-1.5 block">Side B</label>
          <textarea
            className="input min-h-[90px] resize-y text-sm"
            placeholder='e.g. "Gun rights are fundamental and restrictions punish law-abiding citizens"'
            value={posB}
            onChange={(e) => setPosB(e.target.value)}
          />
        </div>
        <button
          className="btn-primary flex items-center gap-2"
          onClick={handleFind}
          disabled={loading || !posA.trim() || !posB.trim()}
        >
          {loading ? <Loader size={14} className="animate-spin" /> : <Handshake size={14} />}
          {loading ? "Finding Common Ground..." : "Find Common Ground"}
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
          {result.common_ground?.length > 0 && (
            <div className="card border-teal-500/20">
              <p className="text-xs font-semibold text-teal-400 uppercase tracking-wide mb-4">Shared Values</p>
              <div className="grid gap-3">
                {result.common_ground.map((g, i) => (
                  <div key={i} className="bg-teal-500/5 border border-teal-500/20 rounded-xl p-3 flex items-center gap-3">
                    <span className="text-teal-400 text-lg">✓</span>
                    <p className="text-sm text-slate-200">{g}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.synthesis && (
            <div className="card">
              <p className="text-xs text-muted uppercase tracking-wide mb-2">Bridge Statement</p>
              <p className="text-sm text-slate-200 leading-relaxed italic">"{result.synthesis}"</p>
            </div>
          )}

          {/* Show what each side got wrong */}
          <div className="grid md:grid-cols-2 gap-4">
            {["position_a_analysis", "position_b_analysis"].map((key, idx) => {
              const side = result[key];
              if (!side?.missing_context) return null;
              return (
                <div key={key} className="card">
                  <p className="text-xs text-muted mb-2">What {idx === 0 ? "Side A" : "Side B"} ignored</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{side.missing_context}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
