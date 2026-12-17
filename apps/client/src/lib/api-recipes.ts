import type { GenerateRequest, Recipe, SavedRecipe } from "@recipe/shared";

async function request<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const res = await fetch(`/api/recipes${path}`, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Something went wrong");
  return data;
}

export const recipeApi = {
  fetchSaved: () => request<SavedRecipe[]>("GET", ""),
  generateRecipe: (req: GenerateRequest) =>
    request<Recipe>("POST", "/generate", req),
  saveRecipe: (recipe: Recipe) => {
    request<SavedRecipe>("POST", "", recipe);
  },
  deleteRecipe: (id: string) => request<string>("DELETE", "", { id })
};
