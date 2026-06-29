const bcrypt = require("bcryptjs");
const PASSWORD = bcrypt.hashSync("123456", 10);

const FIRST_NAMES = [
  "Adebayo", "Chiamaka", "Emeka", "Folake", "Gambo", "Hauwa", "Ifeanyi",
  "Jummai", "Kelechi", "Lola", "Musa", "Ngozi", "Obinna", "Patience",
  "Quadri", "Rahmat", "Suleiman", "Temitope", "Uche", "Victoria",
  "Wale", "Yemisi", "Zainab", "Adeola", "Bosede", "Chidi", "Damilola",
  "Ebere", "Fatima", "Godwin", "Halima", "Ibrahim", "Jide", "Kemi",
  "Lekan", "Maryam", "Nnamdi", "Olayinka", "Peter", "Queen",
  "Rashidat", "Samuel", "Tunde", "Umar", "Veronica", "Wasiu",
  "Yetunde", "Abdullahi", "Blessing", "Chukwudi",
];

const LAST_NAMES = [
  "Okafor", "Abubakar", "Okonkwo", "Mohammed", "Adeyemi", "Eze",
  "Bello", "Nwachukwu", "Danjuma", "Ogunlade", "Yusuf", "Oluwaseun",
  "Adamu", "Ibrahim", "Aliyu", "Olatunji", "Ugwu", "Oyedele",
  "Suleiman", "Diallo", "Adebisi", "Ekundayo", "Jibril", "Kalu",
  "Lawal", "Mensah", "Njoku", "Obi", "Ojo", "Sanni",
];

const TEACHERS = [
  "Adebayo Okafor", "Chiamaka Abubakar", "Emeka Okonkwo",
  "Folake Mohammed", "Gambo Adeyemi", "Hauwa Eze",
  "Ifeanyi Bello", "Jummai Nwachukwu", "Kelechi Danjuma",
  "Lola Ogunlade", "Musa Yusuf", "Ngozi Oluwaseun",
  "Obinna Adamu", "Patience Ibrahim", "Quadri Aliyu",
  "Rahmat Olatunji", "Suleiman Ugwu", "Temitope Oyedele",
];

const JSS_SUBJECTS = [
  "English Studies", "Mathematics", "Basic Science", "Basic Technology",
  "Social Studies", "Civic Education", "Agricultural Science",
  "Home Economics", "Computer Studies", "Physical Education",
  "CRS/IRS", "French",
];

const SSS_SUBJECTS = [
  "English Language", "Mathematics", "Physics", "Chemistry", "Biology",
  "Further Mathematics", "Economics", "Government", "Literature in English",
  "Commerce", "Accountancy", "Agricultural Science", "Computer Science",
  "Geography", "Civic Education", "CRS/IRS",
];

const ALL_SUBJECTS = [...new Set([...JSS_SUBJECTS, ...SSS_SUBJECTS])];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateStudentName(index) {
  return {
    firstName: FIRST_NAMES[index % FIRST_NAMES.length],
    lastName: LAST_NAMES[index % LAST_NAMES.length],
  };
}

