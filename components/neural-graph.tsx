"use client";

import { useSentimentStore } from "@/store/useSentimentStore";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Crosshair, AlertCircle } from "lucide-react";

export function NeuralGraph() {
  // Added : any to bypass the strict AnalysisResult type
  const history = useSentimentStore((state: any) => state.history);
  const [hoveredNode, setHoveredNode] = useState<any>(null);

  if (!history || history.length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 font-mono text-sm gap-2">
        <AlertCircle className="w-6 h-6" />
        NO_TELEMETRY_FOUND
      </div>
    );
  }

  return (
    <div className="w-full h-full relative bg-zinc-950 p-6 overflow-hidden group font-sans">
      
      {/* --- BACKGROUND QUADRANTS --- */}
      <div className="absolute inset-0 grid grid-cols-2 grid-rows-1 opacity-20 pointer-events-none">
        <div className="border-r border-zinc-700 bg-gradient-to-tr from-red-500/10 to-transparent" />
        <div className="bg-gradient-to-tl from-emerald-500/10 to-transparent" />
      </div>

      {/* --- AXIS LABELS --- */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 text-[10px] text-zinc-500 font-mono flex items-center gap-2 bg-zinc-900/80 px-3 py-1 rounded-full border border-zinc-800 z-0">
        <Crosshair className="w-3 h-3" /> CONFIDENCE (Y) vs. SENTIMENT (X)
      </div>
      <div className="absolute bottom-4 left-4 text-[10px] text-red-500/70 font-mono font-bold tracking-widest uppercase">Negative</div>
      <div className="absolute bottom-4 right-4 text-[10px] text-emerald-500/70 font-mono font-bold tracking-widest uppercase">Positive</div>

      {/* --- SCATTER PLOT DOTS --- */}
      <div className="relative w-full h-full mt-4">
        {/* Added : any to entry */}
        {history.map((entry: any, i: number) => {
          const rawScore = entry.score || 0;
          const leftPos = `${5 + ((rawScore + 1) / 2) * 90}%`;
          
          const rawConf = entry.confidence || 0.5;
          const bottomPos = `${((rawConf - 0.5) * 2) * 90}%`; 

          const isPos = rawScore > 0.05;
          const isNeg = rawScore < -0.05;
          const dotColor = isPos ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]' 
                         : isNeg ? 'bg-red-400 shadow-[0_0_12px_rgba(248,113,113,0.8)]' 
                         : 'bg-zinc-400 shadow-[0_0_12px_rgba(161,161,170,0.8)]';

          return (
            <motion.div
              key={entry.id || i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 0.8, scale: 1 }}
              whileHover={{ opacity: 1, scale: 2.5, zIndex: 50 }}
              transition={{ delay: i * 0.005, type: "spring" }}
              className={`absolute w-2 h-2 rounded-full cursor-crosshair -ml-1 -mb-1 ${dotColor}`}
              style={{ left: leftPos, bottom: bottomPos }}
              onMouseEnter={() => setHoveredNode(entry)}
              onMouseLeave={() => setHoveredNode(null)}
            />
          );
        })}
      </div>

      {/* --- INTERACTIVE HOVER TOOLTIP --- */}
      <AnimatePresence>
        {hoveredNode && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-zinc-900/95 border border-zinc-700 p-4 rounded-xl shadow-2xl w-[90%] md:w-96 backdrop-blur-md pointer-events-none z-50"
          >
            <p className="text-sm text-zinc-200 leading-relaxed mb-3 line-clamp-3">
              "{hoveredNode.text}"
            </p>
            <div className="flex justify-between items-center text-xs font-mono bg-zinc-950 p-2 rounded-lg border border-zinc-800">
              <span className={hoveredNode.score > 0 ? "text-emerald-400" : "text-red-400"}>
                SCORE: {hoveredNode.score.toFixed(2)}
              </span>
              <span className="text-cyan-400">
                CONF: {(hoveredNode.confidence * 100).toFixed(1)}%
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
    </div>
  );
}