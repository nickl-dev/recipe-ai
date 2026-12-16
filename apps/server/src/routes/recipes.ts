import { Router } from "express";
import { ZodError } from "zod";
import { generateRequestSchema } from "@recipe/shared";
import { generateRecipe, GenerationError } from "../services/generate";

const router = Router();

router.post("/generate", async (req, res) => {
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

export default router;
