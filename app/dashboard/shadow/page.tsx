"use client";

import { useState } from "react";
import { getKeywordSurveillance } from "@/actions/shadow";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, Search, TrendingUp, TrendingDown, Target, Loader2, X, Plus } from "lucide-react";
import { toast } from "sonner";

export default function ShadowMonitorPage() {
  const [targetWord, setTargetWord] = useState("");
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  const handleAddTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetWord.trim()) return;
    if (watchlist.find(item => item.word.toLowerCase() === targetWord.toLowerCase())) { toast.error("Target already being monitored."); return; }

    setIsScanning(true);
    try {
      const report = await getKeywordSurveillance(targetWord.trim());
      setWatchlist([{ word: targetWord.trim(), ...report }, ...watchlist]);
      setTargetWord(""); toast.success(`Surveillance established for [${targetWord}]`);
    } catch (error) { toast.error("Failed to connect to Shadow Nodes."); } 
    finally { setIsScanning(false); }
  };

  const removeTarget = (word: string) => setWatchlist(watchlist.filter(item => item.word !== word));

  return (
    <div className="max-w-6xl mx-auto space-y-6 mt-6 pb-20 px-4 font-sans">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 dark:bg-zinc-900/50 p-6 rounded-xl border border-slate-200 dark:border-zinc-800/80 shadow-sm dark:shadow-lg backdrop-blur-xl transition-colors">
        <div className="flex items-center gap-3">
          <Eye className="text-purple-600 dark:text-purple-400 w-6 h-6" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-zinc-100">Shadow Monitor</h1>
            <p className="text-slate-500 dark:text-zinc-500 mt-1 text-sm">Real-time keyword surveillance and competitor tracking.</p>
          </div>
        </div>
        <form onSubmit={handleAddTarget} className="relative flex items-center gap-2">
          <div className="relative">
            <Target className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 dark:text-zinc-500" />
            <input type="text" placeholder="Enter surveillance target..." value={targetWord} onChange={(e) => setTargetWord(e.target.value)} className="bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 rounded-lg py-2 pl-9 pr-4 text-sm text-slate-900 dark:text-zinc-200 focus:outline-none focus:border-purple-500/50 w-64 font-mono shadow-inner dark:shadow-none" />
          </div>
          <button type="submit" disabled={isScanning} className="p-2 bg-purple-50 dark:bg-purple-500/10 hover:bg-purple-100 dark:hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 rounded-lg border border-purple-200 dark:border-purple-500/20 transition-colors">
            {isScanning ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
          </button>
        </form>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence>
          {watchlist.length === 0 ? (
            <div className="col-span-full h-64 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-zinc-800 rounded-xl bg-slate-50 dark:bg-zinc-900/10">
              <Search className="w-8 h-8 text-slate-300 dark:text-zinc-700 mb-2" />
              <p className="text-slate-400 dark:text-zinc-500 font-mono text-xs uppercase tracking-widest">No_Active_Targets</p>
            </div>
          ) : (
            watchlist.map((item) => (
              <motion.div key={item.word} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800 p-5 rounded-xl flex flex-col gap-4 relative group shadow-sm dark:shadow-none transition-colors">
                <button onClick={() => removeTarget(item.word)} className="absolute top-4 right-4 text-slate-400 dark:text-zinc-600 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-50 dark:bg-purple-500/10 rounded-lg"><Target className="w-4 h-4 text-purple-600 dark:text-purple-400" /></div>
                    <h3 className="text-slate-900 dark:text-zinc-100 font-bold font-mono uppercase tracking-tighter">{item.word}</h3>
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-mono ${item.averageScore > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                    {item.averageScore > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {item.averageScore.toFixed(1)}%
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div className="bg-slate-50 dark:bg-zinc-950 p-3 rounded-lg border border-slate-100 dark:border-zinc-800/50">
                    <p className="text-[10px] text-slate-500 dark:text-zinc-500 font-mono uppercase mb-1">Occurrences</p>
                    <p className="text-lg font-bold text-slate-800 dark:text-zinc-200">{item.count}</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-zinc-950 p-3 rounded-lg border border-slate-100 dark:border-zinc-800/50">
                    <p className="text-[10px] text-slate-500 dark:text-zinc-500 font-mono uppercase mb-1">Net_Impact</p>
                    <p className={`text-lg font-bold ${item.averageScore > 0 ? 'text-emerald-600 dark:text-emerald-500' : 'text-red-600 dark:text-red-500'}`}>{item.averageScore > 0 ? 'Positive' : 'Negative'}</p>
                  </div>
                </div>
                <div className="space-y-2 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                  <p className="text-[10px] text-slate-400 dark:text-zinc-600 font-mono uppercase sticky top-0 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm py-1">Recent_Telemetry</p>
                  {item.timeline.slice(-3).reverse().map((log: any, i: number) => (
                    <div key={i} className="text-[11px] text-slate-600 dark:text-zinc-400 border-l border-slate-200 dark:border-zinc-800 pl-3 py-1">
                      <span className="text-slate-400 dark:text-zinc-600 block">{log.timestamp}</span>
                      {log.text}
                    </div>
                  ))}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}