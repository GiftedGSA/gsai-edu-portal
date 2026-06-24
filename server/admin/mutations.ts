import { db } from "@/lib/db";
import { eq } from "drizzle-orm";
import {
  teacher,
  student,
  session,
  term,
  schoolClass,
  subject,
} from "@/lib/db/schema";


export async function updateStudent(
  id: number,
  data: Partial<{
    admissionNo: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    middleName: string | null;
  }>
) {
  return db.update(student).set(data).where(eq(student.id, id)).returning();
}

export async function deleteStudent(id: number) {
  return db.delete(student).where(eq(student.id, id)).returning();
}


export async function updateTeacher(
  id: number,
  data: Partial<{
    staffId: string;
    passwordHash: string;
    name: string;
  }>
) {
  return db.update(teacher).set(data).where(eq(teacher.id, id)).returning();
}

export async function deleteTeacher(id: number) {
  return db.delete(teacher).where(eq(teacher.id, id)).returning();
}


export async function updateSession(
  id: number,
  data: Partial<{
    name: string;
    isActive: boolean;
  }>
) {
  return db.update(session).set(data).where(eq(session.id, id)).returning();
}

export async function deleteSession(id: number) {
  return db.delete(session).where(eq(session.id, id)).returning();
}

export async function setActiveSession(id: number) {
  await db.update(session).set({ isActive: false });

  return db
    .update(session)
    .set({ isActive: true })
    .where(eq(session.id, id))
    .returning();
}


export async function updateTerm(
  id: number,
  data: Partial<{
    name: string;
  }>
) {
  return db.update(term).set(data).where(eq(term.id, id)).returning();
}

export async function deleteTerm(id: number) {
  return db.delete(term).where(eq(term.id, id)).returning();
}


export async function updateClass(
  id: number,
  data: Partial<{
    name: string;
    classTeacherId: number | null;
  }>
) {
  return db
    .update(schoolClass)
    .set(data)
    .where(eq(schoolClass.id, id))
    .returning();
}

export async function deleteClass(id: number) {
  return db.delete(schoolClass).where(eq(schoolClass.id, id)).returning();
}


export async function updateSubject(
  id: number,
  data: Partial<{
    name: string;
  }>
) {
  return db.update(subject).set(data).where(eq(subject.id, id)).returning();
}

export async function deleteSubject(id: number) {
  return db.delete(subject).where(eq(subject.id, id)).returning();
}
