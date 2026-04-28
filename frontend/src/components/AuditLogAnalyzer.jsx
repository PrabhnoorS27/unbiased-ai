import React, { useState, useRef } from "react";
import { uploadAuditLog } from "../api";
import { FileText, Upload, Loader, AlertTriangle, ShieldAlert } from "lucide-react";

const RISK_COLORS = {
  low: "bg-green-500/10 text-green-400",
  medium: "bg-amber-500/10 text-amber-400",
  high: "bg-red-500/10 text-red-400",
};

export default function AuditLogAnalyzer() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef();

  const handleFile = (f) => {
    if (!f) return;
    const allowed = ["text/csv", "application/json"];
    if (!allowed.includes(f.type)) {
      setError("Only CSV or JSON files are supported.");
      return;
    }
    setError("");
    setFile(f);
    setResult(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const data = await uploadAuditLog(fd);
      setResult(data);
    } catch (e) {
      setError(e?.response?.data?.detail || "Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-1">Audit Log Analyzer</h1>
      <p className="text-muted text-sm mb-6">
        Upload a CSV or JSON decision log (hiring, lending, healthcare). Gemini detects discriminatory patterns using disparate impact analysis.
      </p>

      {/* Drop zone */}
      <div
        className={`card mb-4 border-2 border-dashed transition-colors duration-200 cursor-pointer text-center py-10 ${
          dragOver ? "border-accent bg-accent/5" : "border-white/10 hover:border-white/20"
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.json"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />
        <Upload size={28} className="mx-auto mb-3 text-muted" />
        {file ? (
          <div>
            <p className="text-white font-medium">{file.name}</p>
            <p className="text-xs text-muted mt-1">{(file.size / 1024).toFixed(1)} KB · {file.type}</p>
          </div>
        ) : (
          <div>
            <p className="text-slate-300 text-sm">Drop CSV or JSON here, or click to browse</p>
            <p className="text-xs text-muted mt-1">Supports hiring, lending, healthcare decision logs</p>
          </div>
        )}
      </div>

      <button
        className="btn-primary flex items-center gap-2 mb-6"
        onClick={handleUpload}
        disabled={loading || !file}
      >
        {loading ? <Loader size={14} className="animate-spin" /> : <FileText size={14} />}
        {loading ? "Analyzing..." : "Analyze for Bias"}
      </button>

      {error && (
        <div className="card border-red-500/30 flex items-start gap-3 mb-4">
          <AlertTriangle size={16} className="text-red-400 mt-0.5 shrink-0" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      {result && (
        <div className="space-y-4">
          {/* AI Analysis */}
          {result.ai_analysis && (
            <div className="card">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <ShieldAlert size={16} className="text-rose-400" />
                <span className="font-semibold text-white">AI Analysis</span>
                {result.ai_analysis.bias_detected !== undefined && (
                  <span className={`badge ${result.ai_analysis.bias_detected ? "bg-red-500/10 text-red-400" : "bg-green-500/10 text-green-400"}`}>
                    {result.ai_analysis.bias_detected ? "Bias Detected" : "No Bias Detected"}
                  </span>
                )}
                {result.ai_analysis.legal_risk && (
                  <span className={`badge ${RISK_COLORS[result.ai_analysis.legal_risk]}`}>
                    Legal Risk: {result.ai_analysis.legal_risk?.toUpperCase()}
                  </span>
                )}
              </div>

              {result.ai_analysis.plain_english_summary && (
                <p className="text-sm text-slate-200 leading-relaxed mb-4">
                  {result.ai_analysis.plain_english_summary}
                </p>
              )}

              {result.ai_analysis.affected_groups?.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-muted mb-2">Affected Groups</p>
                  <div className="flex flex-wrap gap-2">
                    {result.ai_analysis.affected_groups.map((g) => (
                      <span key={g} className="badge bg-rose-500/10 text-rose-300">{g}</span>
                    ))}
                  </div>
                </div>
              )}

              {result.ai_analysis.recommended_actions?.length > 0 && (
                <div>
                  <p className="text-xs text-muted mb-2">Recommended Actions</p>
                  <ul className="space-y-1.5">
                    {result.ai_analysis.recommended_actions.map((a, i) => (
                      <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                        <span className="text-accent mt-0.5">→</span>{a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Statistical summary */}
          {result.statistical_summary && (
            <div className="card">
              <p className="text-xs text-muted uppercase tracking-wide mb-2">Statistical Summary</p>
              <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap bg-white/5 rounded-lg p-3">
                {result.statistical_summary}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
