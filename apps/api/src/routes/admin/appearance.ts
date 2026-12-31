import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { platformSettings } from "@eduforge/db";
import {
  DEFAULT_PLATFORM_THEME,
  platformThemeSchema,
  type PlatformTheme,
} from "@eduforge/shared";
import { requireStepUp } from "../../auth.js";
import { db } from "../../db.js";
import type { AdminVars } from "./types.js";

export const adminAppearanceRoutes = new Hono<{ Variables: AdminVars }>();

/* ——— Appearance / branding ——— */

async function getSetting(key: string) {
  return db.query.platformSettings.findFirst({
    where: eq(platformSettings.key, key),
  });
}

adminAppearanceRoutes.get("/appearance", async (c) => {
  const published = await getSetting("theme_published");
  const draft = await getSetting("theme_draft");
  const history = await getSetting("theme_history");
  return c.json({
    published: (published?.value as PlatformTheme | undefined) ?? DEFAULT_PLATFORM_THEME,
    draft: (draft?.value as PlatformTheme | undefined) ?? null,
    history: (history?.value as PlatformTheme[] | undefined) ?? [],
  });
});

adminAppearanceRoutes.put("/appearance/draft", async (c) => {
  const actor = c.get("user");
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = platformThemeSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_input", details: parsed.error.flatten() }, 400);
  }
  if (parsed.data.branding.logoUrl && parsed.data.branding.logoUrl.length > 200_000) {
    return c.json({ error: "logo_too_large" }, 400);
  }
  const existing = await getSetting("theme_draft");
  if (existing) {
    await db
      .update(platformSettings)
      .set({
        value: parsed.data as unknown as Record<string, unknown>,
        updatedAt: new Date(),
        updatedByUserId: actor.id,
      })
      .where(eq(platformSettings.id, existing.id));
  } else {
    await db.insert(platformSettings).values({
      key: "theme_draft",
      value: parsed.data as unknown as Record<string, unknown>,
      updatedByUserId: actor.id,
    });
  }
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "appearance_draft",
    targetType: "platform_settings",
    targetId: "theme_draft",
    meta: { productName: parsed.data.branding.productName },
  });
  return c.json({ ok: true, draft: parsed.data });
});

adminAppearanceRoutes.post("/appearance/publish", async (c) => {
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const actor = c.get("user");
  const draftRow = await getSetting("theme_draft");
  const publishedRow = await getSetting("theme_published");
  const theme = (draftRow?.value as PlatformTheme | undefined) ?? DEFAULT_PLATFORM_THEME;
  const parsed = platformThemeSchema.safeParse(theme);
  if (!parsed.success) return c.json({ error: "invalid_draft" }, 400);

  // History: keep last 3 published
  const histRow = await getSetting("theme_history");
  const prev = (histRow?.value as PlatformTheme[] | undefined) ?? [];
  const nextHist = [
    (publishedRow?.value as PlatformTheme | undefined) ?? DEFAULT_PLATFORM_THEME,
    ...prev,
  ].slice(0, 3);

  if (publishedRow) {
    await db
      .update(platformSettings)
      .set({
        value: parsed.data as unknown as Record<string, unknown>,
        updatedAt: new Date(),
        updatedByUserId: actor.id,
      })
      .where(eq(platformSettings.id, publishedRow.id));
  } else {
    await db.insert(platformSettings).values({
      key: "theme_published",
      value: parsed.data as unknown as Record<string, unknown>,
      updatedByUserId: actor.id,
    });
  }
  if (histRow) {
    await db
      .update(platformSettings)
      .set({ value: nextHist as unknown as Record<string, unknown>, updatedAt: new Date() })
      .where(eq(platformSettings.id, histRow.id));
  } else {
    await db.insert(platformSettings).values({
      key: "theme_history",
      value: nextHist as unknown as Record<string, unknown>,
    });
  }
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "appearance_publish",
    targetType: "platform_settings",
    targetId: "theme_published",
    meta: { stepUp: true, productName: parsed.data.branding.productName },
  });
  return c.json({ ok: true, published: parsed.data });
});

adminAppearanceRoutes.post("/appearance/revert", async (c) => {
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const actor = c.get("user");
  const histRow = await getSetting("theme_history");
  const hist = (histRow?.value as PlatformTheme[] | undefined) ?? [];
  if (!hist.length) return c.json({ error: "no_history" }, 400);
  const [prev, ...rest] = hist;
  const publishedRow = await getSetting("theme_published");
  if (publishedRow) {
    await db
      .update(platformSettings)
      .set({
        value: prev as unknown as Record<string, unknown>,
        updatedAt: new Date(),
        updatedByUserId: actor.id,
      })
      .where(eq(platformSettings.id, publishedRow.id));
  }
  if (histRow) {
    await db
      .update(platformSettings)
      .set({ value: rest as unknown as Record<string, unknown>, updatedAt: new Date() })
      .where(eq(platformSettings.id, histRow.id));
  }
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "appearance_revert",
    targetType: "platform_settings",
    targetId: "theme_published",
    meta: { stepUp: true },
  });
  return c.json({ ok: true, published: prev });
});
