import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Activity, Users, Link2, GitFork, Crown, Layers, ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { NetworkGraph } from "@/components/graph/NetworkGraph";
import type { NetworkFriendship, NetworkGroup, NetworkUser } from "@/components/graph/NetworkGraph";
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

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";
const groupColor = (index: number) => `hsl(${(index * 137.508 + 275) % 360} 82% 62%)`;

type StatsResponse = {
  total_users: number;
  total_friendships: number;
  avg_friendships_per_user: number;
  largest_group_size: number;
  most_friends_user: number[];
};

type MostConnectedResponse = {
  count: number;
  users: Array<NetworkUser & { friends_count: number }>;
};

type GroupsResponse = {
  groups_count: number;
  groups: NetworkGroup[];
};

type FriendshipsResponse = {
  count: number;
  friendships: NetworkFriendship[];
};

type StatusData = {
  stats: StatsResponse;
  mostConnected: MostConnectedResponse;
  users: NetworkUser[];
  groups: NetworkGroup[];
  friendships: NetworkFriendship[];
};

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof body.detail === "string" ? body.detail : "Network data could not be loaded.");
  return body as T;
}

async function loadStatus(): Promise<StatusData> {
  const stats = await request<StatsResponse>("/analysis/stats");
  const mostConnected = await request<MostConnectedResponse>("/analysis/most-connected");
  const groups = await request<GroupsResponse>("/analysis/groups");
  const [usersById, friendships] = await Promise.all([
    request<Record<string, Omit<NetworkUser, "id">>>("/users/"),
    request<FriendshipsResponse>("/friendships/"),
  ]);

  return {
    stats,
    mostConnected,
    users: Object.entries(usersById).map(([id, user]) => ({ id: Number(id), ...user })).sort((a, b) => a.id - b.id),
    groups: groups.groups,
    friendships: friendships.friendships,
  };
}

function StatusPage() {
  const [data, setData] = useState<StatusData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void loadStatus().then((loaded) => { if (active) setData(loaded); }).catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : "Network data could not be loaded."); });
    return () => { active = false; };
  }, []);

  const stats: Array<{ icon: LucideIcon; label: string; value: string }> = [
    { icon: Users, label: "Total Users", value: data ? String(data.stats.total_users) : "—" },
    { icon: Link2, label: "Total Friendships", value: data ? String(data.stats.total_friendships) : "—" },
    { icon: GitFork, label: "Avg Friendships / User", value: data ? data.stats.avg_friendships_per_user.toFixed(2) : "—" },
    { icon: Layers, label: "Largest Network Group", value: data ? String(data.stats.largest_group_size) : "—" },
  ];

  return (
    <main className="pt-28 pb-16 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <motion.nav initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-foreground">Home</Link><ChevronRight className="h-3.5 w-3.5" /><span className="text-foreground">Status</span>
        </motion.nav>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="flex items-start gap-4 mb-10">
          <div className="shrink-0 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sg-purple to-sg-cyan glow-purple"><Activity className="h-6 w-6 text-background" strokeWidth={2.2} /></div>
          <div><h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Network Console</h1><p className="mt-1.5 text-muted-foreground max-w-xl">Live snapshot of the social graph — stats, communities, and the full visualization.</p></div>
        </motion.div>

        {error && <div className="mb-6 rounded-xl border border-sg-red/30 bg-sg-red/10 px-4 py-3 text-sm text-sg-red">{error}</div>}

        <motion.div variants={stagger(0.06)} initial="hidden" whileInView="visible" viewport={viewportOnce} className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map(({ icon: Icon, label, value }) => (
            <motion.div key={label} variants={fadeUp}><GlassCard className="p-5"><div className="flex items-center justify-between"><div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</div><Icon className="h-4 w-4 text-muted-foreground" /></div><div className="mt-3 text-3xl font-semibold tracking-tight text-gradient">{value}</div></GlassCard></motion.div>
          ))}
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce} className="mt-4">
          <GlassCard className="p-5">
            <div className="flex items-center gap-2 mb-3"><Crown className="h-4 w-4 text-sg-cyan" /><div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Most Connected</div></div>
            <div className="flex flex-wrap gap-2">
              {data?.mostConnected.users.map((user, index) => <span key={user.id} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-card/60 border border-border text-sm"><span className="text-xs text-muted-foreground">#{index + 1}</span><span className="text-foreground">@{user.username}</span><span className="text-xs text-muted-foreground">{user.friends_count} friends</span></span>)}
              {data && data.mostConnected.users.length === 0 && <span className="text-sm text-muted-foreground">No users available.</span>}
              {!data && !error && <span className="text-sm text-muted-foreground">Loading...</span>}
            </div>
          </GlassCard>
        </motion.div>

        <div className="mt-8 grid lg:grid-cols-[2fr_1fr] gap-4">
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={viewportOnce} transition={{ duration: 0.6 }}>
            <GlassCard className="p-3 h-[640px] relative overflow-hidden">
              <div className="absolute top-5 left-5 z-10"><div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Network</div><div className="text-sm text-foreground mt-1">Full social graph</div></div>
              {data ? <NetworkGraph users={data.users} friendships={data.friendships} groups={data.groups} /> : <div className="h-full flex items-center justify-center text-sm text-muted-foreground">{error ? "Graph unavailable" : "Loading graph..."}</div>}
            </GlassCard>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={viewportOnce} transition={{ duration: 0.6, delay: 0.1 }}>
            <GlassCard className="p-5 h-[640px] overflow-auto">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground mb-4">Community Overview</div>
              <div className="space-y-3">
                {data?.groups.map((group, index) => (
                  <div key={group.group_id} className="rounded-xl border border-border bg-card/40 p-4">
                    <div className="flex items-center justify-between"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: groupColor(index) }} /><div className="font-medium text-foreground">Group {index + 1}</div></div><div className="text-xs text-muted-foreground">{group.size} members</div></div>
                    <div className="mt-3 flex flex-wrap gap-1.5">{group.members.slice(0, 6).map((member) => <span key={member.id} className="text-[11px] px-2 py-0.5 rounded-md bg-card/70 border border-border text-muted-foreground">@{member.username}</span>)}{group.members.length > 6 && <span className="text-[11px] px-2 py-0.5 text-muted-foreground">+{group.members.length - 6}</span>}</div>
                  </div>
                ))}
                {!data && <div className="text-sm text-muted-foreground">{error ? "Communities unavailable" : "Loading communities..."}</div>}
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
