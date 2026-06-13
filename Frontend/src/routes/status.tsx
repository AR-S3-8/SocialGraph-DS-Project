import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Activity, Users, Link2, GitFork, Crown, Layers } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { GlassCard } from "@/components/ui/glass-card";
import { NetworkGraph } from "@/components/graph/NetworkGraph";
import { mockStats, mockGroups, communityColors } from "@/data/mock";
import { fadeUp, stagger, viewportOnce } from "@/lib/motion";

export const Route = createFileRoute("/status")({
  head: () => ({
    meta: [
      { title: "Status — SocialGraph" },
      { name: "description", content: "Network console: stats, communities, and the full social graph visualization." },
      { property: "og:title", content: "SocialGraph — Status" },
      { property: "og:description", content: "Network console and visualization." },
    ],
  }),
  component: StatusPage,
});

function StatusPage() {
  const stats: Array<{ icon: LucideIcon; label: string; value: string }> = [
    { icon: Users, label: "Total Users", value: String(mockStats.totalUsers) },
    { icon: Link2, label: "Total Friendships", value: String(mockStats.totalFriendships) },
    { icon: GitFork, label: "Avg Friendships / User", value: mockStats.avgFriendships.toFixed(2) },
    { icon: Layers, label: "Largest Network Group", value: String(mockStats.largestGroup) },
  ];

  return (
    <main className="pt-28 pb-16 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <motion.nav
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6"
        >
          <Link to="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground">Status</span>
        </motion.nav>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-start gap-4 mb-10"
        >
          <div className="shrink-0 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sg-purple to-sg-cyan glow-purple">
            <Activity className="h-6 w-6 text-background" strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Network Console</h1>
            <p className="mt-1.5 text-muted-foreground max-w-xl">Live snapshot of the social graph — stats, communities, and the full visualization.</p>
          </div>
        </motion.div>

        <motion.div
          variants={stagger(0.06)}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          {stats.map(({ icon: Icon, label, value }) => (
            <motion.div key={label} variants={fadeUp}>
              <GlassCard className="p-5">
                <div className="flex items-center justify-between">
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="mt-3 text-3xl font-semibold tracking-tight text-gradient">{value}</div>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-4"
        >
          <GlassCard className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <Crown className="h-4 w-4 text-sg-cyan" />
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Top 4 Most Connected</div>
            </div>
            <div className="flex flex-wrap gap-2">
              {mockStats.topConnected.map((u, i) => (
                <span
                  key={u}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-card/60 border border-border text-sm"
                >
                  <span className="text-xs text-muted-foreground">#{i + 1}</span>
                  <span className="text-foreground">@{u}</span>
                </span>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        <div className="mt-8 grid lg:grid-cols-[2fr_1fr] gap-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.6 }}
          >
            <GlassCard className="p-3 h-[640px] relative overflow-hidden">
              <div className="absolute top-5 left-5 z-10">
                <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Network</div>
                <div className="text-sm text-foreground mt-1">Full social graph</div>
              </div>
              <NetworkGraph />
            </GlassCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <GlassCard className="p-5 h-[640px] overflow-auto">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground mb-4">Community Overview</div>
              <div className="space-y-3">
                {mockGroups.map((g, i) => (
                  <div key={g.id} className="rounded-xl border border-border bg-card/40 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ background: communityColors[i] }}
                        />
                        <div className="font-medium text-foreground">{g.name}</div>
                      </div>
                      <div className="text-xs text-muted-foreground">{g.size} members</div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {g.members.slice(0, 6).map((m) => (
                        <span key={m} className="text-[11px] px-2 py-0.5 rounded-md bg-card/70 border border-border text-muted-foreground">
                          @{m}
                        </span>
                      ))}
                      {g.members.length > 6 && (
                        <span className="text-[11px] px-2 py-0.5 text-muted-foreground">+{g.members.length - 6}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </main>
  );
}