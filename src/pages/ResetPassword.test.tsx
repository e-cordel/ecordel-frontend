import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import api from "../services/api";
import ResetPassword from "./ResetPassword";

vi.mock("../services/api", () => ({
  default: {
    put: vi.fn(),
  },
}));

const resetId = "a78639c1-3fea-4776-83d6-fb8c0cc2a107";

const renderResetPassword = () =>
  render(
    <MemoryRouter>
      <ResetPassword />
    </MemoryRouter>
  );

const fillPasswords = async (password: string, confirmation: string) => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/^Nova senha/), password);
  await user.type(
    screen.getByLabelText(/^Confirmar nova senha/),
    confirmation
  );
  await user.click(screen.getByRole("button", { name: "Redefinir senha" }));
  return user;
};

describe("ResetPassword", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, "", "/reset-password");
    window.location.hash = `resetId=${resetId}&token=one-time-token`;
  });

  it("submits the fragment data and clears it from browser history", async () => {
    vi.mocked(api.put).mockResolvedValue({} as never);

    renderResetPassword();
    await fillPasswords("new-secure-password", "new-secure-password");

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith(`password-resets/${resetId}`, {
        token: "one-time-token",
        newPassword: "new-secure-password",
      });
    });
    expect(
      await screen.findByText(/Senha redefinida com sucesso/)
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir para o login" })).toHaveAttribute(
      "href",
      "/login"
    );
    expect(window.location.hash).toBe("");
  });

  it("shows the invalid-link state when the fragment is missing", async () => {
    window.location.hash = "";

    renderResetPassword();

    expect(
      await screen.findByText(/Este link de recuperação é inválido ou expirou/)
    ).toBeInTheDocument();
    expect(api.put).not.toHaveBeenCalled();
  });

  it("blocks mismatched passwords client-side", async () => {
    renderResetPassword();

    await fillPasswords("new-secure-password", "different-password");

    expect(
      await screen.findByText("As senhas não coincidem.")
    ).toBeInTheDocument();
    expect(api.put).not.toHaveBeenCalled();
  });

  it("blocks short passwords client-side", async () => {
    renderResetPassword();

    await fillPasswords("short", "short");

    expect(
      await screen.findByText("A senha deve ter pelo menos 8 caracteres.")
    ).toBeInTheDocument();
    expect(api.put).not.toHaveBeenCalled();
  });

  it("shows the invalid/expired message and a link to request a new one when the PUT fails", async () => {
    vi.mocked(api.put).mockRejectedValue(new Error("invalid token"));

    renderResetPassword();
    await fillPasswords("new-secure-password", "new-secure-password");

    expect(
      await screen.findByText(/Este link de recuperação é inválido ou expirou/)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Solicitar novo link" })
    ).toHaveAttribute("href", "/forgot-password");
  });
});
