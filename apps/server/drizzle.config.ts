import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  schemaFilter: ["recipe_ai_app"],
  tablesFilter: ["users", "user_sessions", "recipes"],
  dbCredentials: { url: process.env.DATABASE_URL! }
});
