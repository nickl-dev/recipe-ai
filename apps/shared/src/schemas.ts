import { z } from "zod";

export const ingredientSchema = z.object({
  name: z.string().min(1),
  amount: z.string().min(1) // "2 cups", "1 tbsp"
});

export const recipeSchema = z.object({
  title: z.string().min(1),
  ingredients: z.array(ingredientSchema).min(1),
  steps: z.array(z.string().min(1)).min(1),
  cookTimeMinutes: z.number().int().positive(),
  servings: z.number().int().positive()
});

export const generateRequestSchema = z.object({
  ingredients: z.array(z.string().trim().min(1)).min(1).max(30),
  diet: z.string().optional(),
  cuisine: z.string().optional(),
  maxTimeMinutes: z.number().int().positive().optional(),
  servings: z.number().int().positive().max(20).default(2)
});

export const savedRecipeSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  data: recipeSchema,
  createdAt: z.string()
});

export type Ingredient = z.infer<typeof ingredientSchema>;
export type Recipe = z.infer<typeof recipeSchema>;
export type GenerateRequest = z.infer<typeof generateRequestSchema>;
export type SavedRecipe = z.infer<typeof savedRecipeSchema>;
