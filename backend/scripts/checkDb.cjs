/**
 * Prints a quick health summary for the XAMPP database.
 *
 *   cd backend
 *   npm run db:check
 */

const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const mysql = require("mysql2/promise");

const host = process.env.DB_HOST || "127.0.0.1";
const port = Number(process.env.DB_PORT || 3306);
const user = process.env.DB_USERNAME || process.env.DB_USER || "root";
const password = process.env.DB_PASSWORD ?? "";
const database = process.env.DB_NAME;

async function main() {
  if (!database) throw new Error("DB_NAME is missing in backend/.env");

  const connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    database,
    connectTimeout: 10000,
  });

  try {
    const [roles] = await connection.query(
      "SELECT role, COUNT(*) AS count FROM Users GROUP BY role ORDER BY role"
    );
    const [statuses] = await connection.query(
      "SELECT status, COUNT(*) AS count FROM Blogs GROUP BY status ORDER BY status"
    );
    const [latest] = await connection.query(
      "SELECT title, status, category, createdAt FROM Blogs ORDER BY createdAt DESC LIMIT 5"
    );
    const [demoUsers] = await connection.query(
      "SELECT name, email, role FROM Users WHERE email LIKE '%@readium.demo' ORDER BY role"
    );

    console.log(`\nDatabase: ${database} @ ${host}:${port} (user: ${user})`);
    console.log("\nUsers by role");
    roles.forEach((row) => console.log(`  ${String(row.role || "(empty)").padEnd(10)} ${row.count}`));
    console.log("\nPosts by status");
    statuses.forEach((row) => console.log(`  ${String(row.status).padEnd(10)} ${row.count}`));
    console.log("\nLatest posts");
    latest.forEach((row) =>
      console.log(`  [${row.status}] ${row.title} (${row.category || "General"})`)
    );
    console.log("\nDemo accounts (password: Demo@Readium1)");
    demoUsers.forEach((row) => console.log(`  ${row.role.padEnd(8)} ${row.email}`));
    console.log("");
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error("Database check failed:", error.message);
  if (error.code === "ECONNREFUSED") {
    console.error("Start MySQL in the XAMPP Control Panel (default port 3306).");
  } else if (error.code === "ER_ACCESS_DENIED_ERROR") {
    console.error("Check DB_USERNAME / DB_PASSWORD in backend/.env.");
  } else if (error.code === "ER_BAD_DB_ERROR") {
    console.error(`Database "${database}" does not exist yet. Run \`npm run db:setup\`.`);
  }
  process.exitCode = 1;
});
