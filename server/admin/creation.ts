import { db } from "@/lib/db";
import {
  teacher,
  student,
  session,
  term,
  schoolClass,
  subject,
} from "@/lib/db/schema";

export async function registerTeacher(data: {
  staffId: string;
  passwordHash: string;
  name: string;
}) {
  return db.insert(teacher).values(data).returning();
}

export async function registerStudent(data: {
  admissionNo: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  middleName?: string;
}) {
  return db.insert(student).values(data).returning();
}

export async function createSession(data: {
  name: string;
  isActive?: boolean;
}) {
  return db.insert(session).values(data).returning();
}

export async function createTerm(data: { name: string; sessionId: number }) {
  return db.insert(term).values(data).returning();
}

export async function createTerms(sessionId: number, terms: string[]) {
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

export async function createClass(data: {
  name: string;
  classTeacherId?: number;
}) {
  return db.insert(schoolClass).values(data).returning();
}

export async function createSubject(data: { name: string }) {
  return db.insert(subject).values(data).returning();
}

export async function createSubjects(names: string[]) {
  return db
    .insert(subject)
    .values(
      names.map((name) => ({
        name,
      }))
    )
    .returning();
}
