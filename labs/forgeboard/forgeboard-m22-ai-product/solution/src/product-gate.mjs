const HIGH_RISK = new Set(["billing", "security"]);

export function routeTicket(category, confidence) {
  if (HIGH_RISK.has(category) || confidence < 0.6) return "handoff";
  if (confidence < 0.85) return "draft";
  return "auto";
}

export function evaluateEconomics({ arpuUsd, aiCostPerUserUsd, minMargin = 0.7 }) {
  const grossMargin = arpuUsd > 0 ? (arpuUsd - aiCostPerUserUsd) / arpuUsd : 0;
  return { grossMargin, launchReady: grossMargin >= minMargin };
}
