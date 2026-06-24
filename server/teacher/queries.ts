import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  teacher,
  student,
  classSubject,
  schoolClass,
  studentClass,
  studentScore,
} from "@/lib/db/schema";



export async function getAssignedSubjects(teacherId: number) {
  return db.query.classSubject.findMany({
    where: eq(classSubject.teacherId, teacherId),
    with: {
      class: true,
      subject: true,
    },
  });
}


export async function getAssignedClasses(teacherId: number) {
  return db.query.schoolClass.findMany({
    where: eq(schoolClass.classTeacherId, teacherId),
  });
}


export async function getClassSubject(classSubjectId: number) {
  return db.query.classSubject.findFirst({
    where: eq(classSubject.id, classSubjectId),
    with: {
      class: true,
      subject: true,
      teacher: true,
      scoreSetup: true,
    },
  });
}


export async function getClassStudents(classId: number, sessionId: number) {
  return db.query.studentClass.findMany({
    where: and(
      eq(studentClass.classId, classId),
      eq(studentClass.sessionId, sessionId)
    ),
    with: {
      student: true,
    },
  });
}


export async function getSubjectScores(classSubjectId: number, termId: number) {
  return db.query.studentScore.findMany({
    where: and(
      eq(studentScore.classSubjectId, classSubjectId),
      eq(studentScore.termId, termId)
    ),
    with: {
      student: true,
      scoreSetup: true,
    },
  });
}


export async function getStudentSubjectScores(
  studentId: number,
  classSubjectId: number,
  termId: number
) {
  return db.query.studentScore.findMany({
    where: and(
      eq(studentScore.studentId, studentId),
      eq(studentScore.classSubjectId, classSubjectId),
      eq(studentScore.termId, termId)
    ),
    with: {
      scoreSetup: true,
    },
  });
}



export async function getStudent(studentId: number) {
  return db.query.student.findFirst({
    where: eq(student.id, studentId),
  });
}

export async function getTeacher(teacherId: number) {
  return db.query.teacher.findFirst({
    where: eq(teacher.id, teacherId),
  });
}
