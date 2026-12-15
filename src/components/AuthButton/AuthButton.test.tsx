import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { AuthContextData } from "../../contexts/AuthProvider";
import * as hooks from "../../hooks/useAuth";
import { AuthButton } from "./index";

describe("AuthButton", () => {
  it("shows login and registration actions for anonymous users", () => {
    const authContext: AuthContextData = {
      user: undefined,
      signIn: vi.fn(),
      signOut: vi.fn(),
    };
    vi.spyOn(hooks, "useAuth").mockImplementation(() => authContext);

    render(
      <MemoryRouter>
        <AuthButton />
      </MemoryRouter>
    );

    expect(screen.getByRole("button", { name: "Login" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cadastrar" })).toBeInTheDocument();
  });

  it("hides registration and shows logout for authenticated users", () => {
    const authContext: AuthContextData = {
      user: { username: "reader", roles: ["USER"] },
      signIn: vi.fn(),
      signOut: vi.fn(),
    };
    vi.spyOn(hooks, "useAuth").mockImplementation(() => authContext);

    render(
      <MemoryRouter>
        <AuthButton />
      </MemoryRouter>
    );

    expect(screen.queryByRole("button", { name: "Cadastrar" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
  });
});
