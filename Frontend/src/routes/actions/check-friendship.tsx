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

function CheckFriendshipPage() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [result, setResult] = useState<null | "yes" | "no">(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    // Static illustrative output: deterministic by inputs but not a real algorithm.
    const hash = (a + b).length % 2;
    setResult(hash === 0 ? "yes" : "no");
  };

  return (
    <PageShell
      icon={Link2}
      breadcrumb="Check Friendship"
      title="Check Friendship"
      description="Verify whether two users are directly connected."
      input={
        <form onSubmit={submit} className="space-y-4">
          <Field label="Username A">
            <TextInput value={a} onChange={(e) => setA(e.target.value)} placeholder="e.g. ali" />
          </Field>
          <Field label="Username B">
            <TextInput value={b} onChange={(e) => setB(e.target.value)} placeholder="e.g. sara" />
          </Field>
          <PrimaryButton type="submit">Check</PrimaryButton>
        </form>
      }
      output={
        <AnimatePresence mode="wait">
          {result === null ? (
            <EmptyState key="empty">Submit two usernames to check their connection.</EmptyState>
          ) : (
            <motion.div
              key={result}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 18 }}
              className="flex flex-col items-center text-center"
            >
              <div className="flex items-center gap-6">
                <Avatar name={a || "A"} />
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.15 }}
                  className={`h-16 w-16 rounded-full flex items-center justify-center ${
                    result === "yes" ? "bg-sg-green/20" : "bg-sg-red/20"
                  }`}
                >
                  {result === "yes" ? (
                    <CheckCircle2 className="h-10 w-10 text-sg-green" strokeWidth={2.2} />
                  ) : (
                    <XCircle className="h-10 w-10 text-sg-red" strokeWidth={2.2} />
                  )}
                </motion.div>
                <Avatar name={b || "B"} />
              </div>
              <div className="mt-6 text-foreground font-medium">
                {result === "yes" ? "These users are connected." : "These users are not connected."}
              </div>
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
      <div className="h-14 w-14 rounded-full bg-gradient-to-br from-sg-purple to-sg-cyan flex items-center justify-center text-background font-semibold uppercase">
        {name.slice(0, 2)}
      </div>
      <div className="mt-2 text-xs text-muted-foreground">@{name}</div>
    </div>
  );
}