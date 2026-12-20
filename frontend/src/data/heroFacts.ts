// Content mirrors the hero and About copy; keep them in sync.
// `ink` is the text colour on `color`, chosen for WCAG AA contrast.
export type HeroItem = "monitor" | "server" | "cloud" | "rocket" | "flag";
export type HeroFact = { item: HeroItem; title: string; text: string; color: string; ink: string };

export const heroFacts: HeroFact[] = [
  {
    item: "monitor",
    title: "Frontend",
    text: "TypeScript · React · Next.js · Tailwind",
    color: "#4f46e5",
    ink: "#ffffff",
  },
  {
    item: "server",
    title: "Backend",
    text: "Rails · Node · Python",
    color: "#f59e0b",
    ink: "#172b4d",
  },
  {
    item: "cloud",
    title: "Cloud & DevOps",
    text: "AWS · GCP · Docker · Kubernetes",
    color: "#06b6d4",
    ink: "#172b4d",
  },
  {
    item: "rocket",
    title: "Impact",
    text: "20% performance gains · 25% fewer bugs · TDD champion",
    color: "#22c55e",
    ink: "#172b4d",
  },
  {
    item: "flag",
    title: "Ownership",
    text: "5+ years shipping production software across healthcare, IoT & SaaS",
    color: "#9333ea",
    ink: "#ffffff",
  },
];
