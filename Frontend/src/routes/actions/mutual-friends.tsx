import { createFileRoute } from "@tanstack/react-router";
import { Users2 } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { Field, TextInput, PrimaryButton, EmptyState } from "@/components/ui/field";

export const Route = createFileRoute("/actions/mutual-friends")({
  head: () => ({ meta: [{ title: "Mutual Friends — SocialGraph" }] }),
  component: MutualFriendsPage,
});

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";
type User = { id: number; username: string; full_name: string };
type MutualResponse = { user_a: number; user_b: number; count: number; mutual_friends: User[] };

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

function MutualFriendsPage() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [result, setResult] = useState<MutualResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const [userA, userB] = await Promise.all([resolveUser(a), resolveUser(b)]);
      setResult(await request<MutualResponse>(`/friendships/mutual?user_a=${userA.id}&user_b=${userB.id}`));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Mutual friends could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell
      icon={Users2}
      breadcrumb="Mutual Friends"
      title="Mutual Friends"
      description="Show shared connections between two users."
      input={
        <form onSubmit={submit} className="space-y-4">
          <Field label="Username A"><TextInput value={a} onChange={(event) => setA(event.target.value)} placeholder="e.g. alireza" /></Field>
          <Field label="Username B"><TextInput value={b} onChange={(event) => setB(event.target.value)} placeholder="e.g. Soso_gh" /></Field>
          <PrimaryButton type="submit" disabled={loading}>{loading ? "Loading..." : "Find Mutuals"}</PrimaryButton>
        </form>
      }
      output={
        error ? <div className="text-sm text-sg-red text-center">{error}</div> : result ? (
          result.mutual_friends.length ? (
            <div className="max-h-[420px] overflow-y-auto pr-1 -mr-1 space-y-2">
              <div className="text-xs uppercase tracking-[0.14em] text-muted-foreground mb-3">{result.count} mutual friends</div>
              {result.mutual_friends.map((user, index) => (
                <motion.div key={user.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="flex items-center gap-3 rounded-xl border border-border bg-card/40 px-4 py-3">
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-sg-purple to-sg-cyan flex items-center justify-center text-background text-xs font-semibold uppercase">{user.username.slice(0, 2)}</div>
                  <div><div className="text-foreground">@{user.username}</div><div className="text-xs text-muted-foreground">{user.full_name}</div></div>
                </motion.div>
              ))}
            </div>
          ) : <EmptyState>These users have no mutual friends.</EmptyState>
        ) : <EmptyState>Submit two usernames to see their mutual friends.</EmptyState>
      }
    />
  );
}
