export function contrastRatio(_fgHex, _bgHex) {
  // TODO: compute WCAG 2.2 relative luminance contrast ratio
  return 1;
}
export function meetsAaNormal(fgHex, bgHex) {
  return contrastRatio(fgHex, bgHex) >= 4.5;
}
