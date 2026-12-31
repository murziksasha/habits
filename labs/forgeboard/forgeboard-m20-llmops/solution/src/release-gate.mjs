export function estimateCostUsd(inTokens, outTokens, pricing) {
  return (inTokens / 1_000_000) * pricing.inPer1M + (outTokens / 1_000_000) * pricing.outPer1M;
}

export function decideCanary(state, metrics, slo) {
  const reasons = [];
  if (metrics.accuracy < slo.minAccuracy) reasons.push("accuracy");
  if (metrics.p95Ms > slo.maxP95Ms) reasons.push("p95Ms");
  if (metrics.errorRate > slo.maxErrorRate) reasons.push("errorRate");
  if (metrics.costPer1kUsd > slo.maxCostPer1kUsd) reasons.push("costPer1kUsd");
  if (reasons.length > 0) {
    return { action: "rollback", activeVersion: state.stableVersion, reasons };
  }
  return { action: "promote", activeVersion: state.canaryVersion, reasons: [] };
}
