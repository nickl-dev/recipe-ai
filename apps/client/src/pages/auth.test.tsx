import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  renderWithProviders,
  mockApi,
  loggedOut,
  testUser
} from "@/test/utils";
import Auth from "./auth";
import { describe, expect, test, vi } from "vitest";

describe("Auth", () => {
  test("register enforces password rules", async () => {
    const user = userEvent.setup();
    mockApi({ "POST /api/auth/register": { body: { user: testUser } } });
    const { store } = renderWithProviders(<Auth />, {
      state: { auth: loggedOut }
    });

    await user.click(screen.getByRole("button", { name: "Register" }));

    await user.type(screen.getByLabelText("Email"), "a@b.com");
    await user.type(screen.getByLabelText("Password"), "weak");
    expect(screen.getByRole("button", { name: "Sign up" })).toBeDisabled();

    await user.clear(screen.getByLabelText("Password"));
    await user.type(screen.getByLabelText("Password"), "Dj#=3Vc:+gHtc1#6yoNe");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    await vi.waitFor(() => expect(store.getState().auth.user).not.toBeNull());
  });

  test("submits credentials", async () => {
    const user = userEvent.setup();
    const api = mockApi({
      "POST /api/auth/login": { body: { user: testUser } }
    });
    renderWithProviders(<Auth />, { state: { auth: loggedOut } });

    await user.type(screen.getByLabelText("Email"), "a@b.com");
    await user.type(screen.getByLabelText("Password"), "anything");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(api).toHaveBeenCalledWith(
      expect.stringContaining("/api/auth/login"),
      expect.objectContaining({ method: "POST" })
    );
  });

  test("shows an error on failed login", async () => {
    const user = userEvent.setup();
    mockApi({
      "POST /api/auth/login": {
        status: 401,
        body: { error: "Invalid credentials" }
      }
    });
    renderWithProviders(<Auth />, { state: { auth: loggedOut } });

    await user.type(screen.getByLabelText("Email"), "a@b.com");
    await user.type(screen.getByLabelText("Password"), "wrong");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("Invalid credentials")).toBeInTheDocument();
  });
});
