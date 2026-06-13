import { createFileRoute } from "@tanstack/react-router";
import { Users, X } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { Field, TextInput, PrimaryButton, EmptyState } from "@/components/ui/field";
import { mockFriendsList } from "@/data/mock";

export const Route = createFileRoute("/actions/user-friends")({
  head: () => ({ meta: [{ title: "User Friends — SocialGraph" }] }),
  component: UserFriendsPage,
});

function UserFriendsPage() {
  const [username, setUsername] = useState("");
  const [friends, setFriends] = useState<string[] | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setFriends(mockFriendsList);
  };

  const remove = (u: string) => setFriends((curr) => (curr ? curr.filter((x) => x !== u) : curr));

  return (
    <PageShell
      icon={Users}
      breadcrumb="User Friends"
      title="User Friends"
      description="List a user's direct connections and remove friendships."
      input={
        <form onSubmit={submit} className="space-y-4">
          <Field label="Username">
            <TextInput value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. alireza" />
          </Field>
          <PrimaryButton type="submit">Show Friends</PrimaryButton>
        </form>
      }
      output={
        friends === null ? (
          <EmptyState>Submit a username to load the friends list.</EmptyState>
        ) : friends.length === 0 ? (
          <EmptyState>No friends remaining.</EmptyState>
        ) : (
          <div className="max-h-[420px] overflow-y-auto pr-1 -mr-1 space-y-2">
            <AnimatePresence initial={false}>
              {friends.map((u) => (
                <motion.div
                  key={u}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center justify-between rounded-xl border border-border bg-card/40 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-sg-purple to-sg-cyan flex items-center justify-center text-background text-xs font-semibold uppercase">
                      {u.slice(0, 2)}
                    </div>
                    <div className="text-foreground">@{u}</div>
                  </div>
                  <button
                    onClick={() => remove(u)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-sg-red/15 text-sg-red border border-sg-red/30 hover:bg-sg-red/25 transition-colors"
                  >
                    <X className="h-3 w-3" /> Remove
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )
      }
    />
  );
}