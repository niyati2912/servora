const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

async function startServer() {
  if (!process.env.JWT_SECRET ||
      process.env.JWT_SECRET === "replace_this_with_a_long_random_secret") {
    throw new Error("Set a real JWT_SECRET in your .env file");
  }

  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`Sevora API running at http://localhost:${PORT}`);
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(
        `\n[Sevora Backend Error] Port ${PORT} is already in use by another process.\n` +
        `Ensure only one Sevora backend instance is running, or check for an existing Node process on port ${PORT}.\n`
      );
      process.exit(1);
    } else {
      console.error("[Sevora Backend Error]:", error);
      process.exit(1);
    }
  });

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  process.once("SIGUSR2", () => {
    server.close(() => {
      process.kill(process.pid, "SIGUSR2");
    });
  });
}

startServer().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});