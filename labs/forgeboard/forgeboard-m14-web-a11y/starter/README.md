# ForgeBoard M14 — Web Accessibility Audit & Remediation

Fix `src/checkout.html`, `src/checkout.css`, and `src/audit.mjs` so that `pnpm test` passes:
1. Add a skip-link targeting `#main-content` and wrap the checkout in `<main id="main-content">`.
2. Pair every form input with `<label for>`, add `role="alert"` on `#error-summary`, and give the icon close button an `aria-label`.
3. Add a `:focus-visible` ring without `outline: none` and respect `prefers-reduced-motion: reduce`.
4. Implement WCAG 2.2 contrast ratio calculation in `src/audit.mjs` (pass >= 4.5 for normal text).
