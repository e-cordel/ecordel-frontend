import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { AuthProvider } from "./AuthProvider";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";

vi.mock("../services/api", () => ({
  default: {
    defaults: { headers: { common: {} } },
    post: vi.fn(),
  },
}));

function AuthDetails() {
  const { user, signIn } = useAuth();

  return (
    <div>
      <span>{user?.roles?.join(",") || "anonymous"}</span>
      <span>{user?.name}</span>
      <button onClick={() => signIn({ username: "reader@example.com", password: "pass" })}>
        Sign in
      </button>
    </div>
  );
}

describe("AuthProvider role loading", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  it("reads authorities from the JWT for the authenticated user", async () => {
    const token = `header.${btoa(JSON.stringify({ roles: ["USER"], name: "Reader Name" }))}.signature`;
    vi.mocked(api.post).mockResolvedValue({ data: { token } } as never);

    render(
      <AuthProvider>
        <AuthDetails />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("USER")).toBeInTheDocument();
    expect(screen.getByText("Reader Name")).toBeInTheDocument();
    expect(JSON.parse(sessionStorage.getItem("@ECordel:user") || "{}").roles).toEqual([
      "USER",
    ]);
  });
});
