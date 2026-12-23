import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders, mockApi, loggedIn } from "@/test/utils";
import MyRecipes from "./my-recipes";
import { expect, describe, test } from "vitest";

const state = { auth: loggedIn };

const makeRecipe = (id: string, title: string) => ({
  id,
  user_id: "066e9db1",
  title,
  created_at: "2026-12-22T13:27:14.149Z",
  data: {
    title,
    servings: 2,
    cookTimeMinutes: 15,
    ingredients: [{ name: "Rice", amount: "2 cups" }],
    steps: ["Cook it."]
  }
});

const saved = [
  makeRecipe("1", "Egg Fried Rice"),
  makeRecipe("2", "Tomato Soup")
];

describe("MyRecipes", () => {
  test("shows skeletons while loading, then the recipes", async () => {
    mockApi({ "GET /api/recipes": { body: saved } });
    const { container } = renderWithProviders(<MyRecipes />, { state });

    expect(
      container.querySelectorAll('[aria-busy="true"]').length
    ).toBeGreaterThan(0);

    expect(await screen.findByText("Egg Fried Rice")).toBeInTheDocument();
    expect(screen.getByText("Tomato Soup")).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
  });

  test("empty state links to the dashboard", async () => {
    mockApi({ "GET /api/recipes": { body: [] } });
    renderWithProviders(<MyRecipes />, { state });

    expect(await screen.findByText(/nothing saved yet/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /generate a recipe/i })
    ).toHaveAttribute("href", "/dashboard");
  });

  test("error state shows the message and no empty state", async () => {
    mockApi({
      "GET /api/recipes": {
        status: 500,
        body: { error: "Server error occurred" }
      }
    });
    renderWithProviders(<MyRecipes />, { state });

    expect(
      await screen.findByText("Server error occurred")
    ).toBeInTheDocument();
    expect(screen.queryByText(/nothing saved yet/i)).not.toBeInTheDocument();
  });

  test("deletes a recipe after confirming", async () => {
    const user = userEvent.setup();
    const api = mockApi({
      "GET /api/recipes": { body: saved },
      "DELETE /api/recipes": { body: saved[0].id }
    });
    renderWithProviders(<MyRecipes />, { state });
    await screen.findByText("Egg Fried Rice");

    await user.click(screen.getAllByRole("button", { name: /^delete$/i })[0]);
    const dialog = await screen.findByRole("alertdialog");
    expect(within(dialog).getByText(/can't be undone/i)).toBeInTheDocument();
    await user.click(
      within(dialog).getByRole("button", { name: /^yes, delete$/i })
    );

    expect(screen.queryByText("Egg Fried Rice")).not.toBeInTheDocument();
    expect(screen.getByText("Tomato Soup")).toBeInTheDocument();
    expect(api).toHaveBeenCalledWith(
      expect.stringContaining("/api/recipes"),
      expect.objectContaining({ method: "DELETE" })
    );
  });

  test("cancelling keeps the recipe", async () => {
    const user = userEvent.setup();
    const api = mockApi({ "GET /api/recipes": { body: saved } });
    renderWithProviders(<MyRecipes />, { state });
    await screen.findByText("Egg Fried Rice");

    await user.click(screen.getAllByRole("button", { name: /^delete$/i })[0]);
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: /cancel/i }));

    expect(screen.getByText("Egg Fried Rice")).toBeInTheDocument();
    expect(api).not.toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ method: "DELETE" })
    );
  });
});
