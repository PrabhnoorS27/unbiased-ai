import React, { useState, useEffect } from "react";
import { database } from "../firebase";
import { ref, onValue, off } from "firebase/database";
import { analyzeBias } from "../api";
import { Radio, RefreshCw, Loader } from "lucide-react";

const SAMPLE_HEADLINES = [
  "Government Announces Sweeping Immigration Crackdown",
  "Scientists Warn of Imminent Climate Catastrophe",
  "New Study Shows Tax Cuts Benefit Wealthy Elite",
  "Protesters Clash With Police Over Controversial Bill",
  "Tech Giants Accused of Silencing Conservative Voices",
];

const BIAS_COLORS = {
  political: "bg-red-500/20 text-red-400 border-red-500/20",
  racial: "bg-orange-500/20 text-orange-400 border-orange-500/20",
  gender: "bg-pink-500/20 text-pink-400 border-pink-500/20",
  economic: "bg-yellow-500/20 text-yellow-400 border-yellow-500/20",
  none: "bg-green-500/20 text-green-400 border-green-500/20",
};

function NewsCard({ item }) {
  const biasClass = BIAS_COLORS[item.bias_type] || BIAS_COLORS.none;
  return (
    <div className={`card border ${biasClass} transition-all duration-300`}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <p className="text-sm font-medium text-white leading-snug">{item.text}</p>
        <span className={`badge shrink-0 ${biasClass}`}>{item.bias_type?.toUpperCase()}</span>
      </div>
      <div className="flex items-center gap-4 text-xs text-muted">
        <span>Severity: <span className="text-white font-mono">{item.severity}/10</span></span>
        <span>Objectivity: <span className="text-white font-mono">{item.objectivity_score}/10</span></span>
      </div>
      {item.summary && <p className="text-xs text-muted mt-2 leading-relaxed">{item.summary}</p>}
    </div>
  );
}

export default function RealtimeNewsFeed() {
  const [feed, setFeed] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [liveMode, setLiveMode] = useState(false);

  
  useEffect(() => {
    if (!liveMode) return;
    const feedRef = ref(database, "/news_feed");
    const handler = onValue(feedRef, (snap) => {
      const data = snap.val();
      if (data) {
        const items = Object.values(data).reverse().slice(0, 30);
        setFeed(items);
      }
    });
    return () => off(feedRef, "value", handler);
  }, [liveMode]);

  const handleScan = async () => {
    setScanning(true);
    const results = [];
    for (const headline of SAMPLE_HEADLINES) {
      try {
        const analysis = await analyzeBias(headline);
        results.push({ text: headline, ...analysis });
      } catch (_) {
        results.push({ text: headline, bias_type: "error", severity: 0, objectivity_score: 0 });
      }
    }
    setFeed((prev) => [...results, ...prev]);
    setScanning(false);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-bold text-white">Realtime News Feed</h1>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${liveMode ? "bg-green-400 animate-pulse" : "bg-muted"}`} />
          <span className="text-xs text-muted">{liveMode ? "Live" : "Offline"}</span>
        </div>
      </div>
      <p className="text-muted text-sm mb-6">
        Headlines are scored for bias via Gemini. Toggle Live Mode to stream from Firebase Realtime DB.
      </p>

      <div className="flex flex-wrap gap-3 mb-6">
        <button
          className="btn-primary flex items-center gap-2"
          onClick={handleScan}
          disabled={scanning}
        >
          {scanning ? <Loader size={14} className="animate-spin" /> : <RefreshCw size={14} />}
          {scanning ? "Scanning..." : "Scan Sample Headlines"}
        </button>
        <button
          className={`btn-ghost flex items-center gap-2 ${liveMode ? "border-green-500/50 text-green-400" : ""}`}
          onClick={() => setLiveMode((v) => !v)}
        >
          <Radio size={14} />
          {liveMode ? "Disable Live Mode" : "Enable Live Mode"}
        </button>
      </div>

      {feed.length === 0 && !scanning && (
        <div className="card text-center py-12 text-muted">
          <Radio size={28} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No items yet. Click "Scan Sample Headlines" to start.</p>
        </div>
      )}

      <div className="space-y-3">
        {feed.map((item, i) => (
          <NewsCard key={i} item={item} />
        ))}
      </div>
    </div>
  );
}
