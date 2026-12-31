import { Hono } from "hono";
import { asc, eq, sql } from "drizzle-orm";
import { courses, lessons, units, userCourseProgress } from "@eduforge/db";
import { requireStepUp } from "../../auth.js";
import { courseSlugPattern, validateExercises } from "@eduforge/shared";
import { z } from "zod";
import { db } from "../../db.js";
import type { AdminVars } from "./types.js";

export const adminContentRoutes = new Hono<{ Variables: AdminVars }>();

adminContentRoutes.get("/courses", async (c) => {
  const list = await db.query.courses.findMany({ orderBy: [asc(courses.sortOrder)] });
  return c.json({ courses: list });
});

adminContentRoutes.get("/courses/:slug/tree", async (c) => {
  const slug = c.req.param("slug") ?? "";
  const course = await db.query.courses.findFirst({ where: eq(courses.slug, slug) });
  if (!course) return c.json({ error: "not_found" }, 404);
  const courseUnits = await db.query.units.findMany({
    where: eq(units.courseId, course.id),
    orderBy: [asc(units.sortOrder)],
  });
  const courseLessons = await db.query.lessons.findMany({
    where: eq(lessons.courseId, course.id),
    orderBy: [asc(lessons.sortOrder)],
  });
  return c.json({
    course,
    units: courseUnits.map((u) => ({
      ...u,
      lessons: courseLessons.filter((l) => l.unitId === u.id),
    })),
  });
});

const lessonUpsertSchema = z.object({
  unitId: z.string().guid().optional(),
  slug: z.string().min(1).max(64).optional(),
  titleUk: z.string().min(1).max(128),
  titleEn: z.string().max(128).optional(),
  sortOrder: z.number().int().optional(),
  baseXp: z.number().int().optional(),
  difficulty: z.number().int().min(1).max(5).optional(),
  isFree: z.boolean().optional(),
  isExam: z.boolean().optional(),
  passThreshold: z.number().min(0).max(1).nullable().optional(),
  exercises: z.array(z.record(z.string(), z.unknown())).optional(),
});

const courseCreateSchema = z.object({
  slug: z.string().regex(courseSlugPattern),
  titleUk: z.string().min(1).max(128),
  titleEn: z.string().min(1).max(128),
  descriptionUk: z.string().min(1).max(2000),
  descriptionEn: z.string().max(2000).optional(),
  icon: z.string().min(1).max(16),
  color: z.string().min(1).max(16),
  category: z.enum(["skill", "code", "deep", "chess"]).optional(),
  sortOrder: z.number().int().optional(),
});

const coursePatchSchema = courseCreateSchema.partial().omit({ slug: true }).extend({
  isVisible: z.boolean().optional(),
});

adminContentRoutes.post("/courses", async (c) => {
  const actor = c.get("user");
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = courseCreateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_input", details: parsed.error.flatten() }, 400);
  }
  const existing = await db.query.courses.findFirst({
    where: eq(courses.slug, parsed.data.slug),
  });
  if (existing) return c.json({ error: "slug_taken" }, 409);
  const [created] = await db
    .insert(courses)
    .values({
      ...parsed.data,
      descriptionEn: parsed.data.descriptionEn ?? "",
      category: parsed.data.category ?? "skill",
      status: "draft",
      contentSource: "cms",
      sortOrder: parsed.data.sortOrder ?? 100,
    })
    .returning();
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "course_create",
    targetType: "course",
    targetId: created.id,
    meta: { slug: created.slug },
  });
  return c.json({ course: created }, 201);
});

adminContentRoutes.patch("/courses/:id", async (c) => {
  const actor = c.get("user");
  const id = c.req.param("id");
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = coursePatchSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);
  const [updated] = await db
    .update(courses)
    .set({ ...parsed.data })
    .where(eq(courses.id, id))
    .returning();
  if (!updated) return c.json({ error: "not_found" }, 404);
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "course_patch",
    targetType: "course",
    targetId: id,
    meta: parsed.data,
  });
  return c.json({ course: updated });
});

