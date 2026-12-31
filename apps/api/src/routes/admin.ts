import { Hono } from "hono";
import { adminMiddleware } from "../auth.js";
import { adminBackupRoutes } from "./admin-backup.js";
import { adminAppearanceRoutes } from "./admin/appearance.js";
import { adminContentRoutes } from "./admin/content.js";
import {
  adminMetricsRoutes,
  buildAdminMetrics,
  type AdminMetrics,
} from "./admin/metrics.js";
import { adminOpsRoutes } from "./admin/ops.js";
import { adminOverviewRoutes } from "./admin/overview.js";
import type { AdminVars } from "./admin/types.js";
import { adminUsersRoutes } from "./admin/users.js";

export { buildAdminMetrics, type AdminMetrics };

export const adminRoutes = new Hono<{ Variables: AdminVars }>();

adminRoutes.use("*", adminMiddleware);

adminRoutes.route("/", adminOverviewRoutes);
adminRoutes.route("/", adminUsersRoutes);
adminRoutes.route("/", adminContentRoutes);
adminRoutes.route("/", adminOpsRoutes);
adminRoutes.route("/", adminMetricsRoutes);
adminRoutes.route("/", adminAppearanceRoutes);
adminRoutes.route("/backup", adminBackupRoutes);
