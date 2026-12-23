import { describe, test, expect, vi } from "vitest";
import { renderWithProviders, mockApi, loggedIn } from "@/test/utils";
import { Route, Routes } from "react-router-dom";
import { screen } from "@testing-library/react";
import Profile from "./profile";
import Auth from "./auth";
import ProtectedRoute from "@/components/protected-route";
import userEvent from "@testing-library/user-event";

const state = { auth: loggedIn };

const renderProfile = () => {
  return renderWithProviders(
    <Routes>
      <Route path="/auth" element={<Auth />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<Profile />} />
      </Route>
    </Routes>,
    { state, route: "/profile" }
  );
};

describe("Profile", () => {
  test("saves the name", async () => {
    const user = userEvent.setup();
    mockApi({ "PATCH /api/profile": { body: { name: "Sam" } } });
    const { store } = renderProfile();
    const save = screen.getByRole("button", { name: "Save changes" });
    expect(save).toBeDisabled();
    await user.type(screen.getByLabelText("Name"), "Sam");
    await user.click(save);
    await vi.waitFor(() =>
      expect(store.getState().auth.user?.name).toBe("Sam")
    );
  });

  test("uploads an avatar, rejects oversized files", async () => {
    const user = userEvent.setup();
    mockApi({
      "POST /api/profile/avatar": { body: { avatar_url: "http://x/y.png" } }
    });
    const { store, container } = renderProfile();
    const input = container.querySelector('input[type="file"]')!;

    const big = new File([new ArrayBuffer(3 * 1024 * 1024)], "big.png", {
      type: "image/png"
    });
    await user.upload(input as HTMLInputElement, big);
    expect(await screen.findByText(/under 2MB/i)).toBeInTheDocument();

    await user.upload(
      input as HTMLInputElement,
      new File(["x"], "a.png", { type: "image/png" })
    );

    await vi.waitFor(() =>
      expect(store.getState().auth.user?.avatar_url).toBe("http://x/y.png")
    );
  });

  test("deletes the account", async () => {
    const user = userEvent.setup();
    mockApi({ "DELETE /api/profile": { body: { message: "Logged out" } } });
    const { store } = renderProfile();

    await user.click(screen.getByRole("button", { name: "Delete account" }));
    await user.click(
      await screen.findByRole("button", { name: "Yes, delete" })
    );
    await vi.waitFor(() => expect(store.getState().auth.user).toBeNull());
  });

  test("shows an error when delete fails", async () => {
    const user = userEvent.setup();
    const api = mockApi({
      "DELETE /api/profile": { status: 500 }
    });
    renderProfile();

    await user.click(screen.getByRole("button", { name: "Delete account" }));
    await user.click(
      await screen.findByRole("button", { name: "Yes, delete" })
    );

    await vi.waitFor(() => expect(api).toHaveBeenCalled());

    expect(
      await screen.findByText("Couldn't delete your account")
    ).toBeInTheDocument();
  });
});
