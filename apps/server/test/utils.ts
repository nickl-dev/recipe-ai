import app from "../src/app";
import request from "supertest";
import { vi } from "vitest";

const creds = { email: "a@b.com", password: "zf%)39b>.,]V07?0=RVY" };

// Each test gets a fresh user so tests don't depend on each other.
let n = 0;

vi.mock("../src/db/index.js", async () => {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const schema = await import("../src/db/schema.js");
  const { pushSchema } = await import("drizzle-kit/api");
  const db = drizzle(new PGlite(), { schema });
  const { apply } = await pushSchema(schema, db as any);
  await apply();
  return { db, pool: {} };
});

vi.mock("../src/lib/supabase.ts", () => ({
  supabase: {
    storage: {
      from: () => ({
        upload: async () => ({ error: null }),
        getPublicUrl: () => ({ data: { publicUrl: "http://x/avatar" } }),
        list: async () => ({ data: [] }),
        remove: async () => ({})
      })
    }
  }
}));

export async function createUser() {
  const agent = request.agent(app);
  const user = { email: `user${++n}@test.com`, password: creds.password };
  await agent.post("/api/auth/register").send(user).expect(200);
  await agent.post("/api/auth/login").send(user).expect(200);
  const me = await agent.get("/api/auth/me").expect(200);
  return { agent, user, id: me.body.id as string };
}
