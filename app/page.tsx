"use client";

import { useAuth } from "@clerk/nextjs";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import Link from "next/link";
import { motion } from "framer-motion";
import { BrainCircuit, Activity, Database, ChevronRight, Zap } from "lucide-react";

export default function LandingPage() {
  const { isLoaded, userId } = useAuth();

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col font-sans selection:bg-emerald-500/30">
      
      {/* --- TOP NAVIGATION --- */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-zinc-900/80 bg-zinc-950/50 backdrop-blur-md fixed top-0 w-full z-50">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-500/10 p-1.5 rounded-md border border-emerald-500/20">
            <BrainCircuit className="w-5 h-5 text-emerald-400" />
          </div>
          <span className="text-zinc-100 font-semibold tracking-wide">SentientX</span>
        </div>
        
        <div className="flex items-center gap-4">
          {!userId && isLoaded && (
            <SignInButton mode="modal">
              <button className="text-sm font-medium text-zinc-400 hover:text-zinc-100 transition-colors">
                Log In
              </button>
            </SignInButton>
          )}
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 mt-16 relative overflow-hidden">
        
        {/* Background Gradients */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center z-10 max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/80 border border-zinc-800 text-xs font-mono text-zinc-400 mb-8">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            NEURAL_ENGINE_ONLINE
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-zinc-100 tracking-tight mb-6">
            Ingest. Analyze. <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500">
              Understand.
            </span>
          </h1>
          
          <p className="text-lg text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            SentientX is an advanced neural telemetry dashboard. Process thousands of user feedback points, analyze sentiment in real-time, and store data in strictly isolated Memory Banks.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {!isLoaded ? (
              <div className="w-40 h-12 bg-zinc-900 rounded-lg animate-pulse" />
            ) : userId ? (
              <Link href="/dashboard">
                <button className="flex items-center gap-2 px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold rounded-lg transition-colors group">
                  Enter Neural Link
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
            ) : (
              <>
                <SignUpButton mode="modal">
                  <button className="flex items-center gap-2 px-8 py-3.5 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold rounded-lg transition-colors">
                    <Zap className="w-4 h-4" /> Start Analyzing
                  </button>
                </SignUpButton>
                <SignInButton mode="modal">
                  <button className="flex items-center gap-2 px-8 py-3.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-medium rounded-lg transition-colors">
                    Access Account
                  </button>
                </SignInButton>
              </>
            )}
          </div>
        </motion.div>

        {/* --- FEATURE GRID --- */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 max-w-5xl w-full z-10"
        >
          <div className="bg-zinc-900/40 border border-zinc-800/80 p-6 rounded-xl backdrop-blur-sm">
            <Activity className="w-6 h-6 text-emerald-400 mb-4" />
            <h3 className="text-zinc-200 font-medium mb-2">Real-Time Telemetry</h3>
            <p className="text-zinc-500 text-sm">Process thousands of text rows through DistilBERT in seconds. Capable of handling massive CSV uploads.</p>
          </div>
          <div className="bg-zinc-900/40 border border-zinc-800/80 p-6 rounded-xl backdrop-blur-sm">
            <Database className="w-6 h-6 text-cyan-400 mb-4" />
            <h3 className="text-zinc-200 font-medium mb-2">Dynamic Memory Banks</h3>
            <p className="text-zinc-500 text-sm">Create isolated data silos on the fly. Seamlessly switch contexts between different projects and datasets.</p>
          </div>
          <div className="bg-zinc-900/40 border border-zinc-800/80 p-6 rounded-xl backdrop-blur-sm">
            <BrainCircuit className="w-6 h-6 text-purple-400 mb-4" />
            <h3 className="text-zinc-200 font-medium mb-2">Account Isolation</h3>
            <p className="text-zinc-500 text-sm">Enterprise-grade security powered by Clerk. Your Memory Banks are cryptographically tied to your active session.</p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}