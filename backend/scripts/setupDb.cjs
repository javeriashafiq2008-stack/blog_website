/**
 * One-command XAMPP bootstrap for the Readium API.
 *
 *   cd backend
 *   npm run db:setup            # create DB + tables, seed demo content
 *   npm run db:setup -- --reset # wipe and reseed demo content
 *   npm run db:setup -- --no-seed
 *
 * Connects to MySQL first without selecting a database so it can create the
 * database named in backend/.env, then lets Sequelize sync the models.
 */

const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const mysql = require("mysql2/promise");
const sequelize = require("../config/db_config.cjs");
require("../config/association.cjs");
const { seedDemoData, wipeDemoData } = require("./seedDemo.cjs");

const host = process.env.DB_HOST || "127.0.0.1";
const port = Number(process.env.DB_PORT || 3306);
const user = process.env.DB_USERNAME || process.env.DB_USER || "root";
const password = process.env.DB_PASSWORD ?? "";
const database = process.env.DB_NAME;

const shouldReset = process.argv.includes("--reset");
const skipSeed = process.argv.includes("--no-seed");

function printConnectionHints(error) {
  const code = error?.code || error?.parent?.code || "";
  console.error("\nMySQL setup failed:", error.message);

  if (code === "ECONNREFUSED" || code === "ETIMEDOUT") {
    console.error(
      `No MySQL server answered at ${host}:${port}. Open the XAMPP Control Panel and start MySQL.`
    );
    console.error(
      "If MySQL runs on another port, set DB_PORT in backend/.env (XAMPP default: 3306)."
    );
  } else if (code === "ER_ACCESS_DENIED_ERROR") {
    console.error(
      "MySQL rejected the credentials. XAMPP's default is DB_USERNAME=root with an empty DB_PASSWORD."
    );
    console.error("Update backend/.env if you set a MySQL root password.");
  } else if (code === "ENOTFOUND" || code === "EAI_AGAIN") {
    console.error(`DB_HOST "${host}" could not be resolved. Use 127.0.0.1 for XAMPP.`);
  } else if (code === "ER_BAD_DB_ERROR") {
    console.error(`Database "${database}" does not exist and could not be created.`);
    console.error("Check that your MySQL user can create databases.");
  } else {
    console.error(
      "Check that XAMPP MySQL is running, then verify DB_HOST/DB_PORT/DB_USERNAME/DB_PASSWORD in backend/.env."
    );
  }
}

async function main() {
  if (!database) {
    throw new Error("DB_NAME is missing in backend/.env");
  }
  if (!/^[A-Za-z0-9_]+$/.test(database)) {
    throw new Error(
      `DB_NAME "${database}" contains unsupported characters. Use letters, numbers and underscores only.`
    );
  }

  console.log(`Connecting to MySQL at ${host}:${port} as "${user}"...`);
  const connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    connectTimeout: 10000,
  });

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    console.log(`Database "${database}" is ready.`);
  } finally {
    await connection.end();
  }

  await sequelize.authenticate();
  console.log("Sequelize connected.");

  await sequelize.sync({ alter: process.env.DB_SYNC_ALTER === "true" });
  console.log("Tables synced (Users, Blogs).");

  if (skipSeed) {
    console.log("Skipping demo seed (--no-seed).");
  } else {
    if (shouldReset) {
      await wipeDemoData();
    }
    await seedDemoData();
  }

  await sequelize.close();
  console.log("Database setup complete.\n");
  console.log("Next: `npm run dev` and `cd ../frontend && npm run dev`.");
}

main().catch(async (error) => {
  printConnectionHints(error);
  try {
    await sequelize.close();
  } catch {
    // Ignore shutdown errors on a failed setup.
  }
  process.exitCode = 1;
});
