import { useState } from "react";
import {
  Alert,
  Button,
  Container,
  Link,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { useForm } from "react-hook-form";
import { Link as RouterLink } from "react-router-dom";
import api from "../services/api";

interface ForgotPasswordForm {
  email: string;
}

export default function ForgotPassword() {
  const theme = useTheme();
  const [successMessage, setSuccessMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordForm>();

  const onSubmit = async ({ email }: ForgotPasswordForm) => {
    setSubmitError("");
    setSuccessMessage("");
    try {
      await api.post("password-resets", { email: email.trim() });
      setSuccessMessage(
        "Se você tiver uma conta com este e-mail, você receberá um link para redefinir sua senha."
      );
    } catch {
      setSubmitError(
        "Não foi possível enviar o link agora. Tente novamente mais tarde."
      );
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Stack
        spacing={2}
        alignItems="center"
        sx={{ mt: theme.spacing(8), mb: theme.spacing(4) }}
      >
        <Typography component="h1" variant="h5">
          Recuperar senha
        </Typography>
        {successMessage ? (
          <Alert severity="success">{successMessage}</Alert>
        ) : (
          <Stack
            component="form"
            spacing={2}
            sx={{ width: "100%" }}
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            {submitError && <Alert severity="error">{submitError}</Alert>}
            <Typography variant="body2" align="center">
              Informe o e-mail da sua conta e enviaremos um link para redefinir
              sua senha.
            </Typography>
            <TextField
              label="E-mail"
              type="email"
              autoComplete="email"
              autoFocus
              required
              fullWidth
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
              {...register("email", {
                required: "Informe seu e-mail.",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Informe um e-mail válido.",
                },
              })}
            />
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? "Enviando..." : "Enviar link de recuperação"}
            </Button>
            <Link component={RouterLink} to="/login" align="center">
              Voltar para o login
            </Link>
          </Stack>
        )}
      </Stack>
    </Container>
  );
}
