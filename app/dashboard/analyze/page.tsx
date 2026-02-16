"use client";

import { useState } from "react";
import { saveToVault } from "@/actions/vault";
import { useSentimentStore } from "@/store/useSentimentStore";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { 
  ClipboardPaste, 
  UploadCloud, 
  Globe, 
  Wifi, 
  DatabaseZap,
  HardDrive
} from "lucide-react";

export default function AnalyzePage() {
  const [activeTab, setActiveTab] = useState("paste");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  
  // --- NEW: Memory Bank State ---
  const [memoryBank, setMemoryBank] = useState("Main Vault"); 
  
  const addResult = useSentimentStore((state) => state.addResult);

  // --- HELPER: DUAL-WRITE TO UI AND DATABASE ---
  const processAndSaveResults = async (results: any[]) => {
    const processedItems = results.map((item: any) => ({ 
        ...item, 
        bank: memoryBank || "Main Vault", // <-- Inject the targeted memory bank
        timestamp: new Date().toLocaleTimeString() 
    }));
    
    // 1. Update UI immediately
    processedItems.forEach(addResult);
    
    // 2. Persist to Prisma Vault with error boundary
    try {
        await Promise.all(processedItems.map(item => saveToVault(item)));
    } catch (error) {
        console.error("CRITICAL VAULT ERROR:", error);
        toast.error("Analysis complete, but database sync failed. Check Terminal 2.");
    }
  };

  // --- ENGINE 1: TEXT ENTRY (MAGIC PASTE) ---
  const processPaste = () => {
    if (!text) return;
    
    const rawLines = text.split(/\r?\n/);
    const cleanLines = rawLines
      .map(line => line.trim())
      .filter(line => {
        return line.length > 5 && 
               !line.includes("View all") && 
               !line.includes("Reply");
      });

    if (cleanLines.length === 0) {
      toast.error("Input too short or contains only noise.");
      return;
    }

    const promise = fetch("http://127.0.0.1:8000/analyze_list", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cleanLines }),
    }).then(async (res) => {
        if (!res.ok) throw new Error("Backend offline");
        const data = await res.json();
        await processAndSaveResults(data.results);
        setText("");
        return data.total_scanned;
    });

    toast.promise(promise, {
      loading: `Routing to ${memoryBank || "Main Vault"}...`,
      success: (count) => `Stored ${count} records in ${memoryBank || "Main Vault"}.`,
      error: 'Neural Engine connection failed.',
    });
  };

  // --- ENGINE 2: FILE UPLOAD (CSV/TXT) ---
  const processFile = () => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);

    const promise = fetch("http://127.0.0.1:8000/analyze_bulk", {
      method: "POST",
      body: formData,
    }).then(async (res) => {
        if (!res.ok) throw new Error("Upload failed");
        const data = await res.json();
        await processAndSaveResults(data.results);
        setFile(null);
        return data.total_scanned;
    });

    toast.promise(promise, {
      loading: 'Parsing neural telemetry...',
      success: (count) => `Processed ${count} records from file.`,
      error: 'File ingestion failed.',
    });
  };

  // --- ENGINE 3: WEB TARGET (SCRAPER) ---
  const processUrl = () => {
    if (!url) return;
    const promise = fetch("http://127.0.0.1:8000/scrape", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    }).then(async (res) => {
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        await processAndSaveResults(data.results);
        setUrl("");
        return data.total_scanned;
    });

    toast.promise(promise, {
      loading: 'Deploying autonomous scout...',
      success: (count) => `Extracted ${count} insights from target.`,
      error: 'Target site blocked access.',
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 mt-6">
      
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-100 flex items-center gap-3">
          <DatabaseZap className="text-zinc-400 w-6 h-6" /> Data Ingestion
        </h1>
        <p className="text-zinc-500 mt-2 text-sm">Select an input vector. Data is processed via DistilBERT and synced to your vault.</p>
      </motion.div>

      {/* Segmented Control Tabs */}
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="flex p-1 bg-zinc-900/50 rounded-lg border border-zinc-800/80 relative"
      >
        {[
            { id: "paste", label: "Text Entry", icon: ClipboardPaste },
            { id: "file", label: "File Upload", icon: UploadCloud },
            { id: "url", label: "Web Target", icon: Globe }
        ].map((tab) => (
            <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-md transition-colors relative z-10 ${
                    activeTab === tab.id ? "text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
                }`}
            >
                {activeTab === tab.id && (
                    <motion.div
                        layoutId="active-tab"
                        className="absolute inset-0 bg-zinc-800 border border-zinc-700/50 shadow-sm rounded-md"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                )}
                <tab.icon className="w-4 h-4 relative z-10" /> 
                <span className="relative z-10">{tab.label}</span>
            </button>
        ))}
      </motion.div>

      {/* Input Views */}
      <div className="relative min-h-[350px]">
        <AnimatePresence mode="wait">
            
          {activeTab === "paste" && (
            <motion.div 
                key="paste" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.15 }}
                className="space-y-4 absolute inset-0"
            >
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Enter or paste raw text data..."
                    className="w-full h-64 bg-zinc-950 border border-zinc-800 rounded-lg p-5 text-sm text-zinc-300 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 resize-none placeholder:text-zinc-700 transition-shadow"
                />
                
                {/* INJECTION CONTROLS */}
                <div className="flex justify-between items-center bg-zinc-900/50 p-2 rounded-lg border border-zinc-800/80">
                    <div className="flex items-center gap-3 pl-3">
                        <HardDrive className="w-4 h-4 text-zinc-500" />
                        <input 
                            type="text" 
                            value={memoryBank}
                            onChange={(e) => setMemoryBank(e.target.value)}
                            placeholder="Target Memory Bank..."
                            className="bg-transparent border-none text-sm text-zinc-300 focus:outline-none focus:ring-0 placeholder:text-zinc-600 w-48 font-mono"
                        />
                    </div>
                    <button
                        onClick={processPaste}
                        disabled={!text}
                        className="px-6 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-medium rounded-md disabled:opacity-50 transition-colors text-sm"
                    >
                        Inject Data
                    </button>
                </div>
            </motion.div>
          )}

          {activeTab === "file" && (
            <motion.div 
                key="file" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.15 }}
                className="absolute inset-0 p-10 border border-dashed border-zinc-800 rounded-lg bg-zinc-900/30 flex flex-col items-center justify-center text-center hover:border-zinc-700 transition-colors"
            >
                <div className="flex flex-col items-center justify-center space-y-5 flex-1 w-full">
                  <div className="p-4 bg-zinc-800/50 rounded-full border border-zinc-700/50">
                      <UploadCloud className="w-8 h-8 text-zinc-400" />
                  </div>
                  <div>
                      <h3 className="text-base font-medium text-zinc-200">Upload Data File</h3>
                      <p className="text-sm text-zinc-500 mt-1">Accepts .txt or .csv</p>
                  </div>
                  <input 
                      type="file" 
                      accept=".txt,.csv"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="text-sm text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-zinc-800 file:text-zinc-300 hover:file:bg-zinc-700 cursor-pointer"
                  />
                </div>

                {/* INJECTION CONTROLS */}
                <div className="flex justify-between items-center bg-zinc-950 p-2 rounded-lg border border-zinc-800/80 w-full mt-6">
                    <div className="flex items-center gap-3 pl-3">
                        <HardDrive className="w-4 h-4 text-zinc-500" />
                        <input 
                            type="text" 
                            value={memoryBank}
                            onChange={(e) => setMemoryBank(e.target.value)}
                            placeholder="Target Memory Bank..."
                            className="bg-transparent border-none text-sm text-zinc-300 focus:outline-none focus:ring-0 placeholder:text-zinc-600 w-48 font-mono"
                        />
                    </div>
                    <button
                        onClick={processFile}
                        disabled={!file}
                        className="px-6 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-medium rounded-md disabled:opacity-50 transition-colors text-sm"
                    >
                        Ingest File
                    </button>
                </div>
            </motion.div>
          )}

          {activeTab === "url" && (
            <motion.div 
                key="url" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.15 }}
                className="absolute inset-0 p-8 border border-zinc-800 rounded-lg bg-zinc-900/30 flex flex-col items-center justify-between"
            >
                <div className="w-full flex flex-col items-center justify-center flex-1 space-y-6">
                  <div className="w-full max-w-md relative">
                      <Wifi className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                      <input 
                          type="text" 
                          value={url}
                          onChange={(e) => setUrl(e.target.value)}
                          placeholder="https://example.com/source"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 pl-10 pr-4 text-zinc-200 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 text-sm placeholder:text-zinc-700"
                      />
                  </div>
                </div>

                {/* INJECTION CONTROLS */}
                <div className="flex justify-between items-center bg-zinc-950 p-2 rounded-lg border border-zinc-800/80 w-full mt-6">
                    <div className="flex items-center gap-3 pl-3">
                        <HardDrive className="w-4 h-4 text-zinc-500" />
                        <input 
                            type="text" 
                            value={memoryBank}
                            onChange={(e) => setMemoryBank(e.target.value)}
                            placeholder="Target Memory Bank..."
                            className="bg-transparent border-none text-sm text-zinc-300 focus:outline-none focus:ring-0 placeholder:text-zinc-600 w-48 font-mono"
                        />
                    </div>
                    <button
                        onClick={processUrl}
                        disabled={!url}
                        className="px-6 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-medium rounded-md disabled:opacity-50 transition-colors text-sm"
                    >
                        Launch Scanner
                    </button>
                </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}