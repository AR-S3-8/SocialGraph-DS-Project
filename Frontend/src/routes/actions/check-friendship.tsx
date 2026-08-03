import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, XCircle, Link2 } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { Field, TextInput, PrimaryButton, EmptyState } from "@/components/ui/field";

export const Route = createFileRoute("/actions/check-friendship")({
  head: () => ({ meta: [{ title: "Check Friendship — SocialGraph" }] }),
  component: CheckFriendshipPage,
});

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

type User = { id: number; username: string; full_name: string };
type CheckResponse = { user_a_username: string; user_b_username: string; connected: boolean };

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

function CheckFriendshipPage() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [result, setResult] = useState<CheckResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const [userA, userB] = await Promise.all([resolveUser(a), resolveUser(b)]);
      setResult(await request<CheckResponse>(`/friendships/check?user_a=${userA.id}&user_b=${userB.id}`));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The connection could not be checked.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell
      icon={Link2}
      breadcrumb="Check Friendship"
      title="Check Friendship"
      description="Verify whether two users are connected in the graph."
      input={
        <form onSubmit={submit} className="space-y-4">
          <Field label="Username A"><TextInput value={a} onChange={(event) => setA(event.target.value)} placeholder="e.g. alireza" /></Field>
          <Field label="Username B"><TextInput value={b} onChange={(event) => setB(event.target.value)} placeholder="e.g. Nimaemam" /></Field>
          <PrimaryButton type="submit" disabled={loading}>{loading ? "Checking..." : "Check"}</PrimaryButton>
        </form>
      }
      output={
        <AnimatePresence mode="wait">
          {error ? (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-sg-red text-center">{error}</motion.div>
          ) : result === null ? (
            <EmptyState key="empty">Submit two usernames to check their connection.</EmptyState>
          ) : (
            <motion.div key={`${result.user_a_username}-${result.user_b_username}-${result.connected}`} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 240, damping: 18 }} className="flex flex-col items-center text-center">
              <div className="flex items-center gap-6">
                <Avatar name={result.user_a_username} />
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.15 }} className={`h-16 w-16 rounded-full flex items-center justify-center ${result.connected ? "bg-sg-green/20" : "bg-sg-red/20"}`}>
                  {result.connected ? <CheckCircle2 className="h-10 w-10 text-sg-green" strokeWidth={2.2} /> : <XCircle className="h-10 w-10 text-sg-red" strokeWidth={2.2} />}
                </motion.div>
                <Avatar name={result.user_b_username} />
              </div>
              <div className="mt-6 text-foreground font-medium">{result.connected ? "These users are connected." : "These users are not connected."}</div>
            </motion.div>
          )}
        </AnimatePresence>
      }
    />
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="h-14 w-14 rounded-full bg-gradient-to-br from-sg-purple to-sg-cyan flex items-center justify-center text-background font-semibold uppercase">{name.slice(0, 2)}</div>
      <div className="mt-2 text-xs text-muted-foreground">@{name}</div>
    </div>
  );
}
