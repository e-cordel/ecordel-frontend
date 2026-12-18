import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { vi } from "vitest";
import api from "../services/api";
import ChangePassword from "./ChangePassword";
import { RequireAuth } from "../routes/RequireAuth";
import { AuthContextData } from "../contexts/AuthProvider";

const { addToast, mockedAuthContext } = vi.hoisted(() => ({
  addToast: vi.fn(),
  mockedAuthContext: {
    user: { username: "reader@example.com", roles: ["USER"] },
    signIn: vi.fn(),
    signOut: vi.fn(),
  } satisfies Partial<AuthContextData>,
}));

vi.mock("../services/api", () => ({
  default: {
    put: vi.fn(),
  },
}));

vi.mock("../hooks/useToast", () => ({
  useToast: () => ({ addToast }),
}));

vi.mock("../hooks/useAuth", () => ({
  useAuth: () => mockedAuthContext,
}));

const renderChangePassword = () =>
  render(
    <MemoryRouter initialEntries={["/alterar-senha"]}>
      <Routes>
        <Route
          path="/alterar-senha"
          element={
            <RequireAuth>
              <ChangePassword />
            </RequireAuth>
          }
        />
        <Route path="/" element={<div>Home</div>} />
        <Route path="/login" element={<div>Login</div>} />
      </Routes>
    </MemoryRouter>
  );

const fillForm = async (current: string, newPassword: string, confirmation: string) => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/^Senha atual/), current);
  await user.type(screen.getByLabelText(/^Nova senha/), newPassword);
  await user.type(
    screen.getByLabelText(/^Confirmar nova senha/),
    confirmation
  );
  await user.click(screen.getByRole("button", { name: "Alterar senha" }));
};

describe("ChangePassword", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.put).mockResolvedValue({} as never);
  });

  it("renders behind RequireAuth with the three password fields", () => {
    renderChangePassword();

    expect(screen.getByLabelText(/^Senha atual/)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Nova senha/)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Confirmar nova senha/)).toBeInTheDocument();
  });

  it("submits the current and new password to me/password", async () => {
    renderChangePassword();

    await fillForm("current-password", "new-secure-password", "new-secure-password");

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith("me/password", {
        currentPassword: "current-password",
        newPassword: "new-secure-password",
      });
    });
  });

  it("shows a success toast and navigates home after success", async () => {
    renderChangePassword();

    await fillForm("current-password", "new-secure-password", "new-secure-password");

    await waitFor(() => {
      expect(addToast).toHaveBeenCalledWith({
        message: "Senha alterada com sucesso.",
        type: "success",
      });
    });
    expect(await screen.findByText("Home")).toBeInTheDocument();
  });

  it("blocks mismatched new passwords client-side", async () => {
    renderChangePassword();

    await fillForm("current-password", "new-secure-password", "different-password");

    expect(
      await screen.findByText("As senhas não coincidem.")
    ).toBeInTheDocument();
    expect(api.put).not.toHaveBeenCalled();
  });

  it("blocks short new passwords client-side", async () => {
    renderChangePassword();

    await fillForm("current-password", "short", "short");

    expect(
      await screen.findByText("A senha deve ter pelo menos 8 caracteres.")
    ).toBeInTheDocument();
    expect(api.put).not.toHaveBeenCalled();
  });

  it("marks the current password as incorrect on a 400 field error", async () => {
    vi.mocked(api.put).mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        status: 400,
        data: { field: "currentPassword", error: "Senha atual incorreta" },
      },
    });
    renderChangePassword();

    await fillForm("wrong-current", "new-secure-password", "new-secure-password");

    expect(
      await screen.findByText("Senha atual incorreta.")
    ).toBeInTheDocument();
  });

  it("shows a generic message for other failures", async () => {
    vi.mocked(api.put).mockRejectedValueOnce(new Error("network"));
    renderChangePassword();

    await fillForm("current-password", "new-secure-password", "new-secure-password");

    expect(
      await screen.findByText(/Não foi possível alterar a senha agora/)
    ).toBeInTheDocument();
  });
});
