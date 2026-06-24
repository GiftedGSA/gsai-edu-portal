import { db } from "@/lib/db";
import { classSubject, studentClass, scoreSetup } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function assignStudentToClass(data: {
  studentId: number;
  classId: number;
  sessionId: number;
}) {
  return db.insert(studentClass).values(data).returning();
}

export async function assignStudentsToClass(
  studentIds: number[],
  classId: number,
  sessionId: number
) {
  return db
    .insert(studentClass)
    .values(
      studentIds.map((studentId) => ({
        studentId,
        classId,
        sessionId,
      }))
    )
    .returning();
}

export async function assignSubjectToClass(data: {
  classId: number;
  subjectId: number;
  teacherId?: number;
}) {
  return db.insert(classSubject).values(data).returning();
}

export async function assignSubjectsToClass(
  classId: number,
  subjectIds: number[]
) {
  return db
    .insert(classSubject)
    .values(
      subjectIds.map((subjectId) => ({
        classId,
        subjectId,
      }))
    )
    .returning();
}

export async function assignTeacherToClassSubject(
  classSubjectId: number,
  teacherId: number
) {
  return db
    .update(classSubject)
    .set({ teacherId })
    .where(eq(classSubject.id, classSubjectId))
    .returning();
}

export async function createScoreColumn(data: {
  classSubjectId: number;
  columnName: string;
  maxScore: number;
}) {
  return db.insert(scoreSetup).values(data).returning();
}

export async function createScoreSheet(
  classSubjectId: number,
  columns: {
    columnName: string;
    maxScore: number;
  }[]
) {
  return db
    .insert(scoreSetup)
    .values(
      columns.map((column) => ({
        classSubjectId,
        columnName: column.columnName,
        maxScore: column.maxScore,
      }))
    )
    .returning();
}

export async function removeStudentFromClass(
  studentId: number,
  classId: number,
  sessionId: number
) {
  return db
    .delete(studentClass)
    .where(
      and(
        eq(studentClass.studentId, studentId),
        eq(studentClass.classId, classId),
        eq(studentClass.sessionId, sessionId)
      )
    )
    .returning();
}

export async function removeSubjectFromClass(classSubjectId: number) {
  return db
    .delete(classSubject)
    .where(eq(classSubject.id, classSubjectId))
    .returning();
}

export async function removeTeacherFromClassSubject(classSubjectId: number) {
  return db
    .update(classSubject)
    .set({
      teacherId: null,
    })
    .where(eq(classSubject.id, classSubjectId))
    .returning();
}

export async function deleteScoreColumn(scoreSetupId: number) {
  return db
    .delete(scoreSetup)
    .where(eq(scoreSetup.id, scoreSetupId))
    .returning();
}
