const WRITE_TOOLS = new Set(["send_email", "delete_record", "http_post"]);
export function redactSensitive(text) {
  return text
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[EMAIL]")
    .replace(/sk-[A-Za-z0-9_-]+/g, "[SECRET]");
}
export function authorizeTool(tool, _source, userApproved) {
  if (WRITE_TOOLS.has(tool) && userApproved !== true) return { allowed: false };
  return { allowed: true };
}
export function stripExternalImages(md) {
  return md.replace(/!\[[^\]]*\]\(https?:\/\/[^)]+\)/gi, "[external-image-blocked]");
}
