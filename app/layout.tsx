import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from '@clerk/nextjs';
import { Toaster } from 'sonner';
import { ThemeProvider } from "@/components/theme-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SentientX Command Center",
  description: "Neural Telemetry & Intelligence Engine",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SentientX",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider appearance={{ variables: { colorPrimary: '#3f3f46' } }}>
      <html lang="en" suppressHydrationWarning>
        <body className={`${inter.className} bg-slate-50 dark:bg-zinc-950 min-h-screen text-slate-900 dark:text-zinc-50 antialiased selection:bg-emerald-500/30 transition-colors duration-300`}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            {/* Switched to system theme so toasts match the toggle! */}
            <Toaster theme="system" richColors position="bottom-right" className="font-sans" />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}