import { zodToJsonSchema } from "zod-to-json-schema";
import {
  recipeSchema,
  type GenerateRequest,
  type Recipe
} from "@recipe/shared";
import { groq, MODEL } from "../lib/groq.js";

const jsonSchema = JSON.stringify(
  zodToJsonSchema(recipeSchema, { $refStrategy: "none" })
);

export class GenerationError extends Error {}

function buildPrompt(r: GenerateRequest) {
  const lines = [
    `Create a recipe using these ingredients: ${r.ingredients.join(", ")}.`,
    `It should serve ${r.servings}.`
  ];
  if (r.diet) lines.push(`Diet: ${r.diet}.`);
  if (r.cuisine) lines.push(`Cuisine: ${r.cuisine}.`);
  if (r.maxTimeMinutes)
    lines.push(`Total time must be at most ${r.maxTimeMinutes} minutes.`);
  lines.push("Basic pantry staples (salt, oil, water) are allowed.");
  return lines.join("\n");
}

export async function generateRecipe(req: GenerateRequest): Promise<Recipe> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const completion = await groq.chat.completions.create({
      model: MODEL,
      max_tokens: 2000,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `Respond with only a JSON object matching this JSON Schema:\n${jsonSchema}`
        },
        { role: "user", content: buildPrompt(req) }
      ]
    });

    const text = completion.choices[0]?.message?.content ?? "";
    try {
      const parsed = recipeSchema.safeParse(JSON.parse(text));
      if (parsed.success) return parsed.data;
      console.warn(`Invalid recipe (attempt ${attempt}):`, parsed.error.issues);
    } catch {
      console.warn(`Bad JSON (attempt ${attempt})`);
    }
  }
  throw new GenerationError("Model returned an invalid recipe. Try again.");
}
