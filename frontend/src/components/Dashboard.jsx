import React from "react";
import { Link } from "react-router-dom";
import {
  Search, FileText, Swords, Landmark, Radio, Handshake,
} from "lucide-react";

const modules = [
  {
    to: "/bias",
    icon: Search,
    title: "Bias Decoder",
    desc: "Paste any headline or article and get an objectivity score, framing breakdown, and a neutral rewrite.",
    color: "text-sky-400",
    bg: "bg-sky-400/10",
  },
  {
    to: "/audit",
    icon: FileText,
    title: "Audit Log Analyzer",
    desc: "Upload CSV/JSON decision logs to detect discriminatory patterns using disparate impact analysis.",
    color: "text-purple-400",
    bg: "bg-purple-400/10",
  },
  {
    to: "/debate",
    icon: Swords,
    title: "Debate Arena",
    desc: "Input two opposing positions. AI finds factual distortions and the strongest counter-argument to each.",
    color: "text-rose-400",
    bg: "bg-rose-400/10",
  },
  {
    to: "/policy",
    icon: Landmark,
    title: "Policy Recommender",
    desc: "After decoding bias, get ethical policy recommendations backed by historical precedent.",
    color: "text-amber-400",
    bg: "bg-amber-400/10",
  },
  {
    to: "/news",
    icon: Radio,
    title: "Realtime News Feed",
    desc: "Live news articles streamed from Firebase, continuously scored for bias by Gemini.",
    color: "text-green-400",
    bg: "bg-green-400/10",
  },
  {
    to: "/common-ground",
    icon: Handshake,
    title: "Common Ground",
    desc: "Strip away rhetoric and extract the shared values that opposing sides actually agree on.",
    color: "text-teal-400",
    bg: "bg-teal-400/10",
  },
];

export default function Dashboard() {
  return (
    <div>
      {/* Hero */}
      <div className="text-center mb-12 pt-4">
        <p className="text-xs font-mono uppercase tracking-widest text-accent mb-3">
          Powered by Gemini + Vertex AI
        </p>
        <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-4">
          Unbiased AI Toolkit
        </h1>
        <p className="text-muted text-lg max-w-xl mx-auto">
          Cut through spin, propaganda, and algorithmic bias. Decode framing, audit decisions, find common ground.
        </p>
      </div>

      {/* Module grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map(({ to, icon: Icon, title, desc, color, bg }) => (
          <Link key={to} to={to} className="card group hover:border-white/20 transition-all duration-200 hover:-translate-y-0.5">
            <div className={`${bg} w-10 h-10 rounded-xl flex items-center justify-center mb-4`}>
              <Icon size={20} className={color} />
            </div>
            <h2 className="font-semibold text-white mb-1.5">{title}</h2>
            <p className="text-sm text-muted leading-relaxed">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
