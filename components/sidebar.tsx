"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import { ThemeToggle } from "./theme-toggle";
import { 
  LayoutDashboard, Database, Settings, Eye, 
  HardDriveUpload, BrainCircuit, Menu, X
} from "lucide-react";

const navLinks = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Data Ingestion", href: "/dashboard/ingestion", icon: HardDriveUpload },
  { name: "Shadow Monitor", href: "/dashboard/shadow", icon: Eye },
  { name: "Data Vault", href: "/dashboard/datavault", icon: Database },
  { name: "System Config", href: "/dashboard/system", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { resolvedTheme } = useTheme();

  useEffect(() => setIsMobileOpen(false), [pathname]);

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <>
      <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200 dark:border-zinc-800/80">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/10 p-1.5 rounded-md border border-emerald-500/20">
            <BrainCircuit className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <span className="font-semibold tracking-wide text-slate-900 dark:text-zinc-100">SentientX</span>
        </div>
        {isMobile && (
          <button onClick={() => setIsMobileOpen(false)} className="p-1.5 text-slate-500 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-zinc-300 bg-slate-100 dark:bg-zinc-900 rounded-md transition-colors">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
        <div className="text-xs font-mono text-slate-400 dark:text-zinc-500 mb-4 px-2">MAIN_MENU</div>
        
        {navLinks.map((link, i) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          
          const LinkComponent = (
            <Link
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive 
                  ? "bg-white dark:bg-zinc-800/80 text-emerald-600 dark:text-zinc-100 border border-slate-200 dark:border-zinc-700/50 shadow-sm dark:shadow-none" 
                  : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-900/50 border border-transparent"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-emerald-500 dark:text-emerald-400" : "text-slate-400 dark:text-zinc-500"}`} />
              {link.name}
            </Link>
          );

          return isMobile ? (
            <motion.div key={link.name} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.05, type: "spring", stiffness: 300, damping: 24 }}>
              {LinkComponent}
            </motion.div>
          ) : (
            <div key={link.name}>{LinkComponent}</div>
          );
        })}
      </nav>

      <div className="mt-auto p-4 border-t border-slate-200 dark:border-zinc-800/80 bg-slate-50 dark:bg-zinc-950">
        <div className="text-xs font-mono text-slate-400 dark:text-zinc-500 mb-3 px-1">ACTIVE_SESSION</div>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-white dark:bg-zinc-900/50 border border-slate-200 dark:border-zinc-800 rounded-lg p-1.5 hover:border-slate-300 dark:hover:border-zinc-700 transition-colors shadow-sm dark:shadow-none">
            <UserButton 
              showName={true} 
              appearance={{
                baseTheme: resolvedTheme === "dark" ? dark : undefined,
                elements: {
                  rootBox: "w-full",
                  userButtonBox: "flex flex-row-reverse w-full justify-between items-center py-0.5 px-1",
                  userButtonOuterIdentifier: "text-slate-700 dark:text-zinc-300 font-medium text-sm truncate max-w-[120px]",
                  avatarBox: "w-7 h-7 border border-slate-200 dark:border-zinc-700 rounded-full"
                }
              }}
            />
          </div>
          <ThemeToggle />
        </div>
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden md:flex w-64 flex-col border-r border-slate-200 dark:border-zinc-800/80 bg-slate-50/80 dark:bg-zinc-950/50 backdrop-blur-xl z-20">
        <SidebarContent />
      </aside>
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-b border-slate-200 dark:border-zinc-800/80 z-30 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-500/10 p-1.5 rounded-md border border-emerald-500/20">
            <BrainCircuit className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <span className="font-semibold tracking-wide text-slate-900 dark:text-zinc-100">SentientX</span>
        </div>
        <button onClick={() => setIsMobileOpen(true)} className="p-2 text-slate-500 dark:text-zinc-400 hover:text-emerald-500 dark:hover:text-emerald-400 bg-slate-100 dark:bg-zinc-900/50 rounded-lg border border-slate-200 dark:border-zinc-800 transition-colors">
          <Menu className="w-5 h-5" />
        </button>
      </div>
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsMobileOpen(false)} className="md:hidden fixed inset-0 bg-slate-900/20 dark:bg-black/60 backdrop-blur-sm z-40" />
            <motion.aside initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%", transition: { type: "tween", duration: 0.2 } }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className="md:hidden fixed top-0 left-0 h-full w-64 flex flex-col border-r border-slate-200 dark:border-zinc-800/80 bg-slate-50 dark:bg-zinc-950 z-50 shadow-2xl">
              <SidebarContent isMobile={true} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}