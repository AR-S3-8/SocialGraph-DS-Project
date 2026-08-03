import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  UserPlus,
  UserCog,
  Users,
  CheckCircle2,
  Sparkles,
  Route as RouteIcon,
  Users2,
  Network,
  Ruler,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { DecorativeGraph } from "@/components/graph/DecorativeGraph";
import { fadeUp, stagger, viewportOnce } from "@/lib/motion";

interface Action { to: string; label: string; desc: string; icon: LucideIcon; large?: boolean }

const rows: Action[][] = [
  [{ to: "/actions/add-user", label: "Add User", desc: "Register a new node in the social graph.", icon: UserPlus, large: true }],
  [
    { to: "/actions/edit-delete-user", label: "Edit / Delete User", desc: "Update or remove an existing user.", icon: UserCog },
    { to: "/actions/user-friends", label: "User Friends", desc: "List a user's direct connections.", icon: Users },
  ],
  [
    { to: "/actions/check-friendship", label: "Check Friendship", desc: "Verify if two users are connected.", icon: CheckCircle2 },
    { to: "/actions/friend-suggestions", label: "Friend Suggestions", desc: "Discover potential connections.", icon: Sparkles },
  ],
  [
    { to: "/actions/shortest-path", label: "Shortest Path", desc: "Trace the shortest route between users.", icon: RouteIcon },
    { to: "/actions/mutual-friends", label: "Mutual Friends", desc: "Show shared connections between two users.", icon: Users2 },
  ],
  [
    { to: "/actions/network-groups", label: "Network Groups", desc: "Detect and list connected groups.", icon: Network },
    { to: "/actions/distance-analysis", label: "Distance Analysis", desc: "Measure distances from a user to all others.", icon: Ruler },
  ],
];

export function Actions() {
  return (
    <section id="actions" className="px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="text-center mb-14"
        >
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight">
            Graph <span className="text-gradient">Operations</span>
          </h2>
          <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
            Every classic social-graph primitive, each with its own focused workspace.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 items-stretch">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={viewportOnce}
            transition={{ duration: 0.7 }}
            className="glass rounded-2xl p-4 min-h-[480px] relative overflow-hidden"
          >
            <DecorativeGraph />
            <div className="absolute top-5 left-5">
              <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Live</div>
              <div className="text-sm text-foreground mt-1">Decorative network</div>
            </div>
          </motion.div>

          <motion.div
            variants={stagger(0.06)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="flex flex-col gap-3"
          >
            {rows.map((row, i) => (
              <div key={i} className={`grid ${row.length === 1 ? "grid-cols-1" : "grid-cols-2"} gap-3`}>
                {row.map((a) => (
                  <ActionCard key={a.to} action={a} />
                ))}
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function ActionCard({ action }: { action: Action }) {
  const Icon = action.icon;
  return (
    <motion.div variants={fadeUp} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 260, damping: 22 }}>
      <Link
        to={action.to}
        className={`group relative block glass rounded-xl p-4 h-full overflow-hidden transition-shadow hover:glow-purple ${
          action.large ? "min-h-[110px]" : "min-h-[92px]"
        }`}
      >
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br from-sg-purple/10 via-transparent to-sg-cyan/10" />
        <div className="relative flex items-start gap-3">
          <div
            className={`shrink-0 inline-flex items-center justify-center rounded-lg bg-gradient-to-br from-sg-purple to-sg-cyan ${
              action.large ? "h-11 w-11" : "h-9 w-9"
            }`}
          >
            <Icon className={`text-background ${action.large ? "h-5 w-5" : "h-4 w-4"}`} strokeWidth={2.2} />
          </div>
          <div>
            <div className={`font-semibold tracking-tight text-foreground ${action.large ? "text-lg" : "text-sm"}`}>
              {action.label}
            </div>
            <div className="text-xs text-muted-foreground mt-1 leading-relaxed">{action.desc}</div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}