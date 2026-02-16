"use client";

import { useState } from "react";
import { purgeVault, saveToVault } from "@/actions/vault";
import { useSentimentStore } from "@/store/useSentimentStore";
import { motion } from "framer-motion";
import { Settings, Trash2, AlertTriangle, TestTube, Zap } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function SystemConfigPage() {
  const [isPurging, setIsPurging] = useState(false);
  const [isInjecting, setIsInjecting] = useState(false);
  const clearHistory = useSentimentStore((state) => state.clearHistory);
  const router = useRouter();

  const handlePurgeDatabase = async () => {
    if (isPurging) return;
    if (!window.confirm("WARNING: Permanently delete all records from the database? This cannot be undone.")) return;
    setIsPurging(true); const toastId = toast.loading("Initiating core database purge...");
    try { const result = await purgeVault(); if (result.success) { clearHistory(); toast.success(`Memory Banks purged. ${result.count} records destroyed.`, { id: toastId }); router.refresh(); } } 
    catch (error) { toast.error("Critical failure: Could not purge database.", { id: toastId }); } 
    finally { setIsPurging(false); }
  };

  const handleInjectSyntheticData = async () => {
    if (isInjecting) return;
    setIsInjecting(true); const toastId = toast.loading("Injecting synthetic telemetry...");
    try {
      const topics = ["Interface", "Latency", "Pricing", "Support", "Colors", "Security", "Mobile", "Desktop"];
      const promises = Array.from({ length: 25 }).map(() => {
        const score = Math.random() > 0.4 ? 0.2 + Math.random() * 0.8 : -0.2 - Math.random() * 0.8;
        return saveToVault({ text: `Synthetic user report regarding system.`, score, label: score > 0.1 ? "POSITIVE" : score < -0.1 ? "NEGATIVE" : "NEUTRAL", confidence: 0.7 + Math.random() * 0.2, keywords: topics[Math.floor(Math.random() * topics.length)], bank: "Simulation Bank" });
      });
      await Promise.all(promises); toast.success("Injection complete.", { id: toastId }); router.refresh();
    } catch (error) { toast.error("Failed to inject synthetic data.", { id: toastId }); } 
    finally { setIsInjecting(false); }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 mt-6 pb-20 px-4">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 bg-white/80 dark:bg-zinc-900/50 p-6 rounded-xl border border-slate-200 dark:border-zinc-800/80 shadow-sm dark:shadow-lg backdrop-blur-xl transition-colors">
        <Settings className="text-slate-400 dark:text-zinc-400 w-6 h-6" />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-zinc-100">System Configuration</h1>
          <p className="text-slate-500 dark:text-zinc-500 mt-1 text-sm">Manage local database and neural engine settings.</p>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800/80 rounded-xl p-6 space-y-4 shadow-sm dark:shadow-none transition-colors">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-4 border-b border-slate-100 dark:border-zinc-800/80 pb-4">
          <TestTube className="w-5 h-5" />
          <h2 className="text-lg font-medium tracking-tight text-slate-800 dark:text-zinc-200">Simulation Engine</h2>
        </div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50 dark:bg-zinc-950/50 p-4 rounded-lg border border-slate-100 dark:border-zinc-800/50">
          <p className="text-slate-500 dark:text-zinc-500 text-sm max-w-xl">Generate 25 synthetic sentiment reports directly to the database.</p>
          <button onClick={handleInjectSyntheticData} disabled={isInjecting} className="flex items-center gap-2 px-6 py-2.5 bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-500 font-medium rounded-lg border border-emerald-200 dark:border-emerald-500/20 transition-colors">
            <Zap className="w-4 h-4" /> {isInjecting ? "Injecting..." : "Inject Memory"}
          </button>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-xl p-6 transition-colors">
        <div className="flex items-center gap-2 text-red-600 dark:text-red-500 mb-4 border-b border-red-200 dark:border-red-900/30 pb-4">
          <AlertTriangle className="w-5 h-5" />
          <h2 className="text-lg font-medium tracking-tight">Danger Zone</h2>
        </div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/50 dark:bg-zinc-950/50 p-4 rounded-lg border border-red-200/50 dark:border-red-900/20">
          <p className="text-red-800/70 dark:text-zinc-500 text-sm">Permanently delete all ingested telemetry from the local SQLite database.</p>
          <button onClick={handlePurgeDatabase} disabled={isPurging} className="flex items-center gap-2 px-6 py-2.5 bg-white dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-600 dark:text-red-500 font-medium rounded-lg border border-red-200 dark:border-red-500/20 transition-colors shadow-sm dark:shadow-none">
            <Trash2 className="w-4 h-4" /> {isPurging ? "Purging..." : "Purge Database"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}