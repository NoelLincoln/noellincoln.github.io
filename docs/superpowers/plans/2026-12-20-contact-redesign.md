# Contact Section Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the blue-block contact section with the split layout (direction A): intro, badge and socials on the left, and the form in a glowing card on the right.

**Architecture:** Two files change and one is created. The `socials` list moves into `src/data/socials.ts` so Hero and Contact share it. `Contact.tsx` is rewritten in place and keeps its Formspree submit logic.

**Tech Stack:** Next.js 16 / React 19, Tailwind v4, framer-motion, Vitest + Testing Library (jsdom).

**Spec:** `docs/superpowers/specs/2026-12-20-contact-redesign-design.md`

## Global Constraints

- Formspree endpoint unchanged: `https://formspree.io/f/xoqzgvow`, POST `FormData`, header `Accept: application/json`.
- Field names and limits unchanged: `name` (maxLength 30), `email` (type email), `message` (maxLength 500); all `required`.
- No email address is displayed anywhere in the section.
- Copy, verbatim: badge "Open to new opportunities"; headline "Let's build something together." with "together." in `#6070ff`; reply line "Usually replies within 24h"; button "Send message" ("Sending…" while sending); success "Message sent! I'll get back to you soon."; error "Something went wrong. Please try again."
- Keep the audit accessibility fixes: visible `<label>`s, `autoComplete="name"`/`"email"`, a visible `focus-visible` ring, and an always-mounted `role="status" aria-live="polite"` region.
- All text meets WCAG AA contrast in both light and dark themes.
- Keep `id="contact"` on the section (the hero's "Get in Touch" links to `#contact`).

## Review Focus

1. Network failure (fetch rejects): show the error box, re-enable the button, and keep what the user typed. Test: `shows error and keeps values when fetch rejects`.
2. Double submit while sending: the button is disabled, so only one request goes out. Test: `disables the button while sending`.
3. A non-OK Formspree response (422): show the error box and don't reset the form. Covered by `shows error on non-ok response`.
4. Narrow mobile (390px): the columns stack and nothing scrolls sideways. Checked with Playwright in Task 2, Step 6.
5. Dark mode: the card, labels and status boxes stay readable. Checked with a Playwright dark-mode screenshot in Task 2, Step 6.

---

### Task 1: Shared socials module

**Files:**
- Create: `frontend/src/data/socials.ts`
- Modify: `frontend/src/components/sections/Hero.tsx:15-24` (delete the local array; import instead)

**Interfaces:**
- Produces: `export const socials: { label: string; href: string; icon: string }[]`, with the same four entries and order as today's Hero array (Twitter, LinkedIn, Medium, GitHub).

- [ ] **Step 1:** Move the array verbatim into `src/data/socials.ts`, then `import { socials } from "@/data/socials";` in Hero.
- [ ] **Step 2:** Run `npx tsc --noEmit -p . && npx eslint src/components/sections/Hero.tsx src/data/socials.ts`. Expected: no output.
- [ ] **Step 3:** Commit `refactor(hero): move social links to shared data module`.

### Task 2: Redesigned Contact section

**Files:**
- Modify: `frontend/src/components/sections/Contact.tsx` (rewrite the JSX; keep `handleSubmit` and the `status` state as they are)
- Create: `frontend/src/components/sections/Contact.test.tsx`
- Modify: `frontend/vitest.config.ts` (add `"src/components/sections/Contact.tsx"` to `coverage.include`)

**Interfaces:**
- Consumes: `socials` from Task 1.
- Produces: `export default function Contact(): JSX.Element`. The signature is unchanged.

- [ ] **Step 1: Write the failing tests** in `Contact.test.tsx`. In `beforeAll`, stub `IntersectionObserver` with `vi.stubGlobal`, because jsdom lacks it and `whileInView` needs it. Mock `fetch` per test.
  - `renders the badge, headline and reply line`: finds the exact copy from Global Constraints.
  - `renders every social link from the shared list`: for each `socials` entry, `getByRole("link", { name: s.label })` has `href === s.href`.
  - `does not show an email address`: `queryByText(/@/)` is null, excluding the email input's placeholder (query visible text only).
  - `labels every field with autocomplete`: `getByLabelText("Name")` has `autocomplete="name"`, `getByLabelText("Email")` has `autocomplete="email"`, and `getByLabelText("Message")` exists.
  - `posts to Formspree and shows success`: after filling the fields and clicking "Send message", `fetch` is called with `"https://formspree.io/f/xoqzgvow"`, the `role="status"` region contains the success copy, and the fields are empty.
  - `shows error on non-ok response`: `fetch` resolves `{ ok: false }`, the status region shows the error copy, and the name field keeps its value.
  - `shows error and keeps values when fetch rejects`: `fetch` rejects, then the same assertions as the previous test.
  - `disables the button while sending`: `fetch` returns a promise that never resolves; the button shows "Sending…" and is disabled, and `fetch` was called once after two clicks.
- [ ] **Step 2:** Run `npx vitest run src/components/sections/Contact.test.tsx`. Expected: FAIL (the badge, headline and "Send message" copy are missing).
- [ ] **Step 3: Rewrite the JSX.**
  - The section keeps `id="contact"` and drops the blue block for the page background.
  - Content: `max-w-6xl mx-auto grid gap-10 md:grid-cols-2 md:items-center`.
  - Left column: a badge pill with a green dot, an `h2` headline, an intro paragraph (reuse today's text), the social icon links (the same `aria-label` and `img alt` pattern as Hero), and the reply line in muted text.
  - Right column: a card (`rounded-2xl border bg-white dark:bg-slate-900 dark:border-slate-700` plus a `#6070ff` glow shadow).
  - Inside the card: the form. Name and Email go in `sm:grid-cols-2`, Message is full width, the `AnimatedButton` is full width, then the always-mounted status region. Success uses a tinted green box and error a tinted red box, both AA in both themes.
  - The focus ring becomes `focus-visible:ring-2 focus-visible:ring-[#6070ff]` on light inputs; the old white ring no longer applies on a white card.
- [ ] **Step 4:** Run `npx vitest run --coverage`. Expected: all tests pass, with 100% coverage still met, including `Contact.tsx`.
- [ ] **Step 5:** Run `npx eslint src/components/sections && npx tsc --noEmit -p .`. Expected: no output.
- [ ] **Step 6: Visual check.** Run Playwright against `http://localhost:3000/#contact`, with Formspree mocked through `page.route`:
  - screenshots at 1440 light, 1440 dark and 390 light
  - `document.documentElement.scrollWidth === innerWidth` at 390
  - after a mocked successful submit, the success box is visible
- [ ] **Step 7:** Commit `feat(contact): split-layout contact section`. Commit locally only: the owner reviews before any push.
