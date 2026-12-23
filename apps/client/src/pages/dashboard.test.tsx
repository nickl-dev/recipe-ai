import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders, mockApi, loggedIn } from "@/test/utils";
import Dashboard from "./dashboard";
import { expect, describe, test, beforeEach } from "vitest";

const state = { auth: loggedIn };

const recipe = {
  title: "Egg Fried Rice",
  servings: 2,
  cookTimeMinutes: 15,
  ingredients: [
    { name: "Rice", amount: "2 cups" },
    { name: "Egg", amount: "2" }
  ],
  steps: ["Scramble the eggs.", "Stir-fry with the rice."]
};

const saved = {
  id: "1",
  title: recipe.title,
  data: recipe,
  createdAt: "2026-12-22T13:27:14.149Z"
};

async function addIngredient(
  user: ReturnType<typeof userEvent.setup>,
  name: string
) {
  await user.type(
    screen.getByPlaceholderText(/add an ingredient/i),
    `${name}{Enter}`
  );
}

describe("Dashboard", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("generate is disabled until an ingredient is added", async () => {
    const user = userEvent.setup();
    mockApi({});
    renderWithProviders(<Dashboard />, { state });

    const button = screen.getByRole("button", { name: /generate recipe/i });
    expect(button).toBeDisabled();

    await addIngredient(user, "egg");
    expect(button).toBeEnabled();
  });

  test("adds and removes ingredient chips", async () => {
    const user = userEvent.setup();
    mockApi({});
    renderWithProviders(<Dashboard />, { state });

    await addIngredient(user, "egg");
    await addIngredient(user, "rice");
    expect(screen.getByText(/egg ×/i)).toBeInTheDocument();
    expect(screen.getByText(/rice ×/i)).toBeInTheDocument();

    await user.click(screen.getByText(/egg ×/i));
    expect(screen.queryByText(/egg ×/i)).not.toBeInTheDocument();
  });

  test("generates a recipe and sends the form options", async () => {
    const user = userEvent.setup();
    const api = mockApi({ "POST /api/recipes/generate": { body: recipe } });
    renderWithProviders(<Dashboard />, { state });

    await addIngredient(user, "egg");
    await user.type(screen.getByPlaceholderText(/cuisine/i), "Thai");
    await user.click(screen.getByRole("button", { name: /generate recipe/i }));

    expect(await screen.findByText("Egg Fried Rice")).toBeInTheDocument();
    expect(screen.getByText(/15 min/i)).toBeInTheDocument();
    expect(screen.getByText("Scramble the eggs.")).toBeInTheDocument();

    expect(api).toHaveBeenCalledWith(
      expect.stringContaining("/api/recipes/generate"),
      expect.objectContaining({
        method: "POST",
        body: expect.stringContaining('"cuisine":"Thai"')
      })
    );
  });

  test("saves a generated recipe", async () => {
    const user = userEvent.setup();
    const api = mockApi({
      "POST /api/recipes/generate": { body: recipe },
      "POST /api/recipes": { body: saved }
    });
    renderWithProviders(<Dashboard />, { state });

    await addIngredient(user, "egg");
    await user.click(screen.getByRole("button", { name: /generate recipe/i }));
    await user.click(
      await screen.findByRole("button", { name: /save recipe/i })
    );

    expect(await screen.findByText(/saved/i)).toBeInTheDocument();
    expect(api).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/recipes$/),
      expect.objectContaining({ method: "POST" })
    );
  });

  test("shows the server error when generation fails", async () => {
    const user = userEvent.setup();
    mockApi({
      "POST /api/recipes/generate": {
        status: 502,
        body: { error: "Model returned an invalid recipe. Try again." }
      }
    });
    renderWithProviders(<Dashboard />, { state });

    await addIngredient(user, "egg");
    await user.click(screen.getByRole("button", { name: /generate recipe/i }));

    expect(await screen.findByText(/invalid recipe/i)).toBeInTheDocument();
    expect(screen.queryByText("Egg Fried Rice")).not.toBeInTheDocument();
  });
});
