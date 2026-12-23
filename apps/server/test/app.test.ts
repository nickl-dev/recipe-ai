import { db } from "../src/db/index";
import { recipes } from "../src/db/schema";
import { test, expect, vi, describe, beforeEach, afterEach } from "vitest";
import app from "../src/app";
import request from "supertest";
import { generateRecipe, GenerationError } from "../src/services/generate";

vi.mock("../src/services/generate", async (orig) => ({
  ...(await orig<typeof import("../src/services/generate")>()),
  generateRecipe: vi.fn()
}));

const recipe = {
  title: "Protein-Packed Egg Yogurt Breakfast",
  servings: 1,
  cookTimeMinutes: 5,
  ingredients: [
    { name: "Boiled eggs", amount: "2" },
    { name: "Greek yogurt", amount: "150g" }
  ],
  steps: ["Chop the eggs.", "Fold them into the yogurt and serve."]
};

const row = (userId: string, contentHash: string) => ({
  userId,
  title: recipe.title,
  data: recipe,
  contentHash
});

vi.mock("../src/db/index.js", async () => {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const schema = await import("../src/db/schema");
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

const creds = { email: "a@b.com", password: "zf%)39b>.,]V07?0=RVY" };

// Each test gets a fresh user so tests don't depend on each other.
let n = 0;

async function createUser() {
  const agent = request.agent(app);
  const user = { email: `user${++n}@test.com`, password: creds.password };
  await agent.post("/api/auth/register").send(user).expect(200);
  await agent.post("/api/auth/login").send(user).expect(200);
  const me = await agent.get("/api/auth/me").expect(200);
  return { agent, user, id: me.body.id as string };
}

describe("health", () => {
  const silence = () => vi.spyOn(console, "error").mockImplementation(() => {});

  test("GET / returns ok when the db responds", async () => {
    const res = await request(app).get("/api/health").expect(200);
    expect(res.body).toEqual({ status: "ok", database: "connected" });
  });

  test("GET / returns 500 when the db is down", async () => {
    const log = silence();
    vi.spyOn(db, "execute").mockRejectedValueOnce(new Error("down"));

    const res = await request(app).get("/api/health").expect(500);
    expect(res.body).toEqual({ status: "error", database: "unavailable" });
    log.mockRestore();
  });

  describe("keep-alive", () => {
    beforeEach(() => {
      vi.stubEnv("CRON_SECRET", "test-secret");
    });
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    test("rejects a missing or wrong secret", async () => {
      await request(app).get("/api/health/keep-alive").expect(401);
      await request(app)
        .get("/api/health/keep-alive")
        .set("Authorization", "Bearer wrong")
        .expect(401);
    });

    test("returns ok with the right secret", async () => {
      const res = await request(app)
        .get("/api/health/keep-alive")
        .set("Authorization", "Bearer test-secret")
        .expect(200);
      expect(res.body.status).toBe("ok");
      expect(new Date(res.body.timestamp).toString()).not.toBe("Invalid Date");
    });

    test("returns 500 when the db query fails", async () => {
      const log = silence();
      vi.spyOn(db, "select").mockImplementationOnce(() => {
        throw new Error("down");
      });

      await request(app)
        .get("/api/health/keep-alive")
        .set("Authorization", "Bearer test-secret")
        .expect(500);
      log.mockRestore();
    });
  });
});

describe("auth", () => {
  test("rejects no email/password ", async () => {
    await request(app).post("/api/auth/login").send({}).expect(401);
    await request(app).post("/api/auth/register").send({}).expect(401);
  });

  test("rejects weak password on register", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ email: "weak@test.com", password: "Strong123" })
      .expect(401);
  });

  test("rejects duplicate email", async () => {
    const { user } = await createUser();
    await request(app).post("/api/auth/register").send(user).expect(409);
  });

  test("rejects wrong password", async () => {
    const { user } = await createUser();
    await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: "wrong" })
      .expect(401);
  });

  test("me returns the logged-in user", async () => {
    const { agent, user } = await createUser();
    const res = await agent.get("/api/auth/me").expect(200);
    expect(res.body.email).toBe(user.email);
  });

  test("logout ends the session", async () => {
    const { agent } = await createUser();
    await agent.post("/api/auth/logout").expect(200);
    await agent.get("/api/auth/me").expect(401);
  });
});

