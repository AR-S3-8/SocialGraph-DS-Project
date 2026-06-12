import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Activity, Network } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "Home", hash: undefined },
  { to: "/", label: "Actions", hash: "actions" },
  { to: "/", label: "Playground", hash: "playground" },
  { to: "/", label: "About", hash: "about" },
  { to: "/", label: "Team", hash: "team" },
] as const;

export function Header() {
  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 inset-x-0 z-50 px-4 pt-4"
    >
      <div className="mx-auto max-w-7xl glass rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="relative inline-flex items-center justify-center h-8 w-8 rounded-lg bg-gradient-to-br from-sg-purple to-sg-cyan glow-purple">
            <Network className="h-4 w-4 text-background" strokeWidth={2.5} />
          </span>
          <span className="font-semibold tracking-tight text-foreground">
            Social<span className="text-gradient">Graph</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.hash ? `/#${l.hash}` : "/"}
              className={cn(
                "px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground rounded-md transition-colors",
              )}
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/status"
            className="ml-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm rounded-md bg-gradient-to-r from-sg-purple to-sg-cyan text-background font-medium hover:opacity-90 transition-opacity glow-purple"
          >
            <Activity className="h-3.5 w-3.5" strokeWidth={2.5} />
            Status
          </Link>
        </nav>

        <Link
          to="/status"
          className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md bg-gradient-to-r from-sg-purple to-sg-cyan text-background font-medium"
        >
          <Activity className="h-3 w-3" />
          Status
        </Link>
      </div>
    </motion.header>
  );
}