async function loadEnvFile(fileName) {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const envPath = path.join(process.cwd(), fileName);
  if (!fs.existsSync(envPath)) return;
  const envContent = fs.readFileSync(envPath, "utf8");
  for (const line of envContent.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const sep = trimmed.indexOf("=");
    if (sep === -1) continue;
    const key = trimmed.slice(0, sep).trim();
    const value = trimmed.slice(sep + 1).trim().replace(/^['"]|['"]$/g, "");
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

async function main() {
  await loadEnvFile(".env.local");
  await loadEnvFile(".env");

  if (!process.env.POSTGRES_URL) {
    throw new Error("POSTGRES_URL is missing. Add it to .env.local or your shell environment.");
  }

  const postgres = (await import("postgres")).default;
  const sql = postgres(process.env.POSTGRES_URL);

  try {
    // ── Clear existing data ──
    console.log("Clearing existing data...");
    const tables = [
      "student_score", "report_card", "attendance_record",
      "attendance_session", "score_setup", "class_subject",
      "student_class", "subject", "class", "term", "session",
      "student", "teacher", "admin",
    ];
    for (const t of tables) {
      await sql`DELETE FROM ${sql(t)}`;
    }

    // ── Admin ──
    console.log("Creating admin...");
    await sql`
      INSERT INTO admin (admin_id, password_hash, name)
      VALUES (${"admin"}, ${PASSWORD}, ${"Administrator"})
    `;

    // ── Sessions ──
    console.log("Creating sessions and terms...");
    const [sess1] = await sql`
      INSERT INTO session (name, is_active) VALUES (${"2024/2025"}, false) RETURNING id
    `;
    const [sess2] = await sql`
      INSERT INTO session (name, is_active) VALUES (${"2025/2026"}, true) RETURNING id
    `;

    for (const s of [sess1, sess2]) {
      await sql`
        INSERT INTO term (name, session_id, next_term_begins) VALUES
        (${"1st Term"}, ${s.id}, ${"2025-01-13"}),
        (${"2nd Term"}, ${s.id}, ${"2025-05-05"}),
        (${"3rd Term"}, ${s.id}, ${"2025-09-08"})
      `;
    }

    // ── Classes ──
    console.log("Creating classes...");
    const classNames = ["JSS 1", "JSS 2", "JSS 3", "SSS 1", "SSS 2", "SSS 3"];
    const classes = [];
    for (const name of classNames) {
      const [row] = await sql`INSERT INTO class (name) VALUES (${name}) RETURNING id`;
      classes.push({ id: row.id, name });
    }

    const [jss1, jss2, jss3, sss1, sss2, sss3] = classes;

    // ── Subjects ──
    console.log("Creating subjects...");
    const subjectMap = {};
    for (const name of ALL_SUBJECTS) {
      const [row] = await sql`INSERT INTO subject (name) VALUES (${name}) RETURNING id`;
      subjectMap[name] = row.id;
    }

    // ── Teachers ──
    console.log("Creating teachers...");
    const teacherIds = [];
    for (let i = 0; i < TEACHERS.length; i++) {
      const staffId = `TCH/${String(i + 1).padStart(3, "0")}`;
      const [row] = await sql`
        INSERT INTO teacher (staff_id, password_hash, name)
        VALUES (${staffId}, ${PASSWORD}, ${TEACHERS[i]}) RETURNING id
      `;
      teacherIds.push(row.id);
    }

    // Assign class teachers
    const ctAssignments = [
      [jss1.id, teacherIds[0]], [jss2.id, teacherIds[1]], [jss3.id, teacherIds[2]],
      [sss1.id, teacherIds[3]], [sss2.id, teacherIds[4]], [sss3.id, teacherIds[5]],
    ];
    for (const [classId, teacherId] of ctAssignments) {
      await sql`UPDATE class SET class_teacher_id = ${teacherId} WHERE id = ${classId}`;
    }

    // ── Subject-Class Assignments + Score Setup ──
    console.log("Assigning subjects to classes and creating score columns...");
    const jssClassIds = [jss1.id, jss2.id, jss3.id];
    const sssClassIds = [sss1.id, sss2.id, sss3.id];

    let teacherIdx = 0;
    for (const cid of jssClassIds) {
      for (const subj of JSS_SUBJECTS) {
        const [cs] = await sql`
          INSERT INTO class_subject (class_id, subject_id, teacher_id)
          VALUES (${cid}, ${subjectMap[subj]}, ${teacherIds[teacherIdx++ % teacherIds.length]})
          RETURNING id
        `;
        await sql`
          INSERT INTO score_setup (class_subject_id, column_name, max_score) VALUES
          (${cs.id}, ${"CA"}, ${40}),
          (${cs.id}, ${"Exam"}, ${60})
        `;
      }
    }
    for (const cid of sssClassIds) {
      for (const subj of SSS_SUBJECTS) {
        const [cs] = await sql`
          INSERT INTO class_subject (class_id, subject_id, teacher_id)
          VALUES (${cid}, ${subjectMap[subj]}, ${teacherIds[teacherIdx++ % teacherIds.length]})
          RETURNING id
        `;
        await sql`
          INSERT INTO score_setup (class_subject_id, column_name, max_score) VALUES
          (${cs.id}, ${"CA"}, ${40}),
          (${cs.id}, ${"Exam"}, ${60})
        `;
      }
    }

    // ── Students ──
    console.log("Creating 500 students...");
    const dist = [
      [jss1.id, 90], [jss2.id, 85], [jss3.id, 80],
      [sss1.id, 85], [sss2.id, 80], [sss3.id, 80],
    ];

    let studentIndex = 0;
    for (const [classId, count] of dist) {
      for (let i = 0; i < count; i++) {
        const { firstName, lastName } = generateStudentName(studentIndex);
        const className = classes.find(c => c.id === classId).name.replace(/\s/g, "");
        const admissionNo = `${className}/${String(studentIndex + 1).padStart(4, "0")}`;

        const [stud] = await sql`
          INSERT INTO student (admission_no, password_hash, first_name, last_name)
          VALUES (${admissionNo}, ${PASSWORD}, ${firstName}, ${lastName})
          RETURNING id
        `;

        await sql`
          INSERT INTO student_class (student_id, class_id, session_id)
          VALUES (${stud.id}, ${classId}, ${sess2.id})
        `;

        studentIndex++;
      }
    }

    console.log(`\n✅ Seed complete! Created ${studentIndex} students across 6 classes.`);
    console.log("\nLogin credentials (password: 123456):");
    console.log("  Admin:    admin");
    console.log("  Teacher:  TCH/001 through TCH/018");
    console.log("  Students: Admission numbers like JSS1/0001 etc.");
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
