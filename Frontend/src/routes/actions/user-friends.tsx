import { createFileRoute } from "@tanstack/react-router";
import { Users, X } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { Field, TextInput, PrimaryButton, EmptyState } from "@/components/ui/field";

export const Route = createFileRoute("/actions/user-friends")({
  head: () => ({ meta: [{ title: "User Friends — SocialGraph" }] }),
  component: UserFriendsPage,
});

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";
type User = { id: number; username: string; full_name: string };
type FriendsResponse = { user_id: number; username: string; friends: User[]; count: number };

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers: { "Content-Type": "application/json" } });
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

function UserFriendsPage() {
  const [username, setUsername] = useState("");
  const [result, setResult] = useState<FriendsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [removing, setRemoving] = useState<number | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const user = await resolveUser(username);
      setResult(await request<FriendsResponse>(`/users/${user.id}/friends`));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The friends list could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  const remove = async (friend: User) => {
    if (!result) return;
    setRemoving(friend.id);
    setError(null);
    try {
      await request(`/friendships/?user_a=${result.user_id}&user_b=${friend.id}`, { method: "DELETE" });
      setResult((current) => current ? { ...current, count: current.count - 1, friends: current.friends.filter((item) => item.id !== friend.id) } : current);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The friendship could not be removed.");
    } finally {
      setRemoving(null);
    }
  };

  return (
    <PageShell
      icon={Users}
      breadcrumb="User Friends"
      title="User Friends"
      description="List a user's direct connections and remove friendships."
      input={
        <form onSubmit={submit} className="space-y-4">
          <Field label="Username"><TextInput value={username} onChange={(event) => setUsername(event.target.value)} placeholder="e.g. alireza" /></Field>
          <PrimaryButton type="submit" disabled={loading}>{loading ? "Loading..." : "Show Friends"}</PrimaryButton>
        </form>
      }
      output={
        error ? <div className="text-sm text-sg-red text-center">{error}</div> : result === null ? <EmptyState>Submit a username to load the friends list.</EmptyState> : result.friends.length === 0 ? <EmptyState>@{result.username} has no friends.</EmptyState> : (
          <div className="max-h-[420px] overflow-y-auto pr-1 -mr-1 space-y-2">
            <div className="text-xs uppercase tracking-[0.14em] text-muted-foreground mb-3">{result.count} friends of @{result.username}</div>
            <AnimatePresence initial={false}>
              {result.friends.map((friend) => (
                <motion.div key={friend.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 20 }} className="flex items-center justify-between rounded-xl border border-border bg-card/40 px-4 py-3">
                  <div className="flex items-center gap-3"><div className="h-9 w-9 rounded-full bg-gradient-to-br from-sg-purple to-sg-cyan flex items-center justify-center text-background text-xs font-semibold uppercase">{friend.username.slice(0, 2)}</div><div><div className="text-foreground">@{friend.username}</div><div className="text-xs text-muted-foreground">{friend.full_name}</div></div></div>
                  <button onClick={() => void remove(friend)} disabled={removing === friend.id} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-sg-red/15 text-sg-red border border-sg-red/30 hover:bg-sg-red/25 transition-colors disabled:opacity-50"><X className="h-3 w-3" /> {removing === friend.id ? "Removing..." : "Remove"}</button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )
      }
    />
  );
}
