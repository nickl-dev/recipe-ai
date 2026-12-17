import { Router } from "express";
import { ZodError } from "zod";
import { generateRequestSchema, recipeSchema } from "@recipe/shared";
import { generateRecipe, GenerationError } from "../services/generate";
import { getUserId } from "../lib/session";
import { db } from "../db";
import { recipes } from "../db/schema";
import { eq } from "drizzle-orm";
import { toPublicRecipe } from "../utils/public";

const router = Router();

router.get("/", async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Not authorized" });

  const data = await db
    .select()
    .from(recipes)
    .where(eq(recipes.userId, userId));

  res.status(200).json(data.map((r) => toPublicRecipe(r)));
});

router.post("/", async (req, res) => {
  const userId = getUserId(req);
  console.log({ userId, body: req.body });
  if (!userId) return res.status(401).json({ error: "Not authorized" });

  const parsed = recipeSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid recipe" });

  try {
    const [recipe] = await db
      .insert(recipes)
      .values({ userId, title: parsed.data.title, data: parsed.data })
      .returning();

    res.status(200).json(toPublicRecipe(recipe));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error occured" });
  }
});

router.post("/generate", async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Not authorized" });

  try {
    const input = generateRequestSchema.parse(req.body);
    const recipe = await generateRecipe(input);
    res.status(200).json(recipe);
  } catch (error) {
    if (error instanceof ZodError) {
      return res
        .status(400)
        .json({ error: "Invalid request", issues: error.issues });
    }

    if (error instanceof GenerationError) {
      return res.status(502).json({ error: error.message });
    }

    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.delete("/", async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Not authorized" });

  const { id } = req.body;

  try {
    const [deletedEntry] = await db
      .delete(recipes)
      .where(eq(recipes.id, id))
      .returning({ id: recipes.id });

    res.status(200).json(deletedEntry.id);
  } catch (error) {
    res.status(500).json({ error: "Server error occured" });
  }
});

export default router;
