const adminSeed = {
  adminId: "tinubu",
  password: "ismyturn",
  name: "Bola Tinubu",
};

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

async function initializeAdmin() {
  const bcrypt = await import("bcryptjs");
  const postgres = (await import("postgres")).default;

  await loadEnvFile(".env.local");
  await loadEnvFile(".env");

  if (!process.env.POSTGRES_URL) {
    throw new Error("POSTGRES_URL is missing. Add it to .env.local or your shell environment.");
  }

  const sql = postgres(process.env.POSTGRES_URL);
  const passwordHash = await bcrypt.default.hash(adminSeed.password, 10);

  try {
    await sql`
      insert into admin (admin_id, password_hash, name)
      values (${adminSeed.adminId}, ${passwordHash}, ${adminSeed.name})
      on conflict (admin_id)
      do update set
        password_hash = excluded.password_hash,
        name = excluded.name
    `;

    console.log(`Admin initialized: ${adminSeed.adminId}`);
  } finally {
    await sql.end();
  }
}

initializeAdmin().catch((error) => {
  console.error("Failed to initialize admin:");
  console.error(error);
  process.exit(1);
});
