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
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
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

  const tables = [
    "student_score",
    "report_card",
    "attendance_record",
    "attendance_session",
    "score_setup",
    "class_subject",
    "student_class",
    "subject",
    "class",
    "term",
    "session",
    "student",
    "teacher",
    "admin",
  ];

  try {
    for (const t of tables) {
      await sql`DELETE FROM ${sql(t)}`;
      console.log(`  Cleared ${t}`);
    }
    console.log("Done.");
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error("Failed:", err);
  process.exit(1);
});