adminContentRoutes.post("/courses/:id/publish", async (c) => {
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const actor = c.get("user");
  const id = c.req.param("id");
  const course = await db.query.courses.findFirst({ where: eq(courses.id, id) });
  if (!course) return c.json({ error: "not_found" }, 404);
  if (!course.titleEn?.trim()) {
    return c.json({ error: "publish_failed", details: ["titleEn_required"] }, 400);
  }
  const courseUnits = await db.query.units.findMany({ where: eq(units.courseId, id) });
  if (!courseUnits.length) {
    return c.json({ error: "publish_failed", details: ["need_unit"] }, 400);
  }
  const courseLessons = await db.query.lessons.findMany({ where: eq(lessons.courseId, id) });
  if (!courseLessons.length) {
    return c.json({ error: "publish_failed", details: ["need_lesson"] }, 400);
  }
  const errors: string[] = [];
  for (const lesson of courseLessons) {
    if (!lesson.titleEn?.trim()) errors.push(`lesson:${lesson.slug}:titleEn_required`);
    const v = validateExercises(lesson.exercises);
    if (!v.ok) errors.push(...v.errors.map((e) => `lesson:${lesson.slug}:${e}`));
    if (lesson.isExam && lesson.passThreshold != null) {
      if (lesson.passThreshold <= 0 || lesson.passThreshold > 1) {
        errors.push(`lesson:${lesson.slug}:passThreshold`);
      }
    }
  }
  if (errors.length) return c.json({ error: "publish_failed", details: errors }, 400);
  const [updated] = await db
    .update(courses)
    .set({ status: "published", publishedAt: new Date(), isVisible: true })
    .where(eq(courses.id, id))
    .returning();
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "course_publish",
    targetType: "course",
    targetId: id,
    meta: { stepUp: true, slug: course.slug },
  });
  return c.json({ course: updated });
});

adminContentRoutes.post("/courses/:id/archive", async (c) => {
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const actor = c.get("user");
  const id = c.req.param("id");
  const [updated] = await db
    .update(courses)
    .set({ status: "archived", isVisible: false })
    .where(eq(courses.id, id))
    .returning();
  if (!updated) return c.json({ error: "not_found" }, 404);
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "course_archive",
    targetType: "course",
    targetId: id,
    meta: { stepUp: true },
  });
  return c.json({ course: updated });
});

adminContentRoutes.delete("/courses/:id", async (c) => {
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const actor = c.get("user");
  const id = c.req.param("id");
  const course = await db.query.courses.findFirst({ where: eq(courses.id, id) });
  if (!course) return c.json({ error: "not_found" }, 404);
  if (course.status === "published") {
    return c.json({ error: "archive_first" }, 400);
  }
  const [progressN] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(userCourseProgress)
    .where(eq(userCourseProgress.courseId, id));
  if ((progressN?.n ?? 0) > 0 && course.status !== "draft") {
    return c.json({ error: "has_progress_archive_instead" }, 400);
  }
  await db.delete(courses).where(eq(courses.id, id));
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "course_delete",
    targetType: "course",
    targetId: id,
    meta: { stepUp: true, slug: course.slug },
  });
  return c.json({ ok: true });
});

adminContentRoutes.post("/lessons", async (c) => {
  const actor = c.get("user");
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = lessonUpsertSchema.extend({
    unitId: z.string().guid(),
    courseId: z.string().guid(),
    slug: z.string().min(1).max(64),
  }).safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input", details: parsed.error.flatten() }, 400);
  const [created] = await db
    .insert(lessons)
    .values({
      unitId: parsed.data.unitId,
      courseId: parsed.data.courseId,
      slug: parsed.data.slug,
      titleUk: parsed.data.titleUk,
      titleEn: parsed.data.titleEn ?? "",
      sortOrder: parsed.data.sortOrder ?? 0,
      baseXp: parsed.data.baseXp ?? 15,
      difficulty: parsed.data.difficulty ?? 1,
      isFree: parsed.data.isFree ?? false,
      isExam: parsed.data.isExam ?? false,
      passThreshold: parsed.data.passThreshold ?? null,
      exercises: parsed.data.exercises ?? [],
    })
    .returning();
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "lesson_create",
    targetType: "lesson",
    targetId: created.id,
    meta: { slug: created.slug, unitId: created.unitId },
  });
  return c.json({ lesson: created }, 201);
});

adminContentRoutes.patch("/lessons/:id", async (c) => {
  const actor = c.get("user");
  const id = c.req.param("id") as string;
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = lessonUpsertSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);
  if (parsed.data.exercises) {
    const v = validateExercises(parsed.data.exercises);
    // Soft warn only for draft saves — still save but surface validation
    if (!v.ok && body?.strict === true) {
      return c.json({ error: "invalid_exercises", details: v.errors }, 400);
    }
  }
  const [updated] = await db
    .update(lessons)
    .set({
      titleUk: parsed.data.titleUk,
      ...(parsed.data.titleEn !== undefined ? { titleEn: parsed.data.titleEn } : {}),
      ...(parsed.data.slug ? { slug: parsed.data.slug } : {}),
      ...(parsed.data.sortOrder !== undefined ? { sortOrder: parsed.data.sortOrder } : {}),
      ...(parsed.data.baseXp !== undefined ? { baseXp: parsed.data.baseXp } : {}),
      ...(parsed.data.difficulty !== undefined ? { difficulty: parsed.data.difficulty } : {}),
      ...(parsed.data.isFree !== undefined ? { isFree: parsed.data.isFree } : {}),
      ...(parsed.data.isExam !== undefined ? { isExam: parsed.data.isExam } : {}),
      ...(parsed.data.passThreshold !== undefined
        ? { passThreshold: parsed.data.passThreshold }
        : {}),
      ...(parsed.data.exercises !== undefined ? { exercises: parsed.data.exercises } : {}),
    })
    .where(eq(lessons.id, id))
    .returning();
  if (!updated) return c.json({ error: "not_found" }, 404);
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "lesson_patch",
    targetType: "lesson",
    targetId: id,
    meta: { titleUk: parsed.data.titleUk },
  });
  return c.json({ lesson: updated });
});

