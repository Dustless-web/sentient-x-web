"use client";

import { useSentimentStore } from "@/store/useSentimentStore"; // Connect the store
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function RecentActivity() {
  const history = useSentimentStore((state) => state.history);

  return (
    <div className="space-y-8">
      {history.map((item, i) => (
        <div key={i} className="flex items-center animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="h-9 w-9 rounded-full bg-white/10 border border-white/10 flex items-center justify-center">
             <div className={`h-2.5 w-2.5 rounded-full ${
                item.label === "Positive" ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" :
                item.label === "Negative" ? "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" :
                "bg-zinc-500"
             }`} />
          </div>
          <div className="ml-4 space-y-1">
            <p className="text-sm font-medium leading-none text-white truncate w-48">
              {item.text.substring(0, 30)}...
            </p>
            <p className="text-xs text-muted-foreground">
              Analyzed via API • {item.timestamp}
            </p>
          </div>
          <div className={`ml-auto font-mono font-medium ${
            item.score > 0 ? "text-emerald-400" :
            item.score < 0 ? "text-red-400" :
            "text-zinc-400"
          }`}>
            {item.score.toFixed(2)}
          </div>
        </div>
      ))}
    </div>
  );
}