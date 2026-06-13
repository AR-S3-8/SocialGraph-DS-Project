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

type Mode = "edit" | "delete";

function EditDeleteUserPage() {
  const [mode, setMode] = useState<Mode>("edit");
  const [username, setUsername] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [result, setResult] = useState<"edited" | "deleted" | null>(null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "edit") setResult("edited");
    else if (confirmed) setResult("deleted");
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
            {(["edit", "delete"] as Mode[]).map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => { setMode(m); setResult(null); setConfirmed(false); }}
                className={`flex-1 h-10 rounded-lg text-sm capitalize border transition-colors ${
                  mode === m
                    ? "bg-gradient-to-r from-sg-purple to-sg-cyan text-background border-transparent"
                    : "bg-card/50 border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {m} User
              </button>
            ))}
          </div>

          <Field label="Username">
            <TextInput value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. alireza" />
          </Field>

          {mode === "edit" ? (
            <>
              <Field label="New Username">
                <TextInput value={newUsername} onChange={(e) => setNewUsername(e.target.value)} placeholder="new handle" />
              </Field>
              <Field label="Full Name">
                <TextInput value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Updated full name" />
              </Field>
              <PrimaryButton type="submit"><Save className="h-4 w-4" /> Save Changes</PrimaryButton>
            </>
          ) : (
            <>
              <div className="rounded-xl border border-sg-red/40 bg-sg-red/10 p-4 flex gap-3">
                <AlertTriangle className="h-5 w-5 text-sg-red shrink-0 mt-0.5" />
                <div className="text-sm">
                  <div className="text-foreground font-medium">This action is permanent.</div>
                  <div className="text-muted-foreground mt-1">All friendships involving this user will also be removed.</div>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-muted-foreground select-none">
                <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="h-4 w-4 accent-sg-purple" />
                I understand and want to delete this user
              </label>
              <button
                type="submit"
                disabled={!confirmed}
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-sg-red/90 text-background font-medium hover:bg-sg-red transition-colors disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" /> Delete User
              </button>
            </>
          )}
        </form>
      }
      output={
        <AnimatePresence mode="wait">
          {result === "edited" ? (
            <motion.div key="edited" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center text-center">
              <CheckCircle2 className="h-14 w-14 text-sg-green mb-3" />
              <div className="text-foreground font-medium">User updated</div>
              <div className="text-sm text-muted-foreground mt-1">Changes have been recorded.</div>
            </motion.div>
          ) : result === "deleted" ? (
            <motion.div key="deleted" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center text-center">
              <Trash2 className="h-14 w-14 text-sg-red mb-3" />
              <div className="text-foreground font-medium">User deleted</div>
              <div className="text-sm text-muted-foreground mt-1">@{username || "user"} has been removed from the graph.</div>
            </motion.div>
          ) : (
            <EmptyState key="empty">Choose a mode and submit to see the result.</EmptyState>
          )}
        </AnimatePresence>
      }
    />
  );
}