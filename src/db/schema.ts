import { integer, jsonb, pgTable, serial, text, timestamp, uniqueIndex, index } from "drizzle-orm/pg-core";

export const progress = pgTable(
  "progress",
  {
    id: serial("id").primaryKey(),
    studentId: text("student_id").notNull(),
    itemKey: text("item_key").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("progress_student_item").on(t.studentId, t.itemKey)],
);

export const attempts = pgTable(
  "attempts",
  {
    id: serial("id").primaryKey(),
    studentId: text("student_id").notNull(),
    kind: text("kind").notNull(), // "quiz" | "mock"
    chapter: text("chapter").notNull(), // "7" | "8" | "5" | "all"
    score: integer("score").notNull(),
    total: integer("total").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("attempts_student").on(t.studentId)],
);

export const tutorMessages = pgTable(
  "tutor_messages",
  {
    id: serial("id").primaryKey(),
    studentId: text("student_id").notNull(),
    role: text("role").notNull(), // "user" | "sir"
    payload: jsonb("payload").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("tutor_student").on(t.studentId)],
);
