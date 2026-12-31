/**
 * Domain-split schema barrel. Table definitions now live in:
 * identity.ts, learning.ts, chess.ts, classroom.ts, engagement.ts, social.ts, tools.ts, ops.ts
 */
export * from "./identity.js";
export * from "./learning.js";
export * from "./chess.js";
export * from "./classroom.js";
export * from "./engagement.js";
export * from "./social.js";
export * from "./tools.js";
export { pushSubscriptions, adminAuditLog, feedbackMessages, idempotencyKeys } from "./ops.js";
