function channel(hexPair) {
  const s = parseInt(hexPair, 16) / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}
function luminance(hex) {
  const clean = hex.replace("#", "");
  const r = channel(clean.slice(0, 2));
  const g = channel(clean.slice(2, 4));
  const b = channel(clean.slice(4, 6));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrastRatio(fgHex, bgHex) {
  const l1 = luminance(fgHex);
  const l2 = luminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
export function meetsAaNormal(fgHex, bgHex) {
  return contrastRatio(fgHex, bgHex) >= 4.5;
}
