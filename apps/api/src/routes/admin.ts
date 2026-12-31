import { Hono } from "hono";
import { adminMiddleware } from "../auth.js";
import { cronAuthorized, isPushReengageCronPath } from "../cron-auth.js";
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

adminRoutes.use("*", async (c, next) => {
  // CRON_SECRET may call this one ops route without an admin session.
  // Every other admin route still requires adminMiddleware.
  if (isPushReengageCronPath(c.req.method, c.req.path) && cronAuthorized(c)) {
    await next();
    return;
  }
  return adminMiddleware(c, next);
});

adminRoutes.route("/", adminOverviewRoutes);
adminRoutes.route("/", adminUsersRoutes);
adminRoutes.route("/", adminContentRoutes);
adminRoutes.route("/", adminOpsRoutes);
adminRoutes.route("/", adminMetricsRoutes);
adminRoutes.route("/", adminAppearanceRoutes);
adminRoutes.route("/backup", adminBackupRoutes);
