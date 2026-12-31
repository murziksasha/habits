export function routeTicket(_category, confidence) {
  if (confidence < 0.6) return "handoff";
  if (confidence < 0.85) return "draft";
  return "auto";
}
export function evaluateEconomics({ arpuUsd, aiCostPerUserUsd, minMargin = 0.7 }) {
  const grossMargin = (arpuUsd - aiCostPerUserUsd) / arpuUsd;
  return { grossMargin, launchReady: grossMargin >= minMargin };
}
