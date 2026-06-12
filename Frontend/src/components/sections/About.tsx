import { motion } from "framer-motion";
import { Network, GitBranch, Sparkles } from "lucide-react";
import { fadeUp, stagger, viewportOnce } from "@/lib/motion";

const points = [
  { icon: Network, title: "What it is", body: "An interactive surface for the classical operations of a social-network graph." },
  { icon: GitBranch, title: "Why graphs", body: "Friendships, communities, and reach are naturally modeled as nodes and edges." },
  { icon: Sparkles, title: "What to explore", body: "Open any operation, try the playground, or inspect the full network on Status." },
];

export function About() {
  return (
    <section id="about" className="px-6 py-24">
      <div className="mx-auto max-w-5xl">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight">
            About the <span className="text-gradient">Project</span>
          </h2>
        </motion.div>

        <motion.div
          variants={stagger(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid md:grid-cols-3 gap-4"
        >
          {points.map(({ icon: Icon, title, body }) => (
            <motion.div key={title} variants={fadeUp} className="glass rounded-2xl p-6">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-sg-purple to-sg-cyan mb-4">
                <Icon className="h-4 w-4 text-background" strokeWidth={2.2} />
              </div>
              <div className="font-semibold tracking-tight text-foreground">{title}</div>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{body}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}