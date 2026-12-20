"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import AnimatedButton from "@/components/ui/animated-button";
import { socials } from "@/data/socials";

const labelClass = "flex flex-col gap-1.5 text-sm font-medium text-[#172b4d] dark:text-slate-200";
const fieldClass =
  "rounded-lg px-4 bg-white dark:bg-slate-950 text-[#172b4d] dark:text-slate-100 placeholder-gray-500 dark:placeholder-slate-500 border border-[#dfe1ea] dark:border-slate-700 outline-none transition-shadow focus-visible:border-[#6070ff] focus-visible:ring-2 focus-visible:ring-[#6070ff]/40 text-sm font-normal";

export default function Contact() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = e.currentTarget;
    const data = new FormData(form);

    try {
      const res = await fetch("https://formspree.io/f/xoqzgvow", {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        setStatus("sent");
        form.reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="mt-12 px-6 py-20 md:py-24">
      <div className="max-w-6xl mx-auto grid gap-12 md:grid-cols-2 md:items-center">
        {/* Intro */}
        <motion.div
          className="flex flex-col gap-5"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#dfe1ea] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1 text-xs font-medium text-[#344563] dark:text-slate-300">
            <span className="h-2 w-2 rounded-full bg-green-500 ring-4 ring-green-500/20" />
            Open to new opportunities
          </span>
          <h2 className="text-4xl md:text-5xl font-bold leading-tight text-[#172b4d] dark:text-slate-100">
            Let&apos;s build something <span className="text-[#6070ff]">together.</span>
          </h2>
          <p className="max-w-md text-base md:text-lg leading-relaxed text-[#344563] dark:text-slate-400">
            If you have an application you are interested in developing, a feature that needs
            building, or a project that needs coding — I&apos;d love to help!
          </p>
          <div className="flex gap-3">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eef0ff] dark:bg-slate-800 transition-transform hover:-translate-y-0.5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.icon}
                  alt=""
                  width={20}
                  height={20}
                  className="dark:brightness-0 dark:invert dark:opacity-80"
                />
              </a>
            ))}
          </div>
          <p className="text-sm text-[#5e6c84] dark:text-slate-400">Usually replies within 24h</p>
        </motion.div>

        {/* Form card */}
        <motion.div
          className="rounded-2xl border border-[#e6e8f2] dark:border-slate-700 bg-white dark:bg-slate-900 p-6 md:p-8 shadow-[0_20px_50px_-20px_rgba(96,112,255,0.45)] dark:shadow-[0_20px_50px_-24px_rgba(96,112,255,0.35)]"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Name
                <input
                  type="text"
                  name="name"
                  placeholder="Jane Doe"
                  autoComplete="name"
                  maxLength={30}
                  required
                  className={`h-12 ${fieldClass}`}
                />
              </label>
              <label className={labelClass}>
                Email
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className={`h-12 ${fieldClass}`}
                />
              </label>
            </div>
            <label className={labelClass}>
              Message
              <textarea
                name="message"
                placeholder="Tell me about your project…"
                rows={6}
                maxLength={500}
                required
                className={`py-3 resize-none ${fieldClass}`}
              />
            </label>

            <AnimatedButton
              type="submit"
              variant="primary"
              disabled={status === "sending"}
              className="w-full py-3"
            >
              {status === "sending" ? "Sending…" : "Send message"}
            </AnimatedButton>

            {/* Always mounted so screen readers announce the text when it appears. */}
            <div role="status" aria-live="polite">
              {status === "sent" && (
                <p className="rounded-lg border border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-950/60 px-4 py-3 text-sm font-medium text-green-800 dark:text-green-200">
                  Message sent! I&apos;ll get back to you soon.
                </p>
              )}
              {status === "error" && (
                <p className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-200">
                  Something went wrong. Please try again.
                </p>
              )}
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
