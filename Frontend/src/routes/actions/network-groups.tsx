import { createFileRoute } from "@tanstack/react-router";
import { Network } from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { EmptyState } from "@/components/ui/field";

export const Route = createFileRoute("/actions/network-groups")({
  head: () => ({ meta: [{ title: "Network Groups — SocialGraph" }] }),
  component: NetworkGroupsPage,
});

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";
type Member = { id: number; username: string; full_name: string };
type Group = { id: number; size: number; members: Member[] };
type GroupsResponse = { count: number; groups: Group[] };

const groupColor = (index: number) => `hsl(${(index * 137.508 + 275) % 360} 82% 62%)`;

async function loadGroups(): Promise<GroupsResponse> {
  const response = await fetch(`${API_BASE}/suggestions/network-groups`);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof body.detail === "string" ? body.detail : "Network groups could not be loaded.");
  return body as GroupsResponse;
}

function NetworkGroupsPage() {
  const [result, setResult] = useState<GroupsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void loadGroups().then((data) => { if (active) setResult(data); }).catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : "Network groups could not be loaded."); });
    return () => { active = false; };
  }, []);

  return (
    <PageShell
      icon={Network}
      breadcrumb="Network Groups"
      title="Network Groups"
      description="The connected groups discovered in the current graph."
      input={
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">This operation runs on the full network and requires no input.</div>
          <div className="rounded-2xl border border-border bg-card/40 p-5"><div className="text-xs uppercase tracking-[0.16em] text-muted-foreground mb-2">Total groups</div><div className="text-5xl font-semibold text-gradient">{result?.count ?? "—"}</div></div>
        </div>
      }
      output={
        error ? <div className="text-sm text-sg-red text-center">{error}</div> : result ? (
          <div className="max-h-[460px] overflow-y-auto pr-1 -mr-1 grid sm:grid-cols-2 gap-3">
            {result.groups.map((group, index) => (
              <motion.div key={group.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }} className="rounded-xl border border-border bg-card/40 p-4">
                <div className="flex items-center justify-between"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: groupColor(index) }} /><div className="font-medium text-foreground">Group {index + 1}</div></div><div className="text-xs text-muted-foreground">{group.size}</div></div>
                <div className="mt-3 flex flex-wrap gap-1.5">{group.members.map((member) => <span key={member.id} className="text-[11px] px-2 py-0.5 rounded-md bg-card/70 border border-border text-muted-foreground">@{member.username}</span>)}</div>
              </motion.div>
            ))}
          </div>
        ) : <EmptyState>Loading network groups...</EmptyState>
      }
    />
  );
}
