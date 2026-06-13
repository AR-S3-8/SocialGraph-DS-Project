import { createFileRoute } from "@tanstack/react-router";
import { Route as RouteIcon, ArrowRight } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { Field, TextInput, PrimaryButton, EmptyState } from "@/components/ui/field";
import { mockShortestPath } from "@/data/mock";

export const Route = createFileRoute("/actions/shortest-path")({
  head: () => ({ meta: [{ title: "Shortest Path — SocialGraph" }] }),
  component: ShortestPathPage,
});

function ShortestPathPage() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [shown, setShown] = useState(false);

  return (
    <PageShell
      icon={RouteIcon}
      breadcrumb="Shortest Path"
      title="Shortest Path"
      description="Trace the shortest path between two users in the graph."
      input={
        <form onSubmit={(e) => { e.preventDefault(); setShown(true); }} className="space-y-4">
          <Field label="Username A"><TextInput value={a} onChange={(e) => setA(e.target.value)} placeholder="e.g. ali" /></Field>
          <Field label="Username B"><TextInput value={b} onChange={(e) => setB(e.target.value)} placeholder="e.g. sara" /></Field>
          <PrimaryButton type="submit">Find Path</PrimaryButton>
        </form>
      }
      output={
        <AnimatePresence mode="wait">
          {shown ? (
            <motion.div key="path" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Path length: <span className="text-foreground">{mockShortestPath.length - 1}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {mockShortestPath.map((u, i) => (
                  <motion.div
                    key={u}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.2, type: "spring", stiffness: 240, damping: 16 }}
                    className="flex items-center gap-3"
                  >
                    <div className="flex flex-col items-center">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-sg-purple to-sg-cyan flex items-center justify-center text-background text-xs font-semibold uppercase glow-purple">
                        {u.slice(0, 2)}
                      </div>
                      <div className="mt-1.5 text-xs text-muted-foreground">@{u}</div>
                    </div>
                    {i < mockShortestPath.length - 1 && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.2 + 0.15 }}
                      >
                        <ArrowRight className="h-5 w-5 text-sg-cyan" />
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>
              <div className="text-sm text-muted-foreground">
                {mockShortestPath.join(" → ")}
              </div>
            </motion.div>
          ) : (
            <EmptyState key="empty">Submit two usernames to see the shortest path.</EmptyState>
          )}
        </AnimatePresence>
      }
    />
  );
}