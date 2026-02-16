"use client";

import { useEffect, useState, useMemo } from "react";
import { getVaultData } from "@/actions/vault";
import { generateMissionReport } from "@/utils/generateReport";
import { useSentimentStore } from "@/store/useSentimentStore";
import { motion, Variants } from "framer-motion";
import { 
  Activity, Filter, DownloadCloud, BrainCircuit, Database, 
  Info, TrendingUp, TrendingDown, Minus, Sparkles, Radio, MessageSquare 
} from "lucide-react";
import { toast } from "sonner";
import { NeuralHeatmap } from "@/components/neural-heatmap";
import { NeuralGraph } from "@/components/neural-graph"; 

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function DashboardPage() {
  const [data, setData] = useState<any[]>([]);
  const [selectedBank, setSelectedBank] = useState<string>("All Banks");
  const [isLoading, setIsLoading] = useState(true);
  const setHistory = useSentimentStore((state: any) => state.setHistory);

  useEffect(() => {
    async function loadVault() {
      try {
        const vaultData = await getVaultData();
        setData(vaultData);
      } catch (error) {
        toast.error("Database connection failed.");
      } finally {
        setIsLoading(false);
      }
    }
    loadVault();
  }, []);

  const uniqueBanks = useMemo(() => ["All Banks", ...Array.from(new Set(data.map(item => item.bank).filter(Boolean)))], [data]);
  const filteredData = useMemo(() => selectedBank === "All Banks" ? data : data.filter(item => item.bank === selectedBank), [data, selectedBank]);

  useEffect(() => { if (setHistory) setHistory(filteredData); }, [filteredData, setHistory]);

  const stats = useMemo(() => {
    const total = filteredData.length;
    if (total === 0) return { averageScore: 0, pos: 0, neu: 0, neg: 0 };
    let posCount = 0, neuCount = 0, negCount = 0, totalScore = 0;
    filteredData.forEach(item => {
      totalScore += item.score;
      if (item.score > 0.1) posCount++;
      else if (item.score < -0.1) negCount++;
      else neuCount++;
    });
    return {
      averageScore: (totalScore / total) * 100,
      pos: Math.round((posCount / total) * 100),
      neu: Math.round((neuCount / total) * 100),
      neg: Math.round((negCount / total) * 100),
    };
  }, [filteredData]);

  const aiInsight = useMemo(() => {
    if (filteredData.length === 0) return "Awaiting telemetry to generate insights.";
    if (stats.averageScore > 25) return "System Nominal: Sentiment is highly positive. Current user experience parameters are optimal.";
    if (stats.averageScore < -25) return "Critical Alert: Overall sentiment has dropped into severe negative territory. Immediate review advised.";
    if (stats.neg > 40) return "Warning: While overall score is stable, a high volume of negative friction is present in recent logs.";
    return "System Stable: User sentiment is currently neutral. Monitoring for emerging trends and anomalies.";
  }, [stats, filteredData.length]);

  const recentLogs = useMemo(() => [...filteredData].reverse().slice(0, 5), [filteredData]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-emerald-600 dark:text-emerald-500/50 font-mono text-sm gap-4">
        <Activity className="w-8 h-8 animate-pulse" />
        INITIALIZING_NEURAL_UPLINK...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 mt-6 pb-20 px-4">
      
      {/* HEADER */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 dark:bg-zinc-900/50 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800/80 backdrop-blur-xl shadow-sm dark:shadow-lg transition-colors"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 flex items-center gap-3">
            <BrainCircuit className="text-emerald-500 dark:text-emerald-400 w-7 h-7" /> 
            System Overview
          </h1>
          <p className="text-slate-500 dark:text-zinc-400 mt-1 text-sm max-w-xl">
            High-level sentiment analysis and keyword extraction for <span className="text-slate-700 dark:text-zinc-200 font-medium">{selectedBank}</span>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex items-center bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 hover:border-slate-300 dark:hover:border-zinc-500 rounded-xl px-3 py-2 transition-colors group cursor-pointer shadow-inner dark:shadow-none">
            <Filter className="w-4 h-4 text-slate-400 dark:text-zinc-400 mr-2 group-hover:text-emerald-500 transition-colors" />
            <select
              value={selectedBank}
              onChange={(e) => setSelectedBank(e.target.value)}
              className="bg-transparent border-none text-sm font-medium text-slate-700 dark:text-zinc-200 focus:outline-none focus:ring-0 cursor-pointer appearance-none pr-8"
            >
              {uniqueBanks.map((bank) => (
                <option key={bank} value={bank} className="bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-200">{bank}</option>
              ))}
            </select>
          </div>
          <button
            onClick={() => generateMissionReport(filteredData)}
            disabled={filteredData.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 font-semibold rounded-xl disabled:opacity-50 transition-all hover:scale-105 active:scale-95 text-sm shadow-md"
          >
            <DownloadCloud className="w-4 h-4" /> Export
          </button>
        </div>
      </motion.div>

      {/* AI BRIEFING */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
        className="bg-purple-50 dark:bg-zinc-900/80 border border-purple-200 dark:border-purple-500/20 p-4 rounded-xl flex items-center gap-4 shadow-sm dark:shadow-inner transition-colors"
      >
        <div className="bg-purple-100 dark:bg-purple-500/20 p-2 rounded-lg">
          <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
        </div>
        <div>
          <p className="text-xs font-mono text-purple-600 dark:text-purple-400 mb-0.5 uppercase tracking-wider">AI Executive Brief</p>
          <p className="text-sm font-medium text-slate-800 dark:text-zinc-200">{aiInsight}</p>
        </div>
      </motion.div>

      {/* STATS GRID */}
      <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Records */}
        <motion.div variants={itemVariants} whileHover={{ y: -4 }} className="bg-white dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800/80 p-6 rounded-2xl relative overflow-hidden shadow-sm dark:shadow-none transition-colors group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 dark:bg-blue-500/5 rounded-bl-full transition-transform group-hover:scale-110" />
          <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400 mb-4">
            <Database className="w-5 h-5 text-blue-500 dark:text-blue-400" /> 
            <span className="text-sm font-semibold tracking-wide uppercase">Analyzed Records</span>
          </div>
          <div className="text-4xl font-bold text-slate-900 dark:text-zinc-100 tracking-tight">{filteredData.length}</div>
          <p className="text-xs text-slate-400 dark:text-zinc-500 mt-2 flex items-center gap-1"><Info className="w-3 h-3" /> Total logs processed in this bank.</p>
        </motion.div>

        {/* Net Sentiment */}
        <motion.div variants={itemVariants} whileHover={{ y: -4 }} className="bg-white dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800/80 p-6 rounded-2xl relative overflow-hidden shadow-sm dark:shadow-none transition-colors group">
          <div className={`absolute top-0 right-0 w-24 h-24 rounded-bl-full transition-transform group-hover:scale-110 ${stats.averageScore > 0 ? 'bg-emerald-50 dark:bg-emerald-500/5' : stats.averageScore < 0 ? 'bg-red-50 dark:bg-red-500/5' : 'bg-slate-50 dark:bg-zinc-500/5'}`} />
          <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400 mb-4">
            <Activity className={`w-5 h-5 ${stats.averageScore > 0 ? 'text-emerald-500 dark:text-emerald-400' : stats.averageScore < 0 ? 'text-red-500 dark:text-red-400' : 'text-slate-400 dark:text-zinc-400'}`} /> 
            <span className="text-sm font-semibold tracking-wide uppercase">Net Sentiment</span>
          </div>
          <div className={`text-4xl font-bold tracking-tight ${stats.averageScore > 0 ? 'text-emerald-600 dark:text-emerald-400' : stats.averageScore < 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-zinc-100'}`}>
            {stats.averageScore > 0 ? '+' : ''}{stats.averageScore.toFixed(1)}%
          </div>
          <p className="text-xs text-slate-400 dark:text-zinc-500 mt-2 flex items-center gap-1"><Info className="w-3 h-3" /> Overall emotional tone (-100% to +100%).</p>
        </motion.div>

        {/* Breakdown */}
        <motion.div variants={itemVariants} whileHover={{ y: -4 }} className="bg-white dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800/80 p-6 rounded-2xl relative overflow-hidden shadow-sm dark:shadow-none transition-colors flex flex-col justify-between">
          <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400 mb-4">
            <Filter className="w-5 h-5 text-purple-500 dark:text-purple-400" /> 
            <span className="text-sm font-semibold tracking-wide uppercase">Sentiment Breakdown</span>
          </div>
          <div className="flex-1 flex flex-col justify-center">
            <div className="w-full h-3 bg-slate-100 dark:bg-zinc-950 rounded-full overflow-hidden flex mb-3 border border-slate-200 dark:border-zinc-800 shadow-inner dark:shadow-none">
              <motion.div initial={{ width: 0 }} animate={{ width: `${stats.pos}%` }} transition={{ duration: 1 }} className="h-full bg-emerald-500" />
              <motion.div initial={{ width: 0 }} animate={{ width: `${stats.neu}%` }} transition={{ duration: 1 }} className="h-full bg-slate-400 dark:bg-zinc-600" />
              <motion.div initial={{ width: 0 }} animate={{ width: `${stats.neg}%` }} transition={{ duration: 1 }} className="h-full bg-red-500" />
            </div>
            <div className="flex justify-between text-xs font-medium">
              <div className="flex flex-col items-start"><span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1"><TrendingUp className="w-3 h-3"/> Positive</span><span className="text-slate-600 dark:text-zinc-300">{stats.pos}%</span></div>
              <div className="flex flex-col items-center"><span className="text-slate-500 dark:text-zinc-400 flex items-center gap-1"><Minus className="w-3 h-3"/> Neutral</span><span className="text-slate-600 dark:text-zinc-300">{stats.neu}%</span></div>
              <div className="flex flex-col items-end"><span className="text-red-600 dark:text-red-400 flex items-center gap-1"><TrendingDown className="w-3 h-3"/> Negative</span><span className="text-slate-600 dark:text-zinc-300">{stats.neg}%</span></div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* VISUALIZATION GRID */}
      <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={itemVariants} className="bg-white dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-1 flex flex-col h-[500px] shadow-sm dark:shadow-lg transition-colors">
          <div className="p-5 pb-3 border-b border-slate-100 dark:border-zinc-800/50">
            <h2 className="text-sm font-bold text-slate-800 dark:text-zinc-200 uppercase tracking-wider mb-1">Keyword Correlation Graph</h2>
            <p className="text-xs text-slate-500 dark:text-zinc-500">Visualizing how specific terms map to positive and negative sentiment.</p>
          </div>
          <div className="w-full flex-1 bg-slate-50 dark:bg-zinc-950/50 rounded-b-xl overflow-hidden relative border-t border-slate-100 dark:border-transparent">
            <NeuralGraph />
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-white dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800/80 rounded-2xl p-1 flex flex-col h-[500px] shadow-sm dark:shadow-lg transition-colors">
          <div className="p-5 pb-3 border-b border-slate-100 dark:border-zinc-800/50">
            <h2 className="text-sm font-bold text-slate-800 dark:text-zinc-200 uppercase tracking-wider mb-1">Trending Topics Heatmap</h2>
            <p className="text-xs text-slate-500 dark:text-zinc-500">The most frequently mentioned keywords and their emotional impact.</p>
          </div>
          <div className="w-full flex-1 bg-slate-50 dark:bg-zinc-950/50 rounded-b-xl overflow-hidden relative flex items-center justify-center p-4 border-t border-slate-100 dark:border-transparent">
            <NeuralHeatmap />
          </div>
        </motion.div>
      </motion.div>

      {/* LIVE TELEMETRY STREAM */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-white dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800/80 rounded-2xl overflow-hidden shadow-sm dark:shadow-lg transition-colors">
        <div className="p-5 border-b border-slate-200 dark:border-zinc-800/50 flex items-center justify-between bg-slate-50 dark:bg-zinc-950/50">
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-zinc-200 uppercase tracking-wider flex items-center gap-2">
              <Radio className="w-4 h-4 text-cyan-500 dark:text-cyan-400" /> Live Telemetry Stream
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span></span>
            <span className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 uppercase tracking-widest">Live</span>
          </div>
        </div>
        
        <div className="divide-y divide-slate-100 dark:divide-zinc-800/50">
          {recentLogs.length === 0 ? (
            <div className="p-8 text-center text-slate-400 dark:text-zinc-500 text-sm font-mono">NO_DATA_AVAILABLE</div>
          ) : (
            recentLogs.map((log, index) => (
              <div key={index} className="p-4 hover:bg-slate-50 dark:hover:bg-zinc-800/30 transition-colors flex items-start gap-4">
                <div className={`mt-1 p-2 rounded-lg ${log.score > 0 ? 'bg-emerald-100 dark:bg-emerald-500/10' : log.score < 0 ? 'bg-red-100 dark:bg-red-500/10' : 'bg-slate-200 dark:bg-zinc-500/10'}`}>
                  <MessageSquare className={`w-4 h-4 ${log.score > 0 ? 'text-emerald-600 dark:text-emerald-400' : log.score < 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-zinc-400'}`} />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed line-clamp-2">"{log.text}"</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-[10px] font-mono bg-slate-100 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 px-2 py-0.5 rounded text-slate-500 dark:text-zinc-400">
                      {log.keywords}
                    </span>
                    <span className={`text-[10px] font-mono font-bold ${log.score > 0 ? 'text-emerald-600 dark:text-emerald-400' : log.score < 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-zinc-400'}`}>
                      {(log.score * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </motion.div>

    </div>
  );
}