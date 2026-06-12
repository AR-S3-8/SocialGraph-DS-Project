import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import type { ReactNode } from "react";

interface PageShellProps {
  icon: LucideIcon;
  title: string;
  description: string;
  breadcrumb: string;
  input: ReactNode;
  output: ReactNode;
}

export function PageShell({ icon: Icon, title, description, breadcrumb, input, output }: PageShellProps) {
  return (
    <main className="pt-28 pb-16 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <motion.nav
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6"
        >
          <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground">{breadcrumb}</span>
        </motion.nav>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-start gap-4 mb-10"
        >
          <div className="shrink-0 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sg-purple to-sg-cyan glow-purple">
            <Icon className="h-6 w-6 text-background" strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
              {title}
            </h1>
            <p className="mt-1.5 text-muted-foreground max-w-xl">{description}</p>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <GlassCard className="p-6 h-full">
              <h2 className="text-xs uppercase tracking-[0.18em] text-muted-foreground mb-4">Input</h2>
              {input}
            </GlassCard>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.18 }}
          >
            <GlassCard className="p-6 h-full">
              <h2 className="text-xs uppercase tracking-[0.18em] text-muted-foreground mb-4">Output</h2>
              {output}
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </main>
  );
}