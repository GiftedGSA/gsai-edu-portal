import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  attendanceRecord,
  reportCard,
  studentClass,
  studentScore,
} from "@/lib/db/schema";
import { groupScoresBySubject } from "@/server/student/results";

export async function getPendingResults() {
  return db.query.reportCard.findMany({
    where: eq(reportCard.status, "teacher_submitted"),
    with: {
      student: true,
      class: true,
      term: true,
    },
  });
}

export async function approveResult(
  reportCardId: number,
  adminId: number,
  comment: string
) {
  return db
    .update(reportCard)
    .set({
      adminComment: comment,
      status: "approved",
      approvedBy: adminId,
      approvedAt: new Date(),
    })
    .where(eq(reportCard.id, reportCardId))
    .returning();
}

export async function rejectResult(reportCardId: number) {
  return db
    .update(reportCard)
    .set({
      status: "draft",
      adminComment: null,
      approvedBy: null,
      approvedAt: null,
    })
    .where(eq(reportCard.id, reportCardId))
    .returning();
}

export async function getApprovedResult(studentId: number, termId: number) {
  return db.query.reportCard.findFirst({
    where: and(
      eq(reportCard.studentId, studentId),
      eq(reportCard.termId, termId),
      eq(reportCard.status, "approved")
    ),
  });
}


export async function getApprovedReportCardsForClassTerm(
  classId: number,
  termId: number
) {
  const cards = await db.query.reportCard.findMany({
    where: and(
      eq(reportCard.classId, classId),
      eq(reportCard.termId, termId),
      eq(reportCard.status, "approved")
    ),
    with: {
      student: true,
      class: {
        with: {
          classTeacher: true,
        },
      },
      term: {
        with: {
          session: true,
        },
      },
    },
  });

  if (cards.length === 0) return [];

  const sessionId = cards[0].term?.session?.id;
  const enrolled = sessionId
    ? await db.query.studentClass.findMany({
        where: and(
          eq(studentClass.classId, classId),
          eq(studentClass.sessionId, sessionId)
        ),
      })
    : [];

  const approvedStudentIds = cards.map((card) => card.studentId);
  const rankingStudentIds =
    enrolled.length > 0
      ? enrolled.map((enrollment) => enrollment.studentId)
      : approvedStudentIds;

  const [scores, attendance] = await Promise.all([
    db.query.studentScore.findMany({
      where: and(
        inArray(studentScore.studentId, rankingStudentIds),
        eq(studentScore.termId, termId)
      ),
      with: {
        scoreSetup: true,
        classSubject: {
          with: {
            subject: true,
          },
        },
      },
    }),
    db.query.attendanceRecord.findMany({
      where: inArray(attendanceRecord.studentId, approvedStudentIds),
    }),
  ]);

  const scoresByStudent = new Map<number, typeof scores>();
  const totalsByStudent = new Map<number, number>();

  for (const score of scores) {
    const studentScores = scoresByStudent.get(score.studentId) ?? [];
    studentScores.push(score);
    scoresByStudent.set(score.studentId, studentScores);
    totalsByStudent.set(
      score.studentId,
      (totalsByStudent.get(score.studentId) ?? 0) + score.score
    );
  }

  const attendanceByStudent = new Map<number, typeof attendance>();

  for (const record of attendance) {
    const studentAttendance = attendanceByStudent.get(record.studentId) ?? [];
    studentAttendance.push(record);
    attendanceByStudent.set(record.studentId, studentAttendance);
  }

  const rankedStudents = rankingStudentIds
    .map((studentId) => ({
      studentId,
      total: totalsByStudent.get(studentId) ?? 0,
    }))
    .filter((student) => student.total > 0)
    .sort((a, b) => b.total - a.total);

  return cards
    .slice()
    .sort((a, b) =>
      `${a.student?.lastName ?? ""} ${a.student?.firstName ?? ""}`.localeCompare(
        `${b.student?.lastName ?? ""} ${b.student?.firstName ?? ""}`
      )
    )
    .map((card) => {
      const subjects = groupScoresBySubject(
        scoresByStudent.get(card.studentId) ?? []
      );
      const totalScore = subjects.reduce(
        (sum, subject) => sum + subject.total,
        0
      );
      const totalMax = subjects.reduce(
        (sum, subject) => sum + subject.maxTotal,
        0
      );
      const currentTotal = totalsByStudent.get(card.studentId) ?? 0;
      const rankedIndex = rankedStudents.findIndex(
        (student) => student.studentId === card.studentId
      );
      const position =
        rankedIndex >= 0
          ? rankedIndex + 1
          : currentTotal === 0
            ? rankedStudents.length + 1
            : rankingStudentIds.length;
      const totalStudents =
        currentTotal === 0
          ? rankedStudents.length || rankingStudentIds.length
          : rankingStudentIds.length;
      const studentAttendance =
        attendanceByStudent.get(card.studentId) ?? [];
      const attendancePresent = studentAttendance.filter(
        (record) => record.status === "present"
      ).length;

      return {
        report: card,
        subjects,
        totalScore,
        totalMax,
        position,
        totalStudents,
        classTeacherName: card.class?.classTeacher?.name ?? null,
        attendancePresent,
        attendanceTotal: studentAttendance.length,
      };
    });
}
