"use client";

import { useState, useRef } from "react";
import { saveToVault } from "@/actions/vault";
import { motion } from "framer-motion";
import { UploadCloud, Link as LinkIcon, FileText, Database, Server, Loader2, Zap } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function DataIngestionPage() {
  const [activeTab, setActiveTab] = useState<"text" | "csv" | "url">("text");
  const [isProcessing, setIsProcessing] = useState(false);
  const [inputText, setInputText] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [targetBank, setTargetBank] = useState("Main Vault");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // API URL from environment variables
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  const handleProcessData = async () => {
    if (!targetBank.trim()) { toast.error("Please specify a Target Memory Bank."); return; }
    setIsProcessing(true);
    const toastId = toast.loading(`Parsing telemetry into [${targetBank}]...`);

    try {
      let results: any[] = [];
      
      // Dynamic fetch based on active tab
      if (activeTab === "text" && inputText.trim()) {
        const items = inputText.split("\n").filter(line => line.trim().length > 0);
        const res = await fetch(`${API_BASE_URL}/analyze_list`, { 
          method: "POST", 
          headers: { "Content-Type": "application/json" }, 
          body: JSON.stringify({ items }) 
        });
        const data = await res.json(); 
        results = data.results || [];
      } else if (activeTab === "csv" && file) {
        const formData = new FormData(); 
        formData.append("file", file);
        const res = await fetch(`${API_BASE_URL}/analyze_bulk`, { 
          method: "POST", 
          body: formData 
        });
        const data = await res.json(); 
        results = data.results || [];
        if (data.meta?.warning) toast.warning(data.meta.warning, { id: toastId });
      } else if (activeTab === "url" && url.trim()) {
        const res = await fetch(`${API_BASE_URL}/scrape`, { 
          method: "POST", 
          headers: { "Content-Type": "application/json" }, 
          body: JSON.stringify({ url }) 
        });
        const data = await res.json(); 
        if (data.error) throw new Error(data.error); 
        results = data.results || [];
      } else {
        toast.error("Please provide data to analyze.", { id: toastId }); 
        setIsProcessing(false); 
        return;
      }

      if (results.length > 0) {
        // Save results to your Neon Cloud Database via Server Action
        const promises = results.map((item) => saveToVault({ ...item, bank: targetBank.trim() }));
        await Promise.all(promises);
        
        toast.success(`Success! ${results.length} records injected into ${targetBank}.`, { id: toastId });
        setInputText(""); setUrl(""); setFile(null); router.refresh();
      } else {
        toast.error("No valid telemetry extracted.", { id: toastId });
      }
    } catch (error) {
      console.error("Ingestion Error:", error);
      toast.error("Neural Engine disconnected. Ensure your Python backend is running on port 8000.", { id: toastId });
    } finally {
      setIsProcessing(false);
    }
  };

  // ... rest of your beautiful UI code remains exactly the same ...
  return (
    <div className="max-w-4xl mx-auto space-y-6 mt-6 pb-20 px-4">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 dark:bg-zinc-900/50 p-6 rounded-xl border border-slate-200 dark:border-zinc-800/80 shadow-sm dark:shadow-lg backdrop-blur-xl transition-colors">
        <div className="flex items-center gap-3">
          <Database className="text-emerald-500 dark:text-emerald-400 w-6 h-6" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-zinc-100">Data Ingestion</h1>
            <p className="text-slate-500 dark:text-zinc-500 mt-1 text-sm">Feed raw telemetry into the Neural Engine.</p>
          </div>
        </div>
        <div className="flex flex-col items-start md:items-end">
          <label className="text-xs text-slate-400 dark:text-zinc-500 font-mono mb-1 flex items-center gap-1"><Server className="w-3 h-3" /> TARGET_BANK</label>
          <div className="relative flex items-center bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 hover:border-emerald-500/50 transition-colors rounded-lg px-3 py-2 w-full md:w-64 shadow-inner dark:shadow-none">
            <input type="text" value={targetBank} onChange={(e) => setTargetBank(e.target.value)} placeholder="e.g. Main Vault" className="bg-transparent border-none text-sm font-mono text-slate-700 dark:text-zinc-200 focus:outline-none focus:ring-0 w-full" />
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800/80 rounded-xl overflow-hidden shadow-sm dark:shadow-none transition-colors">
        <div className="flex border-b border-slate-200 dark:border-zinc-800/80 bg-slate-50 dark:bg-zinc-950/50">
          <button onClick={() => setActiveTab("text")} className={`flex-1 py-4 text-sm font-medium flex justify-center items-center gap-2 ${activeTab === "text" ? "text-emerald-600 dark:text-emerald-400 border-b-2 border-emerald-500 bg-white dark:bg-zinc-900/50" : "text-slate-500 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-300"}`}><FileText className="w-4 h-4" /> Raw Text</button>
          <button onClick={() => setActiveTab("csv")} className={`flex-1 py-4 text-sm font-medium flex justify-center items-center gap-2 ${activeTab === "csv" ? "text-emerald-600 dark:text-emerald-400 border-b-2 border-emerald-500 bg-white dark:bg-zinc-900/50" : "text-slate-500 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-300"}`}><UploadCloud className="w-4 h-4" /> CSV Upload</button>
          <button onClick={() => setActiveTab("url")} className={`flex-1 py-4 text-sm font-medium flex justify-center items-center gap-2 ${activeTab === "url" ? "text-emerald-600 dark:text-emerald-400 border-b-2 border-emerald-500 bg-white dark:bg-zinc-900/50" : "text-slate-500 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-300"}`}><LinkIcon className="w-4 h-4" /> Web Scraper</button>
        </div>

        <div className="p-6">
          {activeTab === "text" && <textarea value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="Paste raw text here..." className="w-full h-64 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg p-4 text-sm text-slate-700 dark:text-zinc-300 focus:outline-none focus:border-slate-400 dark:focus:border-zinc-600 resize-none custom-scrollbar shadow-inner dark:shadow-none" />}
          {activeTab === "csv" && (
            <div className={`w-full h-64 border-2 border-dashed rounded-lg flex flex-col items-center justify-center transition-colors cursor-pointer ${file ? 'border-emerald-500/50 bg-emerald-50 dark:bg-emerald-500/5' : 'border-slate-300 dark:border-zinc-800 hover:border-slate-400 dark:hover:border-zinc-700 bg-slate-50 dark:bg-zinc-950/50'}`} onClick={() => fileInputRef.current?.click()}>
              <input type="file" accept=".csv" className="hidden" ref={fileInputRef} onChange={(e) => setFile(e.target.files?.[0] || null)} />
              <UploadCloud className={`w-10 h-10 mb-3 ${file ? 'text-emerald-500 dark:text-emerald-400' : 'text-slate-400 dark:text-zinc-600'}`} />
              <p className="text-slate-600 dark:text-zinc-300 text-sm font-medium">{file ? file.name : "Click to select a CSV file"}</p>
            </div>
          )}
          {activeTab === "url" && (
            <div className="h-64 flex items-center justify-center px-4">
              <div className="w-full max-w-lg relative">
                <LinkIcon className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 dark:text-zinc-500" />
                <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/article" className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg py-3 pl-12 pr-4 text-slate-900 dark:text-zinc-200 focus:outline-none focus:border-emerald-500/50 shadow-inner dark:shadow-none" />
              </div>
            </div>
          )}
        </div>

        <div className="px-6 pb-6 pt-2">
          <button onClick={handleProcessData} disabled={isProcessing} className="w-full flex items-center justify-center gap-2 py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 font-medium rounded-lg disabled:opacity-50 transition-colors shadow-md">
            {isProcessing ? <><Loader2 className="w-5 h-5 animate-spin" /> ANALYZING...</> : <><Zap className="w-5 h-5" /> PROCESS & INJECT TO [{targetBank.toUpperCase()}]</>}
          </button>
        </div>
      </motion.div>
    </div>
  );
}