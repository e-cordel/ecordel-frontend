import { fireEvent, render, screen } from "@testing-library/react";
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

  it("shows the user's initial and account actions for authenticated users", async () => {
    const authContext: AuthContextData = {
      user: { username: "reader", name: "Maria", roles: ["USER"] },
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
    const accountButton = screen.getByRole("button", {
      name: "Menu da conta de Maria",
    });
    expect(accountButton).toHaveTextContent("M");

    fireEvent.click(accountButton);

    expect(await screen.findByRole("menuitem", { name: "Alterar senha" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Logout" })).toBeInTheDocument();
  });
});
