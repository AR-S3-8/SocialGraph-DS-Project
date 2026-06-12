import { motion } from "framer-motion";
import { PlaygroundGraph } from "@/components/graph/PlaygroundGraph";
import { fadeUp, viewportOnce } from "@/lib/motion";

export function Playground() {
  return (
    <section id="playground" className="px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-muted-foreground mb-4">
            Interactive sandbox
          </div>
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight">
            The <span className="text-gradient">Playground</span>
          </h2>
          <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
            Add nodes, connect them, and drag the graph around. A live sandbox to feel graph structures.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.7 }}
          className="glass rounded-2xl overflow-hidden h-[520px] relative"
        >
          <PlaygroundGraph />
        </motion.div>
      </div>
    </section>
  );
}