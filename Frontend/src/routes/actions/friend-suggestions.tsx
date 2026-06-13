import { createFileRoute } from "@tanstack/react-router";
import { Sparkles, Plus, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { Field, TextInput, PrimaryButton, EmptyState } from "@/components/ui/field";
import { mockSuggestions } from "@/data/mock";

export const Route = createFileRoute("/actions/friend-suggestions")({
  head: () => ({ meta: [{ title: "Friend Suggestions — SocialGraph" }] }),
  component: FriendSuggestionsPage,
});

type Mode = "suggestions" | "add";

function FriendSuggestionsPage() {
  const [mode, setMode] = useState<Mode>("suggestions");
  const [username, setUsername] = useState("");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [shown, setShown] = useState(false);
  const [added, setAdded] = useState(false);
  const [accepted, setAccepted] = useState<Record<string, boolean>>({});

  return (
    <PageShell
      icon={Sparkles}
      breadcrumb="Friend Suggestions"
      title="Friend Suggestions"
      description="Discover potential connections, or add a friendship directly."
      input={
        <div className="space-y-5">
          <div className="flex gap-2">
            {(["suggestions", "add"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setShown(false); setAdded(false); }}
                className={`flex-1 h-10 rounded-lg text-sm capitalize border transition-colors ${
                  mode === m
                    ? "bg-gradient-to-r from-sg-purple to-sg-cyan text-background border-transparent"
                    : "bg-card/50 border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {m === "suggestions" ? "Suggestions" : "Add Friendship"}
              </button>
            ))}
          </div>

          {mode === "suggestions" ? (
            <form onSubmit={(e) => { e.preventDefault(); setShown(true); }} className="space-y-4">
              <Field label="Username">
                <TextInput value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. alireza" />
              </Field>
              <PrimaryButton type="submit">Get Suggestions</PrimaryButton>
            </form>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setAdded(true); }} className="space-y-4">
              <Field label="Username A"><TextInput value={a} onChange={(e) => setA(e.target.value)} /></Field>
              <Field label="Username B"><TextInput value={b} onChange={(e) => setB(e.target.value)} /></Field>
              <PrimaryButton type="submit"><Plus className="h-4 w-4" /> Add Friendship</PrimaryButton>
            </form>
          )}
        </div>
      }
      output={
        mode === "suggestions" ? (
          shown ? (
            <div className="max-h-[420px] overflow-y-auto pr-1 -mr-1">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                    <th className="text-left font-normal pb-2">Suggested</th>
                    <th className="text-left font-normal pb-2">Mutual</th>
                    <th className="text-right font-normal pb-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence initial={false}>
                    {mockSuggestions.map((s, i) => (
                      <motion.tr
                        key={s.username}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="border-t border-border/60"
                      >
                        <td className="py-3">@{s.username}</td>
                        <td className="py-3 text-muted-foreground">
                          via @{s.mutual} <span className="text-xs">· {s.count} mutual</span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => setAccepted((a) => ({ ...a, [s.username]: true }))}
                            disabled={accepted[s.username]}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs bg-sg-green/15 text-sg-green border border-sg-green/30 hover:bg-sg-green/25 disabled:opacity-60"
                          >
                            {accepted[s.username] ? <><CheckCircle2 className="h-3 w-3" /> Added</> : <><Plus className="h-3 w-3" /> Add</>}
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState>Submit a username to get suggestions.</EmptyState>
          )
        ) : added ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center text-center">
            <CheckCircle2 className="h-14 w-14 text-sg-green mb-3" />
            <div className="text-foreground font-medium">Friendship added</div>
            <div className="text-sm text-muted-foreground mt-1">@{a || "A"} ↔ @{b || "B"}</div>
          </motion.div>
        ) : (
          <EmptyState>Enter two usernames to add a friendship.</EmptyState>
        )
      }
    />
  );
}