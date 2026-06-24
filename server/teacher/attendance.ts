import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { attendanceSession, attendanceRecord } from "@/lib/db/schema";


export async function createAttendanceSession(data: {
  termId: number;
  classId: number;
  date?: string;
}) {
  return db.insert(attendanceSession).values(data).returning();
}


export async function takeAttendance(
  attendanceSessionId: number,
  records: {
    studentId: number;
    status: "present" | "absent" | "excused" | "late";
  }[]
) {
  return db
    .insert(attendanceRecord)
    .values(
      records.map((record) => ({
        attendanceSessionId,
        studentId: record.studentId,
        status: record.status,
      }))
    )
    .returning();
}

export async function updateAttendance(
  attendanceSessionId: number,
  studentId: number,
  status: "present" | "absent" | "excused" | "late"
) {
  return db
    .update(attendanceRecord)
    .set({ status })
    .where(
      and(
        eq(attendanceRecord.attendanceSessionId, attendanceSessionId),
        eq(attendanceRecord.studentId, studentId)
      )
    )
    .returning();
}



export async function getAttendanceSession(attendanceSessionId: number) {
  return db.query.attendanceSession.findFirst({
    where: eq(attendanceSession.id, attendanceSessionId),
    with: {
      class: true,
      term: true,
      records: {
        with: {
          student: true,
        },
      },
    },
  });
}

export async function getAttendanceByDate(classId: number, date: string) {
  return db.query.attendanceSession.findFirst({
    where: and(
      eq(attendanceSession.classId, classId),
      eq(attendanceSession.date, date)
    ),
    with: {
      records: {
        with: {
          student: true,
        },
      },
    },
  });
}

export async function getClassAttendance(classId: number) {
  return db.query.attendanceSession.findMany({
    where: eq(attendanceSession.classId, classId),
    with: {
      records: true,
    },
  });
}

export async function getStudentAttendance(studentId: number) {
  return db.query.attendanceRecord.findMany({
    where: eq(attendanceRecord.studentId, studentId),
    with: {
      session: {
        with: {
          class: true,
          term: true,
        },
      },
    },
  });
}
