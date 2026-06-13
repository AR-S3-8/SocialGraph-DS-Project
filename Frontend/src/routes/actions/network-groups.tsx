import { createFileRoute } from "@tanstack/react-router";
import { Network } from "lucide-react";
import { motion } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { mockGroups, communityColors } from "@/data/mock";

export const Route = createFileRoute("/actions/network-groups")({
  head: () => ({ meta: [{ title: "Network Groups — SocialGraph" }] }),
  component: NetworkGroupsPage,
});

function NetworkGroupsPage() {
  return (
    <PageShell
      icon={Network}
      breadcrumb="Network Groups"
      title="Network Groups"
      description="The connected groups discovered in the current graph."
      input={
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            This operation runs on the full network and requires no input.
          </div>
          <div className="rounded-2xl border border-border bg-card/40 p-5">
            <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground mb-2">Total groups</div>
            <div className="text-5xl font-semibold text-gradient">{mockGroups.length}</div>
          </div>
        </div>
      }
      output={
        <div className="max-h-[460px] overflow-y-auto pr-1 -mr-1 grid sm:grid-cols-2 gap-3">
          {mockGroups.map((g, i) => (
            <motion.div
              key={g.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="rounded-xl border border-border bg-card/40 p-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: communityColors[i] }} />
                  <div className="font-medium text-foreground">{g.name}</div>
                </div>
                <div className="text-xs text-muted-foreground">{g.size}</div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {g.members.map((m) => (
                  <span key={m} className="text-[11px] px-2 py-0.5 rounded-md bg-card/70 border border-border text-muted-foreground">
                    @{m}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      }
    />
  );
}