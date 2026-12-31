# ForgeBoard M16 — Core Web Vitals Budget & Asset Remediation

Fix `src/product.html` and `src/cwv.mjs` so `pnpm test` passes:
1. Hero LCP image must not use `loading="lazy"`; it needs `fetchpriority="high"`, `width`, and `height`.
2. Implement numeric `p75(values)` and `checkBudget(samples, budget)` in `src/cwv.mjs`.
