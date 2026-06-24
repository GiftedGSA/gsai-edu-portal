import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { reportCard, studentScore } from "@/lib/db/schema";

export async function getStudentReportCard(studentId: number, termId: number) {
  const result = await db.query.reportCard.findFirst({
    where: and(
      eq(reportCard.studentId, studentId),
      eq(reportCard.termId, termId),
      eq(reportCard.status, "approved")
    ),
    with: {
      student: true,
      class: true,
      term: {
        with: {
          session: true,
        },
      },
    },
  });

  if (!result) {
    throw new Error("Result not available");
  }

  const scores = await db.query.studentScore.findMany({
    where: and(
      eq(studentScore.studentId, studentId),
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
  });

  const grouped = Object.values(
    scores.reduce((acc, score) => {
      const key = score.classSubjectId;

      if (!acc[key]) {
        acc[key] = {
          subjectId: score.classSubject.subject.id,
          subject: score.classSubject.subject.name,
          total: 0,
          components: [],
        };
      }

      acc[key].components.push({
        column: score.scoreSetup.columnName,
        score: score.score,
        maxScore: score.scoreSetup.maxScore,
      });

      acc[key].total += score.score;

      return acc;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }, {} as Record<number, any>)
  );

  const totalScore = grouped.reduce((sum, subject) => sum + subject.total, 0);

  return {
    report: result,
    subjects: grouped,
    totalScore,
  };
}
