import React from "react";
import { Sidebar } from "@/components/sidebar";

export const metadata = {
  title: "Dashboard | SentientX",
  description: "Neural telemetry and data visualization",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // FIXED: Added bg-slate-50 and text-slate-900 for Light Mode!
    <div className="flex h-screen bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-sans overflow-hidden selection:bg-emerald-500/30 transition-colors duration-300">
      
      <Sidebar />

      <main className="flex-1 h-full overflow-y-auto custom-scrollbar relative pt-16 md:pt-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
        {children}
      </main>

    </div>
  );
}