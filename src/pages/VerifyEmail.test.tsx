import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import api from "../services/api";
import VerifyEmail from "./VerifyEmail";

vi.mock("../services/api", () => ({
  default: {
    put: vi.fn(),
  },
}));

const verificationId = "a78639c1-3fea-4776-83d6-fb8c0cc2a107";

const renderVerifyEmail = () =>
  render(
    <MemoryRouter>
      <VerifyEmail />
    </MemoryRouter>
  );

describe("VerifyEmail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, "", "/verify-email");
    window.location.hash = `verificationId=${verificationId}&token=one-time-token`;
  });

  it("submits the token from the URL fragment and removes it from browser history", async () => {
    vi.mocked(api.put).mockResolvedValue({} as never);

    renderVerifyEmail();

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith(
        `email-verifications/${verificationId}`,
        { token: "one-time-token" }
      );
    });
    expect(await screen.findByText(/E-mail confirmado/)).toBeInTheDocument();
    expect(window.location.hash).toBe("");
  });

  it("shows a recoverable error when the verification request fails", async () => {
    vi.mocked(api.put).mockRejectedValue(new Error("invalid token"));

    renderVerifyEmail();

    expect(
      await screen.findByText(/inválido ou expirou/)
    ).toBeInTheDocument();
    expect(api.put).toHaveBeenCalledTimes(1);
  });
});
