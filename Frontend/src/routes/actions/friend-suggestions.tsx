import { createFileRoute } from "@tanstack/react-router";
import { Sparkles, Plus, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { Field, TextInput, PrimaryButton, EmptyState } from "@/components/ui/field";

export const Route = createFileRoute("/actions/friend-suggestions")({
  head: () => ({ meta: [{ title: "Friend Suggestions — SocialGraph" }] }),
  component: FriendSuggestionsPage,
});

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";
type Mode = "suggestions" | "add";
type User = { id: number; username: string; full_name: string };
type SuggestionsResponse = { user_id: number; username: string; count: number; suggestions: User[] };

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

function FriendSuggestionsPage() {
  const [mode, setMode] = useState<Mode>("suggestions");
  const [username, setUsername] = useState("");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [result, setResult] = useState<SuggestionsResponse | null>(null);
  const [added, setAdded] = useState<{ a: string; b: string } | null>(null);
  const [accepted, setAccepted] = useState<Record<number, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadSuggestions = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setAccepted({});
    try {
      const user = await resolveUser(username);
      setResult(await request<SuggestionsResponse>(`/suggestions/friend-suggestions?user_id=${user.id}`));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Suggestions could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  const addFriendship = async (userA: User, userB: User) => {
    await request("/friendships/", { method: "POST", body: JSON.stringify({ user_a: userA.id, user_b: userB.id }) });
  };

  const addSuggested = async (suggested: User) => {
    if (!result) return;
    setError(null);
    try {
      await addFriendship({ id: result.user_id, username: result.username, full_name: "" }, suggested);
      setAccepted((current) => ({ ...current, [suggested.id]: true }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The friendship could not be added.");
    }
  };

  const addManual = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setAdded(null);
    try {
      const [userA, userB] = await Promise.all([resolveUser(a), resolveUser(b)]);
      await addFriendship(userA, userB);
      setAdded({ a: userA.username, b: userB.username });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The friendship could not be added.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell
      icon={Sparkles}
      breadcrumb="Friend Suggestions"
      title="Friend Suggestions"
      description="Discover potential connections, or add a friendship directly."
      input={
        <div className="space-y-5">
          <div className="flex gap-2">
            {(["suggestions", "add"] as Mode[]).map((item) => (
              <button key={item} onClick={() => { setMode(item); setResult(null); setAdded(null); setError(null); }} className={`flex-1 h-10 rounded-lg text-sm capitalize border transition-colors ${mode === item ? "bg-gradient-to-r from-sg-purple to-sg-cyan text-background border-transparent" : "bg-card/50 border-border text-muted-foreground hover:text-foreground"}`}>{item === "suggestions" ? "Suggestions" : "Add Friendship"}</button>
            ))}
          </div>
          {mode === "suggestions" ? (
            <form onSubmit={loadSuggestions} className="space-y-4">
              <Field label="Username"><TextInput value={username} onChange={(event) => setUsername(event.target.value)} placeholder="e.g. alireza" /></Field>
              <PrimaryButton type="submit" disabled={loading}>{loading ? "Loading..." : "Get Suggestions"}</PrimaryButton>
            </form>
          ) : (
            <form onSubmit={addManual} className="space-y-4">
              <Field label="Username A"><TextInput value={a} onChange={(event) => setA(event.target.value)} /></Field>
              <Field label="Username B"><TextInput value={b} onChange={(event) => setB(event.target.value)} /></Field>
              <PrimaryButton type="submit" disabled={loading}><Plus className="h-4 w-4" /> {loading ? "Adding..." : "Add Friendship"}</PrimaryButton>
            </form>
          )}
        </div>
      }
      output={
        error ? <div className="text-sm text-sg-red text-center">{error}</div> : mode === "suggestions" ? (
          result ? (
            result.suggestions.length ? (
              <div className="max-h-[420px] overflow-y-auto pr-1 -mr-1">
                <div className="text-xs uppercase tracking-[0.14em] text-muted-foreground mb-3">{result.count} suggestions for @{result.username}</div>
                <table className="w-full text-sm">
                  <thead><tr className="text-xs uppercase tracking-[0.14em] text-muted-foreground"><th className="text-left font-normal pb-2">Suggested User</th><th className="text-right font-normal pb-2">Action</th></tr></thead>
                  <tbody>
                    <AnimatePresence initial={false}>
                      {result.suggestions.map((suggestion, index) => (
                        <motion.tr key={suggestion.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.025, 0.4) }} className="border-t border-border/60">
                          <td className="py-3"><div className="text-foreground">@{suggestion.username}</div><div className="text-xs text-muted-foreground">{suggestion.full_name}</div></td>
                          <td className="py-3 text-right"><button onClick={() => void addSuggested(suggestion)} disabled={accepted[suggestion.id]} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs bg-sg-green/15 text-sg-green border border-sg-green/30 hover:bg-sg-green/25 disabled:opacity-60">{accepted[suggestion.id] ? <><CheckCircle2 className="h-3 w-3" /> Added</> : <><Plus className="h-3 w-3" /> Add</>}</button></td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            ) : <EmptyState>No suggestions were found for this user.</EmptyState>
          ) : <EmptyState>Submit a username to get suggestions.</EmptyState>
        ) : added ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center text-center"><CheckCircle2 className="h-14 w-14 text-sg-green mb-3" /><div className="text-foreground font-medium">Friendship added</div><div className="text-sm text-muted-foreground mt-1">@{added.a} ↔ @{added.b}</div></motion.div>
        ) : <EmptyState>Enter two usernames to add a friendship.</EmptyState>
      }
    />
  );
}
