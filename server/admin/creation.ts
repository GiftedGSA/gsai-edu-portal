import { db } from "@/lib/db";
import {
  teacher,
  student,
  session,
  term,
  schoolClass,
  subject,
} from "@/lib/db/schema";
import {
  teacherSchema,
  studentSchema,
  sessionSchema,
  termSchema,
  classSchema,
  subjectSchema,
} from "@/lib/validations";
import { z } from "zod";

export type RegistrationResult = { error: string } | { id: number }[];

function getUniqueViolationMessage(
  err: unknown,
  label: string,
  field: string
): string | null {
  const cause = (
    err as { cause?: { code?: string; detail?: string } } | undefined
  )?.cause;
  if (cause?.code === "23505") {
    const match = cause.detail?.match(/\(([^)]+)\)=\(([^)]+)\)/);
    const value = match?.[2] ?? "";
    return `A ${label} with ${field} "${value}" already exists.`;
  }
  return null;
}

export async function registerTeacher(
  data: z.infer<typeof teacherSchema>
): Promise<RegistrationResult> {
  const parsed = teacherSchema.parse(data);
  try {
    return await db.insert(teacher).values(parsed).returning();
  } catch (err) {
    const message = getUniqueViolationMessage(err, "teacher", "staff ID");
    if (message) return { error: message };
    throw err;
  }
}

export async function registerStudent(
  data: z.infer<typeof studentSchema>
): Promise<RegistrationResult> {
  const parsed = studentSchema.parse(data);
  try {
    return await db.insert(student).values(parsed).returning();
  } catch (err) {
    const message = getUniqueViolationMessage(
      err,
      "student",
      "admission number"
    );
    if (message) return { error: message };
    throw err;
  }
}

export async function createSession(
  data: z.infer<typeof sessionSchema>
) {
  const parsed = sessionSchema.parse(data);
  return db.insert(session).values(parsed).returning();
}

export async function createTerm(
  data: z.infer<typeof termSchema>
) {
  const parsed = termSchema.parse(data);
  return db.insert(term).values(parsed).returning();
}

export async function createTerms(sessionId: number, terms: string[]) {
  z.number().int().positive().parse(sessionId);
  z.array(z.string().min(1)).min(1).parse(terms);
  return db
    .insert(term)
    .values(
      terms.map((name) => ({
        name,
        sessionId,
      }))
    )
    .returning();
}

export async function createClass(
  data: z.infer<typeof classSchema>
) {
  const parsed = classSchema.parse(data);
  return db.insert(schoolClass).values(parsed).returning();
}

export async function createSubject(
  data: z.infer<typeof subjectSchema>
) {
  const parsed = subjectSchema.parse(data);
  return db.insert(subject).values(parsed).returning();
}

export async function createSubjects(names: string[]) {
  z.array(z.string().min(1)).parse(names);
  return db
    .insert(subject)
    .values(
      names.map((name) => ({
        name,
      }))
    )
    .returning();
}
