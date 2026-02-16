"use client";

import { useEffect, useState } from "react";
import { getVaultData, deleteScan } from "@/actions/vault";
import { motion } from "framer-motion";
import { Database, Search, Trash2, Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

export default function DataVaultPage() {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try { setIsLoading(true); const vaultData = await getVaultData(); setData(vaultData); } 
    catch (error) { toast.error("Failed to load vault data."); } 
    finally { setIsLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("WARNING: This will permanently delete this record. Proceed?")) return;
    try { setDeletingId(id); await deleteScan(id); toast.success("Record permanently deleted."); setData((prev) => prev.filter((item) => item.id !== id)); } 
    catch (error) { toast.error("Failed to delete record."); } 
    finally { setDeletingId(null); }
  };

  const filteredData = data.filter((item) => {
    const searchLower = searchTerm.toLowerCase();
    return item.text?.toLowerCase().includes(searchLower) || item.bank?.toLowerCase().includes(searchLower) || item.keywords?.toLowerCase().includes(searchLower);
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 mt-6 pb-20 px-4">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 dark:bg-zinc-900/50 p-6 rounded-xl border border-slate-200 dark:border-zinc-800/80 shadow-sm dark:shadow-lg backdrop-blur-xl transition-colors">
        <div className="flex items-center gap-3">
          <Database className="text-cyan-500 dark:text-cyan-400 w-6 h-6" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-zinc-100">Data Vault</h1>
            <p className="text-slate-500 dark:text-zinc-500 mt-1 text-sm">Raw telemetry logs. View, filter, and manage stored records.</p>
          </div>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 dark:text-zinc-500" />
          <input type="text" placeholder="Search logs, keywords, or banks..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 hover:border-slate-300 dark:hover:border-zinc-600 transition-colors rounded-lg py-2 pl-9 pr-4 text-sm text-slate-900 dark:text-zinc-200 focus:outline-none focus:border-cyan-500/50 shadow-inner dark:shadow-none" />
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800/80 rounded-xl overflow-hidden shadow-sm dark:shadow-none transition-colors">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-500 dark:text-zinc-500 gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-cyan-500/50" />
            <span className="text-sm font-mono">ACCESSING_SECURE_VAULT...</span>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-500 dark:text-zinc-500 gap-2">
            <ShieldAlert className="w-8 h-8 text-slate-300 dark:text-zinc-700" />
            <span className="text-sm font-mono">NO_RECORDS_FOUND</span>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar max-h-[600px]">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-50/95 dark:bg-zinc-950/90 backdrop-blur-md border-b border-slate-200 dark:border-zinc-800 z-10">
                <tr>
                  <th className="px-6 py-4 text-xs font-mono text-slate-500 dark:text-zinc-500 font-medium uppercase">Raw Telemetry</th>
                  <th className="px-6 py-4 text-xs font-mono text-slate-500 dark:text-zinc-500 font-medium uppercase">Memory Bank</th>
                  <th className="px-6 py-4 text-xs font-mono text-slate-500 dark:text-zinc-500 font-medium uppercase">Sentiment</th>
                  <th className="px-6 py-4 text-xs font-mono text-slate-500 dark:text-zinc-500 font-medium uppercase text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/50">
                {filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/20 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-700 dark:text-zinc-300 max-w-md truncate">{item.text}</div>
                      <div className="text-xs text-slate-400 dark:text-zinc-600 font-mono mt-1">[{item.keywords}]</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-1 rounded bg-slate-100 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-xs font-mono text-slate-600 dark:text-zinc-400">
                        {item.bank}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${item.score > 0 ? 'bg-emerald-500' : item.score < 0 ? 'bg-red-500' : 'bg-slate-400 dark:bg-zinc-500'}`} />
                        <span className="text-sm font-medium text-slate-700 dark:text-zinc-300">{(item.score * 100).toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleDelete(item.id)} disabled={deletingId === item.id} className="p-2 text-slate-400 dark:text-zinc-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50">
                        {deletingId === item.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}