import { createFileRoute } from "@tanstack/react-router";
import { UserCog, AlertTriangle, CheckCircle2, Trash2, Save } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { Field, TextInput, PrimaryButton, EmptyState } from "@/components/ui/field";

export const Route = createFileRoute("/actions/edit-delete-user")({
  head: () => ({ meta: [{ title: "Edit / Delete User — SocialGraph" }] }),
  component: EditDeleteUserPage,
});

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";
type Mode = "edit" | "delete";
type User = { id: number; username: string; full_name: string };
type Result = { type: "edited" | "deleted"; username: string; fullName?: string };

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

function EditDeleteUserPage() {
  const [mode, setMode] = useState<Mode>("edit");
  const [username, setUsername] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (mode === "delete" && !confirmed) return;
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const user = await resolveUser(username);
      if (mode === "edit") {
        const payload: Record<string, string> = {};
        if (newUsername.trim()) payload.new_username = newUsername.trim();
        if (fullName.trim()) payload.new_full_name = fullName.trim();
        if (Object.keys(payload).length === 0) throw new Error("Enter at least one new value.");
        await request(`/users/${user.id}`, { method: "PUT", body: JSON.stringify(payload) });
        const updatedUsername = payload.new_username ?? user.username;
        setResult({ type: "edited", username: updatedUsername, fullName: payload.new_full_name ?? user.full_name });
      } else {
        await request(`/users/${user.id}`, { method: "DELETE" });
        setResult({ type: "deleted", username: user.username });
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The operation could not be completed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell
      icon={UserCog}
      breadcrumb="Edit / Delete User"
      title="Edit / Delete User"
      description="Update an existing user, or remove them from the graph."
      input={
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="flex gap-2">
            {(["edit", "delete"] as Mode[]).map((item) => (
              <button type="button" key={item} onClick={() => { setMode(item); setResult(null); setError(null); setConfirmed(false); }} className={`flex-1 h-10 rounded-lg text-sm capitalize border transition-colors ${mode === item ? "bg-gradient-to-r from-sg-purple to-sg-cyan text-background border-transparent" : "bg-card/50 border-border text-muted-foreground hover:text-foreground"}`}>{item} User</button>
            ))}
          </div>
          <Field label="Username"><TextInput value={username} onChange={(event) => setUsername(event.target.value)} placeholder="e.g. alireza" /></Field>
          {mode === "edit" ? (
            <>
              <Field label="New Username"><TextInput value={newUsername} onChange={(event) => setNewUsername(event.target.value)} placeholder="leave blank to keep current" /></Field>
              <Field label="Full Name"><TextInput value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="leave blank to keep current" /></Field>
              <PrimaryButton type="submit" disabled={loading}><Save className="h-4 w-4" /> {loading ? "Saving..." : "Save Changes"}</PrimaryButton>
            </>
          ) : (
            <>
              <div className="rounded-xl border border-sg-red/40 bg-sg-red/10 p-4 flex gap-3"><AlertTriangle className="h-5 w-5 text-sg-red shrink-0 mt-0.5" /><div className="text-sm"><div className="text-foreground font-medium">This action is permanent.</div><div className="text-muted-foreground mt-1">All friendships involving this user will also be removed.</div></div></div>
              <label className="flex items-center gap-2 text-sm text-muted-foreground select-none"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} className="h-4 w-4 accent-sg-purple" />I understand and want to delete this user</label>
              <button type="submit" disabled={!confirmed || loading} className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-sg-red/90 text-background font-medium hover:bg-sg-red transition-colors disabled:opacity-40"><Trash2 className="h-4 w-4" /> {loading ? "Deleting..." : "Delete User"}</button>
            </>
          )}
        </form>
      }
      output={
        <AnimatePresence mode="wait">
          {error ? <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-sg-red text-center">{error}</motion.div> : result?.type === "edited" ? (
            <motion.div key="edited" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center text-center"><CheckCircle2 className="h-14 w-14 text-sg-green mb-3" /><div className="text-foreground font-medium">User updated</div><div className="text-sm text-muted-foreground mt-1">@{result.username} · {result.fullName}</div></motion.div>
          ) : result?.type === "deleted" ? (
            <motion.div key="deleted" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center text-center"><Trash2 className="h-14 w-14 text-sg-red mb-3" /><div className="text-foreground font-medium">User deleted</div><div className="text-sm text-muted-foreground mt-1">@{result.username} has been removed from the graph.</div></motion.div>
          ) : <EmptyState key="empty">Choose a mode and submit to see the result.</EmptyState>}
        </AnimatePresence>
      }
    />
  );
}
