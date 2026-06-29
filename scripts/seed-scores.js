const columns = [
  { columnName: "CA1", maxScore: 20 },
  { columnName: "CA2", maxScore: 20 },
  { columnName: "Exam", maxScore: 60 },
];

async function loadEnvFile(fileName) {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const envPath = path.join(process.cwd(), fileName);

  if (!fs.existsSync(envPath)) {
    return;
  }

  const envContent = fs.readFileSync(envPath, "utf8");

  for (const line of envContent.split(/\r?\n/)) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed
      .slice(separatorIndex + 1)
      .trim()
      .replace(/^['"]|['"]$/g, "");

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

async function seedScoreSetup() {
  const postgres = (await import("postgres")).default;

  await loadEnvFile(".env.local");
  await loadEnvFile(".env");

  if (!process.env.POSTGRES_URL) {
    throw new Error("POSTGRES_URL is missing. Add it to .env.local or your shell environment.");
  }

  const sql = postgres(process.env.POSTGRES_URL);

  try {
    const classSubjects = await sql`select id, class_id, subject_id from class_subject`;

    if (classSubjects.length === 0) {
      console.log("No class-subject assignments found. Nothing to do.");
      return;
    }

    let created = 0;
    let skipped = 0;

    for (const cs of classSubjects) {
      for (const col of columns) {
        const existing = await sql`
          select id from score_setup
          where class_subject_id = ${cs.id} and column_name = ${col.columnName}
        `;

        if (existing.length > 0) {
          skipped++;
        } else {
          await sql`
            insert into score_setup (class_subject_id, column_name, max_score)
            values (${cs.id}, ${col.columnName}, ${col.maxScore})
          `;
          created++;
        }
      }
    }

    console.log(`Score setup complete. Created: ${created}, Already exists: ${skipped}`);
  } finally {
    await sql.end();
  }
}

seedScoreSetup().catch((error) => {
  console.error("Failed to seed score setup:");
  console.error(error);
  process.exit(1);
});
