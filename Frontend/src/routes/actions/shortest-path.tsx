import { createFileRoute } from "@tanstack/react-router";
import { Route as RouteIcon, ArrowRight } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { Field, TextInput, PrimaryButton, EmptyState } from "@/components/ui/field";

export const Route = createFileRoute("/actions/shortest-path")({
  head: () => ({ meta: [{ title: "Shortest Path — SocialGraph" }] }),
  component: ShortestPathPage,
});

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";
type User = { id: number; username: string; full_name: string };
type PathUser = { id: number; username: string };
type PathResponse = { start: number; target: number; path: PathUser[]; length: number };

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

function ShortestPathPage() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [result, setResult] = useState<PathResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const [userA, userB] = await Promise.all([resolveUser(a), resolveUser(b)]);
      if (userA.id === userB.id) {
        setResult({ start: userA.id, target: userB.id, path: [{ id: userA.id, username: userA.username }], length: 0 });
      } else {
        setResult(await request<PathResponse>(`/analysis/shortest-path?start=${userA.id}&target=${userB.id}`));
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The shortest path could not be found.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell
      icon={RouteIcon}
      breadcrumb="Shortest Path"
      title="Shortest Path"
      description="Trace the shortest path between two users in the graph."
      input={
        <form onSubmit={submit} className="space-y-4">
          <Field label="Username A"><TextInput value={a} onChange={(event) => setA(event.target.value)} placeholder="e.g. alireza" /></Field>
          <Field label="Username B"><TextInput value={b} onChange={(event) => setB(event.target.value)} placeholder="e.g. Nimaemam" /></Field>
          <PrimaryButton type="submit" disabled={loading}>{loading ? "Finding..." : "Find Path"}</PrimaryButton>
        </form>
      }
      output={
        <AnimatePresence mode="wait">
          {error ? <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-sg-red text-center">{error}</motion.div> : result ? (
            <motion.div key={`${result.start}-${result.target}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Path length: <span className="text-foreground">{result.length}</span></div>
              <div className="flex flex-wrap items-center gap-3">
                {result.path.map((user, index) => (
                  <motion.div key={user.id} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.15, type: "spring", stiffness: 240, damping: 16 }} className="flex items-center gap-3">
                    <div className="flex flex-col items-center"><div className="h-12 w-12 rounded-full bg-gradient-to-br from-sg-purple to-sg-cyan flex items-center justify-center text-background text-xs font-semibold uppercase glow-purple">{user.username.slice(0, 2)}</div><div className="mt-1.5 text-xs text-muted-foreground">@{user.username}</div></div>
                    {index < result.path.length - 1 && <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.15 + 0.1 }}><ArrowRight className="h-5 w-5 text-sg-cyan" /></motion.div>}
                  </motion.div>
                ))}
              </div>
              <div className="text-sm text-muted-foreground">{result.path.map((user) => user.username).join(" → ")}</div>
            </motion.div>
          ) : <EmptyState key="empty">Submit two usernames to see the shortest path.</EmptyState>}
        </AnimatePresence>
      }
    />
  );
}
