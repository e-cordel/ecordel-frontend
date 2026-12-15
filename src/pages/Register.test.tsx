import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import api from "../services/api";
import Register from "./Register";

vi.mock("../services/api", () => ({
  default: {
    post: vi.fn(),
  },
}));

const renderRegister = () =>
  render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>
  );

describe("Register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.post).mockResolvedValue({} as never);
  });

  it("submits registration and offers a generic verification resend", async () => {
    const user = userEvent.setup();
    renderRegister();

    await user.type(screen.getByRole("textbox", { name: "Nome" }), "New Reader");
    await user.type(
      screen.getByRole("textbox", { name: "E-mail" }),
      "reader@example.com"
    );
    await user.type(screen.getByLabelText(/^Senha/), "secure-password");
    await user.type(screen.getByLabelText(/^Confirme a senha/), "secure-password");
    await user.click(screen.getByRole("button", { name: "Cadastrar" }));

    expect(api.post).toHaveBeenCalledWith("users", {
      name: "New Reader",
      email: "reader@example.com",
      password: "secure-password",
    });
    expect(
      await screen.findByText(/Confirme o endereço antes de entrar/)
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Enviar confirmação novamente" })
    );
    await waitFor(() => {
      expect(api.post).toHaveBeenLastCalledWith("email-verifications", {
        email: "reader@example.com",
      });
    });
    expect(
      screen.getByText(/Se houver uma conta pendente/)
    ).toBeInTheDocument();
  });

  it("does not submit when the password confirmation differs", async () => {
    const user = userEvent.setup();
    renderRegister();

    await user.type(screen.getByRole("textbox", { name: "Nome" }), "New Reader");
    await user.type(
      screen.getByRole("textbox", { name: "E-mail" }),
      "reader@example.com"
    );
    await user.type(screen.getByLabelText(/^Senha/), "secure-password");
    await user.type(screen.getByLabelText(/^Confirme a senha/), "different-password");
    await user.click(screen.getByRole("button", { name: "Cadastrar" }));

    expect(await screen.findByText("As senhas não coincidem.")).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it("shows a clear error when the email is already registered", async () => {
    const user = userEvent.setup();
    vi.mocked(api.post).mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 409 },
    });
    renderRegister();

    await user.type(screen.getByRole("textbox", { name: "Nome" }), "New Reader");
    await user.type(
      screen.getByRole("textbox", { name: "E-mail" }),
      "reader@example.com"
    );
    await user.type(screen.getByLabelText(/^Senha/), "secure-password");
    await user.type(screen.getByLabelText(/^Confirme a senha/), "secure-password");
    await user.click(screen.getByRole("button", { name: "Cadastrar" }));

    expect(
      await screen.findByText(/Este e-mail já está cadastrado/)
    ).toBeInTheDocument();
  });
});