describe("recipes", () => {
  test("requires auth", async () => {
    await request(app).get("/api/recipes").expect(401);
  });

  test("GET returns the user's entries", async () => {
    const { agent, id } = await createUser();
    await db.insert(recipes).values([
      {
        userId: id,
        title: "Protein-Packed Egg Yogurt Breakfast",
        data: {
          steps: [
            "Peel the boiled eggs and chop them coarsely.",
            "Place the Greek yogurt in a bowl and stir in the protein powder until smooth.",
            "Fold the chopped eggs into the yogurt mixture.",
            "Season with a pinch of salt and serve immediately."
          ],
          title: "Protein-Packed Egg Yogurt Breakfast",
          servings: 1,
          ingredients: [
            {
              name: "Boiled eggs",
              amount: "2"
            },
            {
              name: "Greek yogurt",
              amount: "150g"
            },
            {
              name: "Protein powder (vanilla)",
              amount: "1 scoop"
            },
            {
              name: "Salt",
              amount: "pinch"
            }
          ],
          cookTimeMinutes: 5
        },
        contentHash: "123"
      },
      {
        userId: id,
        title: "Protein-Packed Egg Yogurt Breakfast",
        data: {
          steps: [
            "Peel the boiled eggs and chop them coarsely.",
            "Place the Greek yogurt in a bowl and stir in the protein powder until smooth.",
            "Fold the chopped eggs into the yogurt mixture.",
            "Season with a pinch of salt and serve immediately."
          ],
          title: "Protein-Packed Egg Yogurt Breakfast",
          servings: 1,
          ingredients: [
            {
              name: "Boiled eggs",
              amount: "2"
            },
            {
              name: "Greek yogurt",
              amount: "150g"
            },
            {
              name: "Protein powder (vanilla)",
              amount: "1 scoop"
            },
            {
              name: "Salt",
              amount: "pinch"
            }
          ],
          cookTimeMinutes: 5
        },
        contentHash: "456"
      }
    ]);

    const res = await agent.get("/api/recipes").expect(200);
    expect(res.body).toHaveLength(2);
  });

  test("POST creates a recipe, returns existing recipe if saving duplicate", async () => {
    const { agent } = await createUser();
    const body = {
      title: "Quick Chicken & Potato Skillet",
      ingredients: [
        { name: "Cooked chicken breast", amount: "1 cup shredded" },
        { name: "Cooked potatoes", amount: "1 cup diced" },
        { name: "Olive oil", amount: "1 tbsp" },
        { name: "Salt", amount: "to taste" },
        { name: "Water", amount: "1 tbsp" }
      ],
      steps: [
        "Heat oil in a pan over medium heat.",
        "Add potatoes and chicken, stir for 3 minutes.",
        "Season with salt and add water, cook 1 more minute.",
        "Serve immediately."
      ],
      cookTimeMinutes: 5,
      servings: 1
    };
    await agent.post("/api/recipes").send(body).expect(201);
    await agent.post("/api/recipes").send(body).expect(200);
  });

  test("DELETE removes an entry", async () => {
    const { agent, id } = await createUser();
    await db.insert(recipes).values({
      userId: id,
      title: "Protein-Packed Egg Yogurt Breakfast",
      data: {
        steps: [
          "Peel the boiled eggs and chop them coarsely.",
          "Place the Greek yogurt in a bowl and stir in the protein powder until smooth.",
          "Fold the chopped eggs into the yogurt mixture.",
          "Season with a pinch of salt and serve immediately."
        ],
        title: "Protein-Packed Egg Yogurt Breakfast",
        servings: 1,
        ingredients: [
          {
            name: "Boiled eggs",
            amount: "2"
          },
          {
            name: "Greek yogurt",
            amount: "150g"
          },
          {
            name: "Protein powder (vanilla)",
            amount: "1 scoop"
          },
          {
            name: "Salt",
            amount: "pinch"
          }
        ],
        cookTimeMinutes: 5
      },
      contentHash: "123"
    });

    const list = await agent.get("/api/recipes").expect(200);
    const entryId = list.body[0].id;

    const res = await agent
      .delete("/api/recipes")
      .send({ id: entryId })
      .expect(200);
    expect(res.body).toEqual(entryId);
    await agent.get("/api/recipes").expect(200, []);
  });

  test("user cannot see another user's entries", async () => {
    const a = await createUser();
    const b = await createUser();
    await db.insert(recipes).values({
      userId: a.id,
      title: "Protein-Packed Egg Yogurt Breakfast",
      data: {
        steps: [
          "Peel the boiled eggs and chop them coarsely.",
          "Place the Greek yogurt in a bowl and stir in the protein powder until smooth.",
          "Fold the chopped eggs into the yogurt mixture.",
          "Season with a pinch of salt and serve immediately."
        ],
        title: "Protein-Packed Egg Yogurt Breakfast",
        servings: 1,
        ingredients: [
          {
            name: "Boiled eggs",
            amount: "2"
          },
          {
            name: "Greek yogurt",
            amount: "150g"
          },
          {
            name: "Protein powder (vanilla)",
            amount: "1 scoop"
          },
          {
            name: "Salt",
            amount: "pinch"
          }
        ],
        cookTimeMinutes: 5
      },
      contentHash: "123"
    });

    await b.agent.get("/api/recipes").expect(200, []);
  });
});

describe("generate route", () => {
  test("400 on invalid input, 200 on success, 502 on bad model output", async () => {
    const { agent } = await createUser();

    await agent.post("/api/recipes/generate").send({}).expect(400);

    vi.mocked(generateRecipe).mockResolvedValueOnce(recipe);
    const ok = await agent
      .post("/api/recipes/generate")
      .send({ ingredients: ["egg"] })
      .expect(200);
    expect(ok.body.title).toBe(recipe.title);

    vi.mocked(generateRecipe).mockRejectedValueOnce(new GenerationError("bad"));
    await agent
      .post("/api/recipes/generate")
      .send({ ingredients: ["egg"] })
      .expect(502);
  });
});

describe("profile", () => {
  test("PATCH updates the name", async () => {
    const { agent } = await createUser();
    const res = await agent
      .patch("/api/profile")
      .send({ name: "Sam" })
      .expect(200);
    expect(res.body.name).toBe("sam");
  });

  test("avatar accepts images, rejects other types", async () => {
    const { agent } = await createUser();
    await agent
      .post("/api/profile/avatar")
      .attach("avatar", Buffer.from("x"), {
        filename: "a.png",
        contentType: "image/png"
      })
      .expect(200);
    await agent
      .post("/api/profile/avatar")
      .attach("avatar", Buffer.from("x"), {
        filename: "a.txt",
        contentType: "text/plain"
      })
      .expect(400);
  });

  test("DELETE removes the account", async () => {
    const { agent, user } = await createUser();
    await agent.delete("/api/profile").expect(200);
    await request(app).post("/api/auth/login").send(user).expect(401);
  });
});
