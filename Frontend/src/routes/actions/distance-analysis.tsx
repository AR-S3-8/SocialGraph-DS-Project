import { createFileRoute } from "@tanstack/react-router";
import { Ruler, Infinity as InfinityIcon } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { Field, TextInput, PrimaryButton, EmptyState } from "@/components/ui/field";

export const Route = createFileRoute("/actions/distance-analysis")({
  head: () => ({ meta: [{ title: "Distance Analysis — SocialGraph" }] }),
  component: DistanceAnalysisPage,
});

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";
type User = { id: number; username: string; full_name: string };
type DistanceRow = { user_id: number; username: string; distance: number | null };
type DistanceResponse = { source: number; source_username: string; distances: DistanceRow[] };

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof body.detail === "string" ? body.detail : "The request could not be completed.");
  return body as T;
}

async function resolveUser(username: string): Promise<User> {
  const users = await request<Record<string, Omit<User, "id">>>("/users/");
  const normalized = username.trim().toLowerCase();
  const match = Object.entries(users).find(([, user]) => user.username.toLowerCase() === normalized);
  if (!match) throw new Error(`User '${username.trim()}' was not found.`);
  return { id: Number(match[0]), ...match[1] };
}

function DistanceAnalysisPage() {
  const [username, setUsername] = useState("");
  const [result, setResult] = useState<DistanceResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const user = await resolveUser(username);
      setResult(await request<DistanceResponse>(`/analysis/distance?user_id=${user.id}`));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Distance analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell
      icon={Ruler}
      breadcrumb="Distance Analysis"
      title="Distance Analysis"
      description="Measure distances from a user to all others in the network."
      input={
        <form onSubmit={submit} className="space-y-4">
          <Field label="Username"><TextInput value={username} onChange={(event) => setUsername(event.target.value)} placeholder="e.g. alireza" /></Field>
          <PrimaryButton type="submit" disabled={loading}>{loading ? "Analyzing..." : "Analyze"}</PrimaryButton>
        </form>
      }
      output={
        error ? (
          <div className="text-sm text-sg-red text-center">{error}</div>
        ) : result ? (
          <div className="max-h-[440px] overflow-y-auto pr-1 -mr-1">
            <div className="text-xs uppercase tracking-[0.14em] text-muted-foreground mb-3">Distances from @{result.source_username}</div>
            <table className="w-full text-sm">
              <thead><tr className="text-xs uppercase tracking-[0.14em] text-muted-foreground"><th className="text-left font-normal pb-2">User</th><th className="text-right font-normal pb-2">Distance</th></tr></thead>
              <tbody>
                {result.distances.map((row, index) => (
                  <motion.tr key={row.user_id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.015, 0.5) }} className="border-t border-border/60">
                    <td className="py-3 text-foreground">@{row.username}</td>
                    <td className="py-3 text-right">
                      {row.distance !== null ? <span className="inline-flex items-center justify-center min-w-7 h-7 px-2 rounded-md bg-card/60 border border-border text-foreground">{row.distance}</span> : <span className="inline-flex items-center justify-center h-7 w-7 rounded-md bg-sg-red/15 text-sg-red border border-sg-red/30"><InfinityIcon className="h-3.5 w-3.5" /></span>}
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
