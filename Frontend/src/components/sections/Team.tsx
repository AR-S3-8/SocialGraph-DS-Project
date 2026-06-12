import { motion } from "framer-motion";
import { Github } from "lucide-react";
import { fadeUp, stagger, viewportOnce } from "@/lib/motion";

const members: Array<{
  initials: string;
  name: string;
  glow: string;
  github?: string;
}> = [
  { initials: "AR", name: "Alireza Rasoulian", glow: "oklch(0.7 0.18 25)", github: "https://github.com/AR-S3-8" },
  { initials: "DK", name: "Daniel Kalantari", glow: "oklch(0.7 0.18 250)", github: "https://github.com/danielkalantari" },
  { initials: "SG", name: "Soheil Ghoshooni", glow: "oklch(0.75 0.16 150)", github: "https://github.com/soheil-programs" },
  { initials: "VS", name: "Vahid Shahidi", glow: "oklch(0.78 0.16 70)", github: "https://github.com/programs-code" },
];

export function Team() {
  return (
    <section id="team" className="px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight">
            The <span className="text-gradient">Team</span>
          </h2>
          <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
            Those who make this project together
          </p>
        </motion.div>

        <motion.div
          variants={stagger(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {members.map((m) => (
            <motion.div
              key={m.name}
              variants={fadeUp}
              whileHover={{ y: -4 }}
              className="group glass rounded-2xl p-6 flex flex-col items-center text-center transition-shadow hover:glow-purple"
            >
              <div className="relative">
                <div
                  className="absolute inset-0 rounded-full blur-xl opacity-50 group-hover:opacity-80 transition-opacity"
                  style={{ background: m.glow }}
                />
                <div
                  className="relative h-20 w-20 rounded-full flex items-center justify-center text-foreground text-xl font-semibold tracking-wider backdrop-blur-sm"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.22 0.05 265), oklch(0.16 0.04 265))",
                    boxShadow: `inset 0 0 0 1px oklch(1 0 0 / 0.08), 0 0 0 1px ${m.glow.replace(")", " / 0.35)")}, 0 0 22px -4px ${m.glow.replace(")", " / 0.45)")}`,
                  }}
                >
                  {m.initials}
                </div>
              </div>
              <div className="mt-4 font-medium text-foreground">{m.name}</div>
              {m.github ? (
                <a
                  href={m.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center justify-center h-8 w-8 rounded-full text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
                  aria-label={`${m.name} on GitHub`}
                >
                  <Github className="h-4 w-4" />
                </a>
              ) : (
                <div className="mt-2 h-8" aria-hidden="true" />
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}