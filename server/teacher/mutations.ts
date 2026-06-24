import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { studentScore } from "@/lib/db/schema";

export async function recordScore(data: {
  studentId: number;
  classSubjectId: number;
  termId: number;
  scoreSetupId: number;
  score: number;
}) {
  return db.insert(studentScore).values(data).returning();
}

export async function recordScores(
  scores: {
    studentId: number;
    classSubjectId: number;
    termId: number;
    scoreSetupId: number;
    score: number;
  }[]
) {
  return db.insert(studentScore).values(scores).returning();
}

export async function updateScore(
  studentId: number,
  scoreSetupId: number,
  termId: number,
  score: number
) {
  return db
    .update(studentScore)
    .set({
      score,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(studentScore.studentId, studentId),
        eq(studentScore.scoreSetupId, scoreSetupId),
        eq(studentScore.termId, termId)
      )
    )
    .returning();
}

export async function deleteScore(
  studentId: number,
  scoreSetupId: number,
  termId: number
) {
  return db
    .delete(studentScore)
    .where(
      and(
        eq(studentScore.studentId, studentId),
        eq(studentScore.scoreSetupId, scoreSetupId),
        eq(studentScore.termId, termId)
      )
    )
    .returning();
}
