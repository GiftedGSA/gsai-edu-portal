import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { reportCard } from "@/lib/db/schema";

export async function createResultRecord(data: {
  studentId: number;
  classId: number;
  termId: number;
}) {
  return db.insert(reportCard).values(data).returning();
}

export async function saveClassTeacherComment(
  reportCardId: number,
  comment: string
) {
  return db
    .update(reportCard)
    .set({
      classTeacherComment: comment,
    })
    .where(eq(reportCard.id, reportCardId))
    .returning();
}

export async function submitResultForApproval(reportCardId: number) {
  return db
    .update(reportCard)
    .set({
      status: "teacher_submitted",
    })
    .where(eq(reportCard.id, reportCardId))
    .returning();
}

export async function getTeacherResultsAwaitingApproval(
  classId: number,
  termId: number
) {
  return db.query.reportCard.findMany({
    where: and(
      eq(reportCard.classId, classId),
      eq(reportCard.termId, termId),
      eq(reportCard.status, "teacher_submitted")
    ),
  });
}
