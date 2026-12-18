import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import Login from "./Login";

const { authContext } = vi.hoisted(() => ({
  authContext: {
    user: undefined,
    signIn: vi.fn(),
    signOut: vi.fn(),
  },
}));

vi.mock("../hooks/useAuth", () => ({
  useAuth: () => authContext,
}));

vi.mock("../hooks/useToast", () => ({
  useToast: () => ({ addToast: vi.fn() }),
}));

const renderLogin = () =>
  render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );

describe("Login", () => {
  it("links to the forgot password page", () => {
    renderLogin();

    const link = screen.getByRole("link", { name: "Esqueceu a senha?" });
    expect(link).toHaveAttribute("href", "/forgot-password");
  });
});
