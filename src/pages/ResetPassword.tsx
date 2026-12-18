import { Alert, Button, Container, Link, Stack, TextField, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Link as RouterLink } from "react-router-dom";
import api from "../services/api";

interface ResetPasswordForm {
  newPassword: string;
  confirmPassword: string;
}

export default function ResetPassword() {
  const [resetId, setResetId] = useState("");
  const [token, setToken] = useState("");
  const [invalidLink, setInvalidLink] = useState(false);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [success, setSuccess] = useState(false);
  const started = useRef(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordForm>();

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;

    const fragment = new URLSearchParams(window.location.hash.slice(1));
    const fragmentResetId = fragment.get("resetId");
    const fragmentToken = fragment.get("token");
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}`
    );

    if (!fragmentResetId || !fragmentToken) {
      setInvalidLink(true);
      return;
    }

    setResetId(fragmentResetId);
    setToken(fragmentToken);
  }, []);

  const onSubmit = async ({ newPassword }: ResetPasswordForm) => {
    setSubmitFailed(false);
    try {
      await api.put(`password-resets/${encodeURIComponent(resetId)}`, {
        token,
        newPassword,
      });
      setSuccess(true);
    } catch {
      setSubmitFailed(true);
    }
  };

  if (invalidLink || submitFailed) {
    return (
      <Container component="main" maxWidth="xs" sx={{ mt: 8 }}>
        <Stack spacing={2} alignItems="center">
          <Typography component="h1" variant="h5">
            Redefinir senha
          </Typography>
          <Alert severity="error">
            Este link de recuperação é inválido ou expirou. Solicite um novo.
          </Alert>
          <Link component={RouterLink} to="/forgot-password">
            Solicitar novo link
          </Link>
        </Stack>
      </Container>
    );
  }

  if (success) {
    return (
      <Container component="main" maxWidth="xs" sx={{ mt: 8 }}>
        <Stack spacing={2} alignItems="center">
          <Typography component="h1" variant="h5">
            Redefinir senha
          </Typography>
          <Alert severity="success">
            Senha redefinida com sucesso. Agora você pode entrar com sua nova
            senha.
          </Alert>
          <Button component={RouterLink} to="/login" variant="contained">
            Ir para o login
          </Button>
        </Stack>
      </Container>
    );
  }

  return (
    <Container component="main" maxWidth="xs">
      <Stack spacing={2} alignItems="center" sx={{ mt: 8 }}>
        <Typography component="h1" variant="h5">
          Redefinir senha
        </Typography>
        <Stack
          component="form"
          spacing={2}
          sx={{ width: "100%" }}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <TextField
            label="Nova senha"
            type="password"
            autoComplete="new-password"
            autoFocus
            required
            fullWidth
            error={Boolean(errors.newPassword)}
            helperText={errors.newPassword?.message ?? "Mínimo de 8 caracteres."}
            {...register("newPassword", {
              required: "Informe uma senha.",
              minLength: {
                value: 8,
                message: "A senha deve ter pelo menos 8 caracteres.",
              },
              maxLength: {
                value: 72,
                message: "A senha deve ter no máximo 72 caracteres.",
              },
              validate: (value: string) =>
                new TextEncoder().encode(value).length <= 72 ||
                "A senha deve ocupar no máximo 72 bytes.",
            })}
          />
          <TextField
            label="Confirmar nova senha"
            type="password"
            autoComplete="new-password"
            required
            fullWidth
            error={Boolean(errors.confirmPassword)}
            helperText={errors.confirmPassword?.message}
            {...register("confirmPassword", {
              required: "Confirme sua senha.",
              validate: (value: string) =>
                value === watch("newPassword") || "As senhas não coincidem.",
            })}
          />
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? "Redefinindo..." : "Redefinir senha"}
          </Button>
        </Stack>
      </Stack>
    </Container>
  );
}
