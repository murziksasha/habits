/**
 * Domain-split Drizzle schema.
 * Definitions live in domain modules (identity, learning, chess, classroom, engagement, social, tools, ops).
 * Main package still re-exports every table/enum flat: import { users } from "@eduforge/db".
 */
export * from "./tables.js";
