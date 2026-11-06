const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, ".env") });

require("./config/association.cjs");

const app = require("./app.cjs");
const sequelize = require("./config/db_config.cjs");

const port = Number(process.env.PORT) || 3000;

const server = app.listen(port, () => {
  console.log(`Readium API running on http://localhost:${port}`);
  console.log(`Health check:              http://localhost:${port}/blogapp/health`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${port} is already in use. Stop the other process or set PORT in backend/.env.`
    );
  } else {
    console.error("Server failed to start:", error.message);
  }
  process.exitCode = 1;
});

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: process.env.DB_SYNC_ALTER === "true" });
    console.log("Database connection established successfully.");

    const [rows] = await sequelize.query("SELECT COUNT(*) AS count FROM Blogs");
    const postCount = Number(rows?.[0]?.count || 0);
    if (postCount === 0) {
      console.log(
        "The database is empty. Run `npm run db:setup` from backend/ to create tables and seed demo content."
      );
    } else {
      console.log(`Database ready with ${postCount} blog post(s).`);
    }
  } catch (error) {
    console.error("Unable to connect to MySQL:", error.message);
    console.error(
      "Start MySQL from the XAMPP Control Panel, check backend/.env (DB_HOST=127.0.0.1), then run `npm run db:setup`."
    );
    console.error(
      "The API remains online: the frontend will automatically switch to its built-in demo content."
    );
  }
})();