adminContentRoutes.post("/lessons/reorder", async (c) => {
  const actor = c.get("user");
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = z
    .object({
      items: z.array(z.object({ id: z.string().guid(), sortOrder: z.number().int() })).min(1),
    })
    .safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);
  for (const item of parsed.data.items) {
    await db
      .update(lessons)
      .set({ sortOrder: item.sortOrder })
      .where(eq(lessons.id, item.id));
  }
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "lessons_reorder",
    targetType: "lesson",
    targetId: "",
    meta: { count: parsed.data.items.length },
  });
  return c.json({ ok: true });
});

adminContentRoutes.delete("/lessons/:id", async (c) => {
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const actor = c.get("user");
  const id = c.req.param("id") as string;
  const [deleted] = await db.delete(lessons).where(eq(lessons.id, id)).returning();
  if (!deleted) return c.json({ error: "not_found" }, 404);
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "lesson_delete",
    targetType: "lesson",
    targetId: id,
    meta: { stepUp: true },
  });
  return c.json({ ok: true });
});

adminContentRoutes.get("/lessons/:id", async (c) => {
  const id = c.req.param("id") as string;
  const lesson = await db.query.lessons.findFirst({ where: eq(lessons.id, id) });
  if (!lesson) return c.json({ error: "not_found" }, 404);
  return c.json({ lesson });
});

const unitSchema = z.object({
  courseId: z.string().guid(),
  slug: z.string().min(1).max(64),
  titleUk: z.string().min(1).max(128),
  titleEn: z.string().max(128).optional(),
  sortOrder: z.number().int().optional(),
});

adminContentRoutes.post("/units", async (c) => {
  const actor = c.get("user");
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = unitSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);
  const [created] = await db
    .insert(units)
    .values({
      courseId: parsed.data.courseId,
      slug: parsed.data.slug,
      titleUk: parsed.data.titleUk,
      titleEn: parsed.data.titleEn ?? "",
      sortOrder: parsed.data.sortOrder ?? 0,
    })
    .returning();
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "unit_create",
    targetType: "unit",
    targetId: created.id,
    meta: { slug: created.slug, courseId: created.courseId },
  });
  return c.json({ unit: created }, 201);
});

adminContentRoutes.patch("/units/:id", async (c) => {
  const actor = c.get("user");
  const id = c.req.param("id") as string;
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = z
    .object({
      titleUk: z.string().min(1).max(128).optional(),
      titleEn: z.string().max(128).optional(),
      slug: z.string().min(1).max(64).optional(),
      sortOrder: z.number().int().optional(),
    })
    .safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);
  const [updated] = await db
    .update(units)
    .set({ ...parsed.data })
    .where(eq(units.id, id))
    .returning();
  if (!updated) return c.json({ error: "not_found" }, 404);
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "unit_patch",
    targetType: "unit",
    targetId: id,
    meta: parsed.data,
  });
  return c.json({ unit: updated });
});

adminContentRoutes.delete("/units/:id", async (c) => {
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const actor = c.get("user");
  const id = c.req.param("id") as string;
  const unit = await db.query.units.findFirst({ where: eq(units.id, id) });
  if (!unit) return c.json({ error: "not_found" }, 404);
  const course = await db.query.courses.findFirst({ where: eq(courses.id, unit.courseId) });
  if (course?.status === "published") {
    // still allow with step-up; cascade deletes lessons
  }
  const [deleted] = await db.delete(units).where(eq(units.id, id)).returning();
  if (!deleted) return c.json({ error: "not_found" }, 404);
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "unit_delete",
    targetType: "unit",
    targetId: id,
    meta: { stepUp: true, slug: deleted.slug },
  });
  return c.json({ ok: true });
});

adminContentRoutes.post("/units/reorder", async (c) => {
  const actor = c.get("user");
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = z
    .object({
      items: z.array(z.object({ id: z.string().guid(), sortOrder: z.number().int() })).min(1),
    })
    .safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);
  for (const item of parsed.data.items) {
    await db.update(units).set({ sortOrder: item.sortOrder }).where(eq(units.id, item.id));
  }
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "units_reorder",
    targetType: "unit",
    targetId: "",
    meta: { count: parsed.data.items.length },
  });
  return c.json({ ok: true });
});
