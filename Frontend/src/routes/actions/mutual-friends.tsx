import { createFileRoute } from "@tanstack/react-router";
import { Users2 } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { Field, TextInput, PrimaryButton, EmptyState } from "@/components/ui/field";
import { mockMutuals } from "@/data/mock";

export const Route = createFileRoute("/actions/mutual-friends")({
  head: () => ({ meta: [{ title: "Mutual Friends — SocialGraph" }] }),
  component: MutualFriendsPage,
});

function MutualFriendsPage() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [shown, setShown] = useState(false);

  return (
    <PageShell
      icon={Users2}
      breadcrumb="Mutual Friends"
      title="Mutual Friends"
      description="Show shared connections between two users."
      input={
        <form onSubmit={(e) => { e.preventDefault(); setShown(true); }} className="space-y-4">
          <Field label="Username A"><TextInput value={a} onChange={(e) => setA(e.target.value)} placeholder="e.g. ali" /></Field>
          <Field label="Username B"><TextInput value={b} onChange={(e) => setB(e.target.value)} placeholder="e.g. sara" /></Field>
          <PrimaryButton type="submit">Find Mutuals</PrimaryButton>
        </form>
      }
      output={
        shown ? (
          <div className="max-h-[420px] overflow-y-auto pr-1 -mr-1 space-y-2">
            {mockMutuals.map((u, i) => (
              <motion.div
                key={u}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 rounded-xl border border-border bg-card/40 px-4 py-3"
              >
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-sg-purple to-sg-cyan flex items-center justify-center text-background text-xs font-semibold uppercase">
                  {u.slice(0, 2)}
                </div>
                <div className="text-foreground">@{u}</div>
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState>Submit two usernames to see their mutual friends.</EmptyState>
        )
      }
    />
  );
}