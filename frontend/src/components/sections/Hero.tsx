"use client";

import { useTypingAnimation } from "@/hooks/useTypingAnimation";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import AnimatedButton from "@/components/ui/animated-button";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";

// Client-only WebGL layer. `ssr: false` is legal here because this module is a
// Client Component; the canvas never renders on the server (no `window` there).
const HeroBackground = dynamic(() => import("@/components/three/HeroBackground"), {
  ssr: false,
});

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
  // Only mount the WebGL layer on ≥md screens — keeps it off mobile entirely
  // (the chunk isn't even requested), matching the desktop-only Lottie.
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const lines = displayed.split("\n");

  return (
    <section className="relative min-h-[580px] mt-14 flex items-center rounded-bl-[100px] bg-[#ddd0d0] dark:bg-[#141720] overflow-hidden">
      {isDesktop && <HeroBackground />}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-8 py-16 flex items-center justify-between gap-8">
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

        {/* Lottie — desktop only */}
        <div className="hidden md:block flex-shrink-0">
          <LottieHero />
        </div>
      </div>
    </section>
  );
}

function LottieHero() {
  return (
    // @ts-expect-error lottie-player is a web component
    <lottie-player
      src="https://lottie.host/5d685b3f-3839-48ca-adcf-6ac119e46c89/hLClBwVVzG.json"
      background="transparent"
      speed="1"
      class="w-130 h-130"
      autoplay
      loop
    />
  );
}
