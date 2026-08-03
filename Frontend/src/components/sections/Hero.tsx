import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center px-6 pt-24">
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 h-[60vh] w-[60vh] rounded-full bg-sg-purple/25 blur-[120px]" />
        <div className="absolute left-[20%] top-[60%] h-[40vh] w-[40vh] rounded-full bg-sg-cyan/20 blur-[120px]" />
      </div>

      <div className="text-center max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-muted-foreground mb-8"
        >
          <Sparkles className="h-3 w-3 text-sg-cyan" />
          Graph-Based Social Network Analysis
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="text-6xl sm:text-7xl md:text-8xl font-semibold tracking-tight"
        >
          <span className="text-gradient">SocialGraph</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-5 text-lg text-muted-foreground"
        >
          Shahed University Data Structures Project
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mt-10 flex items-center justify-center gap-3"
        >
          <a
            href="#actions"
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-sg-purple to-sg-cyan text-background text-sm font-medium glow-purple hover:opacity-90 transition-opacity"
          >
            Explore Operations
          </a>
          <a
            href="#playground"
            className="px-5 py-2.5 rounded-lg glass text-sm font-medium text-foreground hover:bg-card/70 transition-colors"
          >
            Open Playground
          </a>
        </motion.div>
      </div>
    </section>
  );
}