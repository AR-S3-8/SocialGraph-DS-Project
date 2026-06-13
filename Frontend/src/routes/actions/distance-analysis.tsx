import { createFileRoute } from "@tanstack/react-router";
import { Ruler, Infinity as InfinityIcon } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { Field, TextInput, PrimaryButton, EmptyState } from "@/components/ui/field";
import { mockDistances } from "@/data/mock";

export const Route = createFileRoute("/actions/distance-analysis")({
  head: () => ({ meta: [{ title: "Distance Analysis — SocialGraph" }] }),
  component: DistanceAnalysisPage,
});

function DistanceAnalysisPage() {
  const [username, setUsername] = useState("");
  const [shown, setShown] = useState(false);

  return (
    <PageShell
      icon={Ruler}
      breadcrumb="Distance Analysis"
      title="Distance Analysis"
      description="Measure distances from a user to all others in the network."
      input={
        <form onSubmit={(e) => { e.preventDefault(); setShown(true); }} className="space-y-4">
          <Field label="Username"><TextInput value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. alireza" /></Field>
          <PrimaryButton type="submit">Analyze</PrimaryButton>
        </form>
      }
      output={
        shown ? (
          <div className="max-h-[440px] overflow-y-auto pr-1 -mr-1">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  <th className="text-left font-normal pb-2">User</th>
                  <th className="text-right font-normal pb-2">Distance</th>
                </tr>
              </thead>
              <tbody>
                {mockDistances.map((row, i) => (
                  <motion.tr
                    key={row.user}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="border-t border-border/60"
                  >
                    <td className="py-3 text-foreground">@{row.user}</td>
                    <td className="py-3 text-right">
                      {Number.isFinite(row.distance) ? (
                        <span className="inline-flex items-center justify-center min-w-7 h-7 px-2 rounded-md bg-card/60 border border-border text-foreground">
                          {row.distance}
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center h-7 w-7 rounded-md bg-sg-red/15 text-sg-red border border-sg-red/30">
                          <InfinityIcon className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState>Submit a username to compute distances.</EmptyState>
        )
      }
    />
  );
}