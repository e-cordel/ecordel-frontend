import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import api from "../services/api";
import ForgotPassword from "./ForgotPassword";

vi.mock("../services/api", () => ({
  default: {
    post: vi.fn(),
  },
}));

const renderForgotPassword = () =>
  render(
    <MemoryRouter>
      <ForgotPassword />
    </MemoryRouter>
  );

describe("ForgotPassword", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.post).mockResolvedValue({} as never);
  });

  it("blocks submission when the e-mail is empty", async () => {
    const user = userEvent.setup();
    renderForgotPassword();

    await user.click(screen.getByRole("button", { name: "Enviar link de recuperação" }));

    expect(await screen.findByText("Informe seu e-mail.")).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it("blocks submission when the e-mail is invalid", async () => {
    const user = userEvent.setup();
    renderForgotPassword();

    await user.type(screen.getByRole("textbox", { name: "E-mail" }), "not-an-email");
    await user.click(screen.getByRole("button", { name: "Enviar link de recuperação" }));

    expect(await screen.findByText("Informe um e-mail válido.")).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it("posts the trimmed e-mail and shows a non-committal success message", async () => {
    const user = userEvent.setup();
    renderForgotPassword();

    await user.type(
      screen.getByRole("textbox", { name: "E-mail" }),
      "  reader@example.com  "
    );
    await user.click(screen.getByRole("button", { name: "Enviar link de recuperação" }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("password-resets", {
        email: "reader@example.com",
      });
    });
    const message = await screen.findByText(
      /Se você tiver uma conta com este e-mail/
    );
    expect(message).toBeInTheDocument();
    expect(message.textContent).not.toMatch(/não (existe|está cadastrado)/i);
  });

  it("shows a generic retry message when the request fails", async () => {
    const user = userEvent.setup();
    vi.mocked(api.post).mockRejectedValueOnce(new Error("network"));
    renderForgotPassword();

    await user.type(screen.getByRole("textbox", { name: "E-mail" }), "reader@example.com");
    await user.click(screen.getByRole("button", { name: "Enviar link de recuperação" }));

    expect(
      await screen.findByText(/Não foi possível enviar o link agora/)
    ).toBeInTheDocument();
  });
});
