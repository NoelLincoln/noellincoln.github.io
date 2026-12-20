"use client";

import { useEffect, useState } from "react";
import { useTypingAnimation } from "@/hooks/useTypingAnimation";
import AnimatedButton from "@/components/ui/animated-button";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { heroFacts } from "@/data/heroFacts";

// Client-only WebGL scene. `ssr: false` is legal here because this module is a
// Client Component; the canvas never renders on the server (no `window` there).
const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

const socials = [
  { label: "Twitter", href: "https://twitter.com/Noel_Lincoln", icon: "/social/twitter.svg" },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/noel-bryant/",
    icon: "/social/linkedin.svg",
  },
  { label: "Medium", href: "https://medium.com/@noelsobryant", icon: "/social/medium.svg" },
  { label: "GitHub", href: "https://github.com/NoelLincoln", icon: "/social/github.svg" },
];

export default function Hero() {
  const displayed = useTypingAnimation("Hi, I'm Noel.\nGlad to see you!", 65);
  // Mount the 3D scene only once the browser is idle, so the headline and
  // buttons paint first (and phones don't fetch three.js during load).
  const [showScene, setShowScene] = useState(false);
  useEffect(() => {
    const show = () => setShowScene(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(show, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(show, 1200);
    return () => clearTimeout(id);
  }, []);

  const lines = displayed.split("\n");

  return (
    <section className="relative min-h-[580px] mt-14 flex items-center rounded-bl-[100px] bg-[#ddd0d0] dark:bg-[#141720] overflow-hidden">
      <div className="relative max-w-7xl mx-auto w-full px-8 py-16 flex flex-col lg:flex-row items-center justify-between gap-8">
        {/* Text */}
        <motion.div
          className="flex flex-col gap-4 max-w-xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-5xl font-semibold text-[#172b4d] dark:text-[#e2e8f0] leading-tight min-h-[6rem]">
            {lines.map((line, i) => (
              <span key={i}>
                {line}
                {i < lines.length - 1 && <br />}
              </span>
            ))}
            <span className="inline-block w-[2px] h-[1em] bg-orange-400 ml-1 animate-pulse align-middle" />
          </h1>

          <p className="text-base md:text-lg text-[#344563] dark:text-[#94a3b8] leading-relaxed">
            Full-stack engineer with{" "}
            <strong className="text-[#172b4d] dark:text-[#e2e8f0]">5+ years</strong>&nbsp;shipping
            production software across healthcare, IoT, and SaaS — from React &amp; Next.js
            frontends to Rails &amp; Node backends. I champion{" "}
            <strong className="text-[#172b4d] dark:text-[#e2e8f0]">TDD</strong>, clean architecture,
            and have a track record of{" "}
            <strong className="text-[#172b4d] dark:text-[#e2e8f0]">measurable impact</strong>: 20%
            performance gains, 25% fewer bugs, and teams that ship with confidence.
          </p>

          <div className="flex flex-wrap gap-3 mt-1">
            <AnimatedButton href="#projects" variant="primary">
              View My Work
            </AnimatedButton>
            <AnimatedButton href="#contact" variant="outline">
              Get in Touch
            </AnimatedButton>
          </div>

          <div className="mt-2">
            <p className="text-xs font-semibold tracking-widest text-primary mb-3 uppercase">
              Let&apos;s Connect
            </p>
            <div className="flex gap-4">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="opacity-70 hover:opacity-100 transition-opacity"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.icon} alt={s.label} width={24} height={24} />
                </a>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Interactive scene; fixed height reserves its space so nothing shifts when it loads */}
        <div className="w-full max-w-[560px] lg:flex-1">
          <div className="h-[470px] sm:h-[540px] lg:h-[600px]">{showScene && <HeroScene />}</div>
          <ul className="sr-only" aria-label="Highlights">
            {heroFacts.map((f) => (
              <li key={f.title}>
                {f.title}: {f.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
