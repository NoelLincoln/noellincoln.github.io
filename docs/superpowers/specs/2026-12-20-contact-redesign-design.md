# Contact section redesign — design

**Date:** 2026-12-20 · **Size:** small change · **Status:** approved

## Intent

A general-purpose contact section that looks modern, in line with current portfolio and product sites, while keeping the existing fields. More fields (project type, budget) may come later; nothing here should make them hard to add.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (picked)** | Split: intro, badge and socials on the left; form in a glowing white card on the right | Familiar pattern, gives non-form contact routes; departs from the solid blue block |
| B | Frosted glass card on the brand-blue gradient | Closest to today; small text on mid-blue stays low-contrast |
| C | Editorial: oversized "Let's talk." headline, underline-only fields | Bold, but the quietest form and the furthest from the current look |

The owner picked A from browser mockups.

## Design

- **Layout:** two columns at `md` and up, stacked below `md` (intro first). The section uses the page background, not a solid blue block, with `#6070ff` as the accent.
- **Left column:** an "Open to new opportunities" badge (green dot), the headline "Let's build something *together.*" with the last word in brand blue, one intro line, the four social links, and a muted line: "Usually replies within 24h".
- **Socials:** move the `socials` array out of `Hero.tsx` into a shared module and import it in both Hero and Contact.
- **Form card:** white card (dark slate with a border in dark mode) with a soft blue glow. Name and Email sit side by side at `sm` and up, Message spans the full width, and a full-width "Send message" button sits at the bottom.
- **Kept from the audit fixes:** visible labels, `autocomplete`, a visible `focus-visible` ring, and an always-mounted `role="status"` live region. Success and error show as high-contrast tinted boxes inside the card.
- **Unchanged:** the Formspree endpoint, the field names and limits, required validation, and the send/sent/error states.

## Non-goals

- No email address on display (the owner's call, for now).
- No new fields, no backend.

## Left to the builder

Exact spacing, glow strength and dark-mode shades, provided the text meets WCAG AA contrast in both themes.
