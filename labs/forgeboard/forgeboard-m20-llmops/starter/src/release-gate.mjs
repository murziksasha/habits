export function estimateCostUsd(_inTokens, _outTokens, _pricing) {
  return 0;
}
export function decideCanary(state, _metrics, _slo) {
  return { action: "promote", activeVersion: state.canaryVersion, reasons: [] };
}
