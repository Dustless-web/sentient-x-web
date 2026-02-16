"use client";

import { useSentimentStore } from "@/store/useSentimentStore";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { Hash, AlertCircle } from "lucide-react";

export function NeuralHeatmap() {
  // Added : any to bypass the strict AnalysisResult type
  const history = useSentimentStore((state: any) => state.history);

  const topics = useMemo(() => {
    const stats: Record<string, { total: number; pos: number; neg: number; neu: number }> = {};

    // Added : any to entry
    history.forEach((entry: any) => {
      if (!entry.keywords) return;
      
      const rawKeywords = entry.keywords;
      const words = Array.isArray(rawKeywords) ? rawKeywords : typeof rawKeywords === "string" ? rawKeywords.split(",") : [];
      const cleanWords = words.map((w: string) => w.trim()).filter(Boolean);

      cleanWords.forEach((word: string) => {
        if (!stats[word]) stats[word] = { total: 0, pos: 0, neg: 0, neu: 0 };
        stats[word].total += 1;
        
        if (entry.score > 0.1) stats[word].pos += 1;
        else if (entry.score < -0.1) stats[word].neg += 1;
        else stats[word].neu += 1;
      });
    });

    return Object.entries(stats)
      .map(([word, data]) => ({ word, ...data }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 6); 
  }, [history]);

  if (!history || history.length === 0 || topics.length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 font-mono text-sm gap-2">
        <AlertCircle className="w-6 h-6" />
        NO_TOPICS_EXTRACTED
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col gap-3 overflow-y-auto custom-scrollbar pr-2 font-sans">
      {topics.map((topic, i) => {
        const posPct = (topic.pos / topic.total) * 100;
        const neuPct = (topic.neu / topic.total) * 100;
        const negPct = (topic.neg / topic.total) * 100;

        return (
          <motion.div
            key={topic.word}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1, type: "spring" }}
            className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-xl hover:bg-zinc-800/80 transition-all duration-300 group"
          >
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <Hash className="w-4 h-4 text-zinc-500 group-hover:text-cyan-400 transition-colors" />
                <span className="text-sm font-bold text-zinc-100 uppercase tracking-wide">
                  {topic.word}
                </span>
              </div>
              <span className="text-xs font-mono font-medium text-zinc-400 bg-zinc-950 px-2.5 py-1 rounded-md border border-zinc-800">
                {topic.total} Mentions
              </span>
            </div>
            
            <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden flex border border-zinc-800/50">
              <motion.div 
                initial={{ width: 0 }} animate={{ width: `${posPct}%` }} transition={{ duration: 1, delay: i * 0.1 }} 
                className="h-full bg-emerald-500" title={`Positive: ${topic.pos}`} 
              />
              <motion.div 
                initial={{ width: 0 }} animate={{ width: `${neuPct}%` }} transition={{ duration: 1, delay: i * 0.1 }} 
                className="h-full bg-zinc-500" title={`Neutral: ${topic.neu}`} 
              />
              <motion.div 
                initial={{ width: 0 }} animate={{ width: `${negPct}%` }} transition={{ duration: 1, delay: i * 0.1 }} 
                className="h-full bg-red-500" title={`Negative: ${topic.neg}`} 
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}