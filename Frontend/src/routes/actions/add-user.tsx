import { createFileRoute } from "@tanstack/react-router";
import { UserPlus, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { Field, TextInput, PrimaryButton, EmptyState } from "@/components/ui/field";

export const Route = createFileRoute("/actions/add-user")({
  head: () => ({ meta: [{ title: "Add User — SocialGraph" }] }),
  component: AddUserPage,
});

function AddUserPage() {
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitted, setSubmitted] = useState<{ username: string; fullName: string } | null>(null);

  const initials = fullName
    .trim()
    .split(/\s+/)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .slice(0, 2)
    .join("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !fullName.trim()) return;
    setSubmitted({ username: username.trim(), fullName: fullName.trim() });
  };

  return (
    <PageShell
      icon={UserPlus}
      breadcrumb="Add User"
      title="Add User"
      description="Register a new node in the social graph."
      input={
        <form onSubmit={submit} className="space-y-4">
          <Field label="Username">
            <TextInput value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. alireza" />
          </Field>
          <Field label="Full Name">
            <TextInput value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Alireza Rasoulian" />
          </Field>
          <PrimaryButton type="submit">Register User</PrimaryButton>
        </form>
      }
      output={
        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div
              key="ok"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 240, damping: 14 }}
                className="h-16 w-16 rounded-full bg-sg-green/20 flex items-center justify-center mb-4"
              >
                <CheckCircle2 className="h-9 w-9 text-sg-green" strokeWidth={2.2} />
              </motion.div>
              <div className="text-sm text-muted-foreground mb-4">Registration successful</div>

              <div className="w-full rounded-2xl border border-border bg-card/40 p-5 flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-gradient-to-br from-sg-purple to-sg-cyan flex items-center justify-center text-background font-semibold">
                  {initials || "?"}
                </div>
                <div className="text-left">
                  <div className="font-medium text-foreground">{submitted.fullName}</div>
                  <div className="text-sm text-muted-foreground">@{submitted.username}</div>
                </div>
              </div>
            </motion.div>
          ) : (
            <EmptyState key="empty">Submit the form to preview the new user.</EmptyState>
          )}
        </AnimatePresence>
      }
    />
  );
}