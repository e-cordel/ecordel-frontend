import { Alert, Button, Container, Stack, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import api from "../services/api";

type VerificationState = "loading" | "success" | "error";

export default function VerifyEmail() {
  const [state, setState] = useState<VerificationState>("loading");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;

    const fragment = new URLSearchParams(window.location.hash.slice(1));
    const verificationId = fragment.get("verificationId");
    const token = fragment.get("token");
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}`
    );

    if (!verificationId || !token) {
      setState("error");
      return;
    }

    api
      .put(`email-verifications/${encodeURIComponent(verificationId)}`, { token })
      .then(() => setState("success"))
      .catch(() => setState("error"));
  }, []);

  const message = {
    loading: "Confirmando seu endereço de e-mail...",
    success: "E-mail confirmado. Agora você já pode entrar na sua conta.",
    error:
      "Este link de confirmação é inválido ou expirou. Solicite uma nova confirmação.",
  }[state];

  return (
    <Container component="main" maxWidth="xs" sx={{ mt: 8 }}>
      <Stack spacing={2} alignItems="center">
        <Typography component="h1" variant="h5">
          Confirmação de e-mail
        </Typography>
        <Alert severity={state === "error" ? "error" : state === "success" ? "success" : "info"}>
          {message}
        </Alert>
        {state !== "loading" && (
          <Button component={RouterLink} to="/login" variant="contained">
            Ir para o login
          </Button>
        )}
      </Stack>
    </Container>
  );
}
