"use client";

import { useState } from "react";
import { purgeVault } from "@/actions/vault";
import { useSentimentStore } from "@/store/useSentimentStore";
import { motion } from "framer-motion";
import { Settings, Trash2, AlertTriangle, Database, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function SystemConfigPage() {
  const [isPurging, setIsPurging] = useState(false);
  const clearHistory = useSentimentStore((state) => state.clearHistory);
  const history = useSentimentStore((state) => state.history);
  const router = useRouter();

  // --- THE NUKE SEQUENCE ---
  const handlePurgeDatabase = async () => {
    // Prevent accidental double-clicks
    if (isPurging) return;
    
    // Safety check
    const confirmed = window.confirm(
      "WARNING: This will permanently delete all records from the database. This action cannot be undone. Proceed?"
    );
    if (!confirmed) return;

    setIsPurging(true);
    const toastId = toast.loading("Initiating core database purge...");

    try {
      // 1. Send the kill command to the SQLite Database
      const result = await purgeVault();
      
      // 2. If the database wipe was successful, clear the browser RAM (Zustand)
      if (result.success) {
        clearHistory();
        toast.success(`Memory Banks purged. ${result.count} records destroyed.`, { id: toastId });
        
        // 3. Force Next.js to refresh the current route so cache is cleared
        router.refresh();
      }
    } catch (error) {
      console.error("Purge failed:", error);
      toast.error("Critical failure: Could not purge database.", { id: toastId });
    } finally {
      setIsPurging(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 mt-6 pb-20 px-4">
      
      {/* HEADER */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }} 
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 bg-zinc-900/50 p-6 rounded-xl border border-zinc-800/80 shadow-lg"
      >
        <Settings className="text-zinc-400 w-6 h-6" />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            System Configuration
          </h1>
          <p className="text-zinc-500 mt-1 text-sm">
            Manage your local database, neural engine settings, and security.
          </p>
        </div>
      </motion.div>

      {/* DANGER ZONE */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.1 }}
        className="bg-red-950/20 border border-red-900/50 rounded-xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2 text-red-500 mb-4 border-b border-red-900/30 pb-4">
          <AlertTriangle className="w-5 h-5" />
          <h2 className="text-lg font-medium tracking-tight">Danger Zone</h2>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-950/50 p-4 rounded-lg border border-red-900/20">
          <div>
            <h3 className="text-zinc-200 font-medium flex items-center gap-2">
              <Database className="w-4 h-4 text-zinc-500" /> Purge Memory Banks
            </h3>
            <p className="text-zinc-500 text-sm mt-1 max-w-xl">
              Permanently delete all ingested telemetry, sentiment analysis, and saved metrics from the local SQLite database. 
              <span className="block mt-1 text-red-400/80 font-mono text-xs">
                CURRENT_RECORDS_IN_RAM: {history.length}
              </span>
            </p>
          </div>

          <button
            onClick={handlePurgeDatabase}
            disabled={isPurging || history.length === 0}
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors border border-red-500/20 whitespace-nowrap"
          >
            {isPurging ? (
              <span className="animate-pulse flex items-center gap-2">
                <ShieldAlert className="w-4 h-4" /> PURGING...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Trash2 className="w-4 h-4" /> Purge Database
              </span>
            )}
          </button>
        </div>
      </motion.div>

    </div>
  );
}