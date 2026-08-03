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

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

type ApiError = { detail?: string };

type User = {
  id: number;
  username: string;
  full_name: string;
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json" },
  });
  const body = (await response.json().catch(() => ({}))) as ApiError;
  if (!response.ok) throw new Error(body.detail ?? "The request could not be completed.");
  return body as T;
}

async function findUser(username: string): Promise<User> {
  const users = await request<Record<string, Omit<User, "id">>>("/users/");
  const match = Object.entries(users).find(([, user]) => user.username === username);
  if (!match) throw new Error(`User '${username}' was created but could not be loaded.`);
  return { id: Number(match[0]), ...match[1] };
}

function AddUserPage() {
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitted, setSubmitted] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const initials = (submitted?.full_name ?? fullName)
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .slice(0, 2)
    .join("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanUsername = username.trim();
    const cleanFullName = fullName.trim();
    if (!cleanUsername || !cleanFullName) return;

    setLoading(true);
    setError(null);
    setSubmitted(null);
    try {
      await request("/users/", {
        method: "POST",
        body: JSON.stringify({ username: cleanUsername, full_name: cleanFullName }),
      });
      setSubmitted(await findUser(cleanUsername));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The user could not be registered.");
    } finally {
      setLoading(false);
    }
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
            <TextInput value={username} onChange={(event) => setUsername(event.target.value)} placeholder="e.g. alireza" />
          </Field>
          <Field label="Full Name">
            <TextInput value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="e.g. Alireza Rasoulian" />
          </Field>
          <PrimaryButton type="submit" disabled={loading}>{loading ? "Registering..." : "Register User"}</PrimaryButton>
        </form>
      }
      output={
        <AnimatePresence mode="wait">
          {error ? (
            <motion.div key="error" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-sm text-sg-red text-center">
              {error}
            </motion.div>
          ) : submitted ? (
            <motion.div key="ok" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col items-center text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 240, damping: 14 }} className="h-16 w-16 rounded-full bg-sg-green/20 flex items-center justify-center mb-4">
                <CheckCircle2 className="h-9 w-9 text-sg-green" strokeWidth={2.2} />
              </motion.div>
              <div className="text-sm text-muted-foreground mb-4">Registration successful · ID {submitted.id}</div>
              <div className="w-full rounded-2xl border border-border bg-card/40 p-5 flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-gradient-to-br from-sg-purple to-sg-cyan flex items-center justify-center text-background font-semibold">{initials || "?"}</div>
                <div className="text-left">
                  <div className="font-medium text-foreground">{submitted.full_name}</div>
                  <div className="text-sm text-muted-foreground">@{submitted.username}</div>
                </div>
              </div>
            </motion.div>
          ) : (
            <EmptyState key="empty">Submit the form to register a new user.</EmptyState>
          )}
        </AnimatePresence>
      }
    />
  );
}
