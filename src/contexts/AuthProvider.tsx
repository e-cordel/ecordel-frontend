import { createContext, ReactNode, useCallback, useState } from "react";
import api from "../services/api";

export interface User {
  username: string;
  name?: string;
  role?: string;
  roles?: string[];
  isAdmin?: boolean;
}

interface AuthState {
  token: string;
  user: User;
}

export interface SignInCredentials {
  username: string;
  password: string;
}

interface AuthProviderProps {
  children: ReactNode;
}

export interface AuthContextData {
  user?: User;
  signIn(credentials: SignInCredentials): Promise<void>;
  signOut(): void;
}

interface JwtPayload {
  roles?: unknown;
  name?: unknown;
}

const payloadFromToken = (token: string): JwtPayload | undefined => {
  try {
    const encodedPayload = token.split(".")[1];
    if (!encodedPayload) {
      return undefined;
    }

    const normalizedPayload = encodedPayload.replace(/-/g, "+").replace(/_/g, "/");
    const binaryPayload = window.atob(
      normalizedPayload.padEnd(Math.ceil(normalizedPayload.length / 4) * 4, "=")
    );
    const bytes = Uint8Array.from(binaryPayload, (character) =>
      character.charCodeAt(0)
    );
    return JSON.parse(new TextDecoder().decode(bytes)) as JwtPayload;
  } catch {
    return undefined;
  }
};

const userFromToken = (username: string, token: string): User => {
  const payload = payloadFromToken(token);
  const roles = Array.isArray(payload?.roles)
    ? payload.roles.filter((role): role is string => typeof role === "string")
    : [];
  const name =
    typeof payload?.name === "string" && payload.name.trim()
      ? payload.name
      : undefined;

  return {
    username,
    name,
    roles,
    isAdmin: roles.includes("ADMIN"),
  };
};

export const AuthContext = createContext<AuthContextData>(
  {} as AuthContextData
);

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [data, setData] = useState<AuthState | undefined>(() => {
    const token = sessionStorage.getItem("@ECordel:token");
    const user = sessionStorage.getItem("@ECordel:user");

    if (token && user) {
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      const savedUser = JSON.parse(user) as User;
      const tokenUser = userFromToken(savedUser.username, token);
      const tokenRoles = tokenUser.roles ?? [];
      return {
        token,
        user: {
          ...savedUser,
          name: tokenUser.name || savedUser.name,
          roles: tokenRoles.length > 0 ? tokenRoles : savedUser.roles,
          isAdmin: savedUser.isAdmin || tokenUser.isAdmin,
        },
      };
    }

    return undefined;
  });

  const signIn = useCallback(
    async ({ username, password }: SignInCredentials) => {
      const response = await api.post("auth", {
        username,
        password,
      });
      const userFromResponse = response.data?.user as Partial<User> | undefined;
      const rolesFromResponse = response.data?.roles as string[] | undefined;
      const roleFromResponse = response.data?.role as string | undefined;
      const { token } = response.data;
      const tokenUser = userFromToken(username, token);
      const user: User = {
        ...tokenUser,
        ...userFromResponse,
        name: userFromResponse?.name || tokenUser.name,
        roles:
          userFromResponse?.roles ||
          rolesFromResponse ||
          tokenUser.roles,
        role: userFromResponse?.role || roleFromResponse,
        isAdmin: Boolean(
          userFromResponse?.isAdmin ||
            roleFromResponse === "ADMIN" ||
            rolesFromResponse?.includes("ADMIN") ||
            tokenUser.isAdmin
        ),
      };

      sessionStorage.setItem("@ECordel:token", token);
      sessionStorage.setItem("@ECordel:user", JSON.stringify(user));
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      setData({ token, user });
    },
    []
  );

  const signOut = useCallback(() => {
    sessionStorage.removeItem("@ECordel:token");
    sessionStorage.removeItem("@ECordel:user");
    delete api.defaults.headers.common.Authorization;
    setData(undefined);
  }, []);

  return (
    <AuthContext.Provider value={{ user: data?.user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const userIsAdmin = (user?: User) =>
  Boolean(
    user?.isAdmin ||
      user?.role === "ADMIN" ||
      user?.roles?.includes("ADMIN")
  );

export const userCanReview = (user?: User) =>
  Boolean(
    userIsAdmin(user) ||
      user?.role === "EDITOR" ||
      user?.role === "AUTHOR" ||
      user?.roles?.some((role) => ["EDITOR", "AUTHOR"].includes(role))
  );
