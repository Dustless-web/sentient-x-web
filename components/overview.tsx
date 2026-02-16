"use client";

import { useSentimentStore } from "@/store/useSentimentStore"; // Connect the store
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function Overview() {
  const history = useSentimentStore((state) => state.history);

  // We convert the history into chart data (reverse it so time flows left-to-right)
  const chartData = [...history].reverse().map((item, i) => ({
    time: item.timestamp,
    sentiment: item.score,
    amt: 1 // Just for sizing
  }));

  return (
    <ResponsiveContainer width="100%" height={350}>
      <LineChart data={chartData}>
        <XAxis
          dataKey="time"
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `${value}`}
        />
        <Tooltip 
            contentStyle={{ backgroundColor: "#030712", borderColor: "#1f2937" }}
            itemStyle={{ color: "#818cf8" }}
        />
        <Line
          type="monotone"
          dataKey="sentiment"
          stroke="#6366f1"
          strokeWidth={2}
          activeDot={{ r: 6, style: { fill: "#6366f1", opacity: 0.8 } }}
          style={{ filter: "drop-shadow(0px 0px 8px rgba(99, 102, 241, 0.5))" }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}