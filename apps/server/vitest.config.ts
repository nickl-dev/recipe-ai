import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    env: {
      NODE_ENV: "test",
      GROQ_API_KEY: "test",
      GROQ_MODE: "test",
      SESSION_SECRET: "test-secret-test-secret-test-secret-1234",
      DATABASE_URL: "postgres://invalid:invalid@localhost:1/none",
      CLIENT_ORIGIN: "http://localhost:5173",
      SUPABASE_URL: "test",
      SUPABASE_SERVICE_ROLE_KEY: "test"
    },
    coverage: {
      provider: "v8",
      include: ["src/**"]
    }
  }
});
