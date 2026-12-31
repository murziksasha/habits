import type { AuthedUser } from "../../auth.js";

export type AdminVars = { user: AuthedUser; sessionToken?: string };
