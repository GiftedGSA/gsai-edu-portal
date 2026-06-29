import {
  pgTable,
  serial,
  text,
  timestamp,
  date,
  integer,
  boolean,
  pgEnum,
  unique,
} from "drizzle-orm/pg-core";

export const attendanceStatusEnum = pgEnum("attendance_status", [
  "present",
  "absent",
  "excused",
  "late",
]);

export const admin = pgTable("admin", {
  id: serial("id").primaryKey(),
  adminId: text("admin_id").unique().notNull(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
});

export const teacher = pgTable("teacher", {
  id: serial("id").primaryKey(),
  staffId: text("staff_id").unique().notNull(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
});

export const student = pgTable("student", {
  id: serial("id").primaryKey(),
  admissionNo: text("admission_no").unique().notNull(),
  passwordHash: text("password_hash").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  middleName: text("middle_name"),
});

export const session = pgTable("session", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  isActive: boolean("is_active").default(false),
});

export const term = pgTable("term", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  sessionId: integer("session_id")
    .references(() => session.id, { onDelete: "cascade" })
    .notNull(),
  nextTermBegins: date("next_term_begins"),
});

export const schoolClass = pgTable("class", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  classTeacherId: integer("class_teacher_id").references(() => teacher.id, {
    onDelete: "set null",
  }),
});

export const subject = pgTable("subject", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
});

export const classSubject = pgTable("class_subject", {
  id: serial("id").primaryKey(),
  classId: integer("class_id")
    .references(() => schoolClass.id, { onDelete: "cascade" })
    .notNull(),
  subjectId: integer("subject_id")
    .references(() => subject.id, { onDelete: "cascade" })
    .notNull(),
  teacherId: integer("teacher_id").references(() => teacher.id, {
    onDelete: "set null",
  }),
});

export const scoreSetup = pgTable("score_setup", {
  id: serial("id").primaryKey(),
  classSubjectId: integer("class_subject_id")
    .references(() => classSubject.id, { onDelete: "cascade" })
    .notNull(),
  columnName: text("column_name").notNull(),
  maxScore: integer("max_score").notNull(),
});

export const studentScore = pgTable(
  "student_score",
  {
    id: serial("id").primaryKey(),
    studentId: integer("student_id")
      .references(() => student.id, { onDelete: "cascade" })
      .notNull(),
    classSubjectId: integer("class_subject_id")
      .references(() => classSubject.id, { onDelete: "cascade" })
      .notNull(),
    termId: integer("term_id")
      .references(() => term.id, { onDelete: "cascade" })
      .notNull(),
    scoreSetupId: integer("score_setup_id")
      .references(() => scoreSetup.id, { onDelete: "cascade" })
      .notNull(),
    score: integer("score").notNull(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [unique().on(table.studentId, table.scoreSetupId, table.termId)]
);

export const attendanceSession = pgTable("attendance_session", {
  id: serial("id").primaryKey(),
  termId: integer("term_id")
    .references(() => term.id, { onDelete: "cascade" })
    .notNull(),
  classId: integer("class_id")
    .references(() => schoolClass.id, { onDelete: "cascade" })
    .notNull(),
  date: date("date").defaultNow().notNull(),
});

export const attendanceRecord = pgTable("attendance_record", {
  id: serial("id").primaryKey(),
  attendanceSessionId: integer("attendance_session_id")
    .references(() => attendanceSession.id, { onDelete: "cascade" })
    .notNull(),
  studentId: integer("student_id")
    .references(() => student.id, { onDelete: "cascade" })
    .notNull(),
  status: attendanceStatusEnum("status").notNull(),
});

export const studentClass = pgTable(
  "student_class",
  {
    id: serial("id").primaryKey(),
    studentId: integer("student_id")
      .references(() => student.id, { onDelete: "cascade" })
      .notNull(),
    classId: integer("class_id")
      .references(() => schoolClass.id, { onDelete: "cascade" })
      .notNull(),
    sessionId: integer("session_id")
      .references(() => session.id, { onDelete: "cascade" })
      .notNull(),
  },
  (table) => [unique().on(table.studentId, table.sessionId)]
);

export const resultStatusEnum = pgEnum("result_status", [
  "draft",
  "teacher_submitted",
  "approved",
]);

export const reportCard = pgTable(
  "report_card",
  {
    id: serial("id").primaryKey(),

    studentId: integer("student_id")
      .references(() => student.id, { onDelete: "cascade" })
      .notNull(),

    classId: integer("class_id")
      .references(() => schoolClass.id, { onDelete: "cascade" })
      .notNull(),

    termId: integer("term_id")
      .references(() => term.id, { onDelete: "cascade" })
      .notNull(),

    classTeacherComment: text("class_teacher_comment"),

    adminComment: text("admin_comment"),

    status: resultStatusEnum("status").default("draft").notNull(),

    approvedBy: integer("approved_by").references(() => admin.id, {
      onDelete: "set null",
    }),

    approvedAt: timestamp("approved_at"),
  },
  (table) => [unique().on(table.studentId, table.classId, table.termId)]
);
