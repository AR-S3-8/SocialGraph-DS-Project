import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/sections/Hero";
import { Actions } from "@/components/sections/Actions";
import { Playground } from "@/components/sections/Playground";
import { About } from "@/components/sections/About";
import { Team } from "@/components/sections/Team";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SocialGraph — Graph-Based Social Network Analysis" },
      { name: "description", content: "An interactive graph-based social network analysis project built for a Data Structures course." },
      { property: "og:title", content: "SocialGraph" },
      { property: "og:description", content: "Graph operations, playground, and network visualization." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <Hero />
      <Actions />
      <Playground />
      <About />
      <Team />
    </>
  );
}
