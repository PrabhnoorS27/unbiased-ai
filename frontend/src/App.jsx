import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import BiasAnalyzer from "./components/BiasAnalyzer";
import AuditLogAnalyzer from "./components/AuditLogAnalyzer";
import DebateArena from "./components/DebateArena";
import PolicyRecommender from "./components/PolicyRecommender";
import RealtimeNewsFeed from "./components/RealtimeNewsFeed";
import CommonGround from "./components/CommonGround";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/bias" element={<BiasAnalyzer />} />
            <Route path="/audit" element={<AuditLogAnalyzer />} />
            <Route path="/debate" element={<DebateArena />} />
            <Route path="/policy" element={<PolicyRecommender />} />
            <Route path="/news" element={<RealtimeNewsFeed />} />
            <Route path="/common-ground" element={<CommonGround />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}