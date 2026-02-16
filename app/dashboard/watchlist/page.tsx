"use client";

import { useState } from "react";
import { Eye, Plus, ShieldAlert, Crosshair, RefreshCw, Trash2 } from "lucide-react";
import { useSentimentStore } from "@/store/useSentimentStore";

export default function WatchlistPage() {
  const [targetUrl, setTargetUrl] = useState("");
  const [loading, setLoading] = useState(false);
  // Using local state for the watchlist for now. In a full production app, this goes to a database.
  const [targets, setTargets] = useState([
    { id: 1, url: "https://techcrunch.com", status: "Active", lastScan: "10 mins ago", threatLevel: "Low" },
    { id: 2, url: "https://reddit.com/r/artificial", status: "Monitoring", lastScan: "1 hour ago", threatLevel: "Medium" }
  ]);

  const addTarget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUrl) return;
    
    setTargets([{ 
        id: Date.now(), 
        url: targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`, 
        status: "Pending", 
        lastScan: "Never", 
        threatLevel: "Unknown" 
    }, ...targets]);
    
    setTargetUrl("");
  };

  const removeTarget = (id: number) => {
    setTargets(targets.filter(t => t.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-5xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Eye className="text-indigo-500 w-8 h-8" /> Shadow Monitor
        </h1>
        <p className="text-zinc-400 font-mono text-sm mt-1">Autonomous target acquisition and surveillance.</p>
      </div>

      {/* Add Target Input */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <form onSubmit={addTarget} className="flex gap-4">
            <div className="relative flex-1">
                <Crosshair className="absolute left-3 top-3.5 w-5 h-5 text-zinc-500" />
                <input 
                    type="text" 
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="Enter target URL to monitor (e.g., competitor-site.com)"
                    className="w-full bg-black/50 border border-white/10 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition font-mono text-sm"
                />
            </div>
            <button 
                type="submit"
                disabled={!targetUrl}
                className="px-6 py-3 bg-white text-black hover:bg-zinc-200 font-bold rounded-lg transition disabled:opacity-50 flex items-center gap-2"
            >
                <Plus className="w-4 h-4" /> ADD TARGET
            </button>
        </form>
      </div>

      {/* Target Grid */}
      <div className="grid gap-4">
        {targets.map((target) => (
          <div key={target.id} className="p-5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-indigo-500/30 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition group">
            
            <div className="flex items-center gap-4">
                <div className="p-3 bg-black/50 rounded-lg border border-white/5">
                    <ShieldAlert className={`w-5 h-5 ${
                        target.threatLevel === 'Low' ? 'text-emerald-500' : 
                        target.threatLevel === 'Medium' ? 'text-yellow-500' : 'text-zinc-500'
                    }`} />
                </div>
                <div>
                    <p className="text-white font-mono text-sm font-bold">{target.url}</p>
                    <p className="text-xs text-zinc-500 mt-1 flex items-center gap-2">
                        <RefreshCw className="w-3 h-3" /> Last Scan: {target.lastScan}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <span className={`px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded border ${
                    target.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                    target.status === 'Monitoring' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                    'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
                }`}>
                    {target.status}
                </span>
                
                <button 
                    onClick={() => removeTarget(target.id)}
                    className="p-2 text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}