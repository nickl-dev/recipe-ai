import { createHash } from "node:crypto";
import { db } from "../db/index.js";
import { eq, and, desc } from "drizzle-orm";
import { generateRecipe, GenerationError } from "../services/generate.js";
import { generateRequestSchema, recipeSchema } from "@recipe/shared";
import { getUserId } from "../lib/session.js";
import { recipes, users } from "../db/schema.js";
import { Router } from "express";
import { toPublicRecipe } from "../utils/public.js";
import { ZodError } from "zod";
import z from "zod";

const router = Router();

router.get("/", async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Not authorized" });

  try {
    const rows = await db
      .select()
      .from(recipes)
      .where(eq(recipes.userId, userId))
      .orderBy(desc(recipes.createdAt));
    res.status(200).json(rows.map(toPublicRecipe));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error occured" });
  }
});

router.post("/", async (req, res) => {
  const userId = getUserId(req);
  console.log({ userId, body: req.body });
  if (!userId) return res.status(401).json({ error: "Not authorized" });

  const parsed = recipeSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid recipe" });

  const contentHash = createHash("sha256")
    .update(JSON.stringify(parsed.data))
    .digest("hex");

  console.log({ userId, body: req.body, parsed, contentHash });
  try {
    const [inserted] = await db
      .insert(recipes)
      .values({
        userId,
        title: parsed.data.title,
        data: parsed.data,
        contentHash
      })
      .onConflictDoNothing()
      .returning();

    if (inserted) return res.status(201).json(toPublicRecipe(inserted));

    // Duplicate: return the one already saved
    const [existing] = await db
      .select()
      .from(recipes)
      .where(
        and(eq(recipes.userId, userId), eq(recipes.contentHash, contentHash))
      );

    res.status(200).json(toPublicRecipe(existing));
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

  const id = z.string().uuid().safeParse(req.body.id);
  if (!id.success) return res.status(400).json({ error: "Invalid id" });

  try {
    const [deletedEntry] = await db
      .delete(recipes)
      .where(and(eq(recipes.id, id.data), eq(recipes.userId, userId)))
      .returning({ id: recipes.id });

    if (!deletedEntry)
      return res.status(404).json({ error: "Recipe not found" });

    res.status(200).json(deletedEntry.id);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error occured" });
  }
});

export default router;
