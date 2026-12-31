import {
  pgTable,
  pgEnum,
  uuid,
  text,
  timestamp,
  uniqueIndex,
  index,
  real,
  varchar,
} from "drizzle-orm/pg-core";
import { users } from "./identity.js";
import { courses, lessons } from "./learning.js";

export const orgRoleEnum = pgEnum("org_role", ["owner", "teacher", "student"]);

export const organizations = pgTable("organizations", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 128 }).notNull(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  ownerUserId: uuid("owner_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("organizations_owner_user_id_idx").on(t.ownerUserId),
]);

export const organizationMembers = pgTable(
  "organization_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: orgRoleEnum("role").notNull().default("student"),
    joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("om_org_user").on(t.organizationId, t.userId),
    index("organization_members_user_id_idx").on(t.userId),
  ],
);

export const classes = pgTable("classes", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 128 }).notNull(),
  inviteCode: varchar("invite_code", { length: 16 }).notNull().unique(),
  teacherUserId: uuid("teacher_user_id").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("classes_organization_id_idx").on(t.organizationId),
  index("classes_teacher_user_id_idx").on(t.teacherUserId),
]);

export const classMembers = pgTable(
  "class_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("cm_class_user").on(t.classId, t.userId),
    index("class_members_user_id_idx").on(t.userId),
  ],
);

/* ——— Engagement: achievements, notifications, activity ——— */

export const assignmentStatusEnum = pgEnum("assignment_status", [
  "assigned",
  "completed",
  "overdue",
]);

export const classAssignments = pgTable("class_assignments", {
  id: uuid("id").defaultRandom().primaryKey(),
  classId: uuid("class_id")
    .notNull()
    .references(() => classes.id, { onDelete: "cascade" }),
  createdByUserId: uuid("created_by_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  titleUk: varchar("title_uk", { length: 200 }).notNull(),
  titleEn: varchar("title_en", { length: 200 }).notNull().default(""),
  courseId: uuid("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  lessonId: uuid("lesson_id")
    .notNull()
    .references(() => lessons.id, { onDelete: "cascade" }),
  dueAt: timestamp("due_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("class_assignments_class_id_idx").on(t.classId),
  index("class_assignments_course_id_idx").on(t.courseId),
  index("class_assignments_created_by_user_id_idx").on(t.createdByUserId),
  index("class_assignments_lesson_id_idx").on(t.lessonId),
]);

export const assignmentSubmissions = pgTable(
  "assignment_submissions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    assignmentId: uuid("assignment_id")
      .notNull()
      .references(() => classAssignments.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: assignmentStatusEnum("status").notNull().default("assigned"),
    score: real("score"),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("asub_assignment_user").on(t.assignmentId, t.userId),
    index("assignment_submissions_user_id_idx").on(t.userId),
  ],
);

/* ——— Parent portal ——— */

export const parentLinkStatusEnum = pgEnum("parent_link_status", [
  "pending",
  "active",
  "revoked",
]);

export const parentStudentLinks = pgTable(
  "parent_student_links",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    parentUserId: uuid("parent_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    studentUserId: uuid("student_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: parentLinkStatusEnum("status").notNull().default("pending"),
    inviteCode: varchar("invite_code", { length: 16 }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("psl_parent_student").on(t.parentUserId, t.studentUserId),
    index("parent_student_links_student_user_id_idx").on(t.studentUserId),
  ],
);

/* ——— Bookmarks, class chat, referrals ——— */

export const classMessages = pgTable("class_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  classId: uuid("class_id")
    .notNull()
    .references(() => classes.id, { onDelete: "cascade" }),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("class_messages_class_id_idx").on(t.classId),
  index("class_messages_user_id_idx").on(t.userId),
]);

export const classPlaygroundChallenges = pgTable(
  "class_playground_challenges",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    challengeId: varchar("challenge_id", { length: 64 }).notNull(),
    titleUk: varchar("title_uk", { length: 200 }).notNull().default(""),
    titleEn: varchar("title_en", { length: 200 }).notNull().default(""),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    dueAt: timestamp("due_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("cpc_class_challenge").on(t.classId, t.challengeId),
    index("class_playground_challenges_created_by_user_id_idx").on(t.createdByUserId),
  ],
);

/* ——— Web Push subscriptions ——— */
