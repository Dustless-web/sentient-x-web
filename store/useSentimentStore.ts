import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

type AnalysisResult = {
  score: number;
  label: string;
  confidence: number;
  text: string;
  timestamp: string;
  keywords: string[] | string; // Updated to handle both array and SQLite string formats
};

interface SentimentStore {
  history: AnalysisResult[];
  addResult: (result: AnalysisResult) => void;
  clearHistory: () => void;
  generateDemoData: () => void; 
  getAverageScore: () => number;
  setHistory: (data: any[]) => void;
}

export const useSentimentStore = create<SentimentStore>()(
  persist(
    (set, get) => ({
      history: [],

      addResult: (result) => set((state) => ({ 
        history: [result, ...state.history].slice(0, 100)
      })),

      // --- THE FIX: setHistory is now properly exposed at the root level ---
      setHistory: (data) => set({ history: data }),

      clearHistory: () => set({ history: [] }),

      // THE SIMULATION ENGINE
      generateDemoData: () => {
        const topics = ["Interface", "Latency", "Pricing", "Support", "Colors", "Security", "Mobile", "Desktop"];
        const sentiments = ["Positive", "Negative", "Neutral"];
        
        const demoData: AnalysisResult[] = Array.from({ length: 25 }).map(() => {
            const topic = topics[Math.floor(Math.random() * topics.length)];
            const isPositive = Math.random() > 0.4; // Slightly biased towards positive
            const score = isPositive ? 0.2 + Math.random() * 0.8 : -0.2 - Math.random() * 0.8;
            
            return {
                text: `Synthetic user report regarding ${topic.toLowerCase()}.`,
                score: score,
                label: score > 0.1 ? "Positive" : score < -0.1 ? "Negative" : "Neutral",
                confidence: 0.7 + Math.random() * 0.2,
                timestamp: "SIMULATION",
                keywords: [topic]
            };
        });

        set((state) => ({ history: [...demoData, ...state.history] }));
      },

      getAverageScore: () => {
        const { history } = get();
        if (history.length === 0) return 0;
        const total = history.reduce((acc, curr) => acc + curr.score, 0);
        return total / history.length;
      }
    }),
    {
      name: 'sentientx-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);