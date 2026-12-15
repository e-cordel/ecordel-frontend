import { PersonAddOutlined } from "@mui/icons-material";
import axios from "axios";
import {
  Alert,
  Avatar,
  Button,
  Container,
  Link,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link as RouterLink } from "react-router-dom";
import api from "../services/api";

interface RegistrationForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function Register() {
  const theme = useTheme();
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [resendMessage, setResendMessage] = useState("");
  const [resendError, setResendError] = useState("");
  const [isResending, setIsResending] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationForm>();

  const onSubmit = async ({ name, email, password }: RegistrationForm) => {
    setSubmitError("");
    try {
      await api.post("users", { name: name.trim(), email: email.trim(), password });
      setSubmittedEmail(email.trim());
    } catch (error: unknown) {
      setSubmitError(
        axios.isAxiosError(error) && error.response?.status === 409
          ? "Este e-mail já está cadastrado. Verifique sua caixa de entrada ou faça login."
          : "Não foi possível concluir o cadastro agora. Tente novamente mais tarde."
      );
    }
  };

  const resendVerification = async () => {
    setResendMessage("");
    setResendError("");
    setIsResending(true);
    try {
      await api.post("email-verifications", { email: submittedEmail });
      setResendMessage(
        "Se houver uma conta pendente para este e-mail, enviaremos uma nova mensagem."
      );
    } catch {
      setResendError(
        "Não foi possível solicitar uma nova mensagem. Tente novamente mais tarde."
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Stack
        spacing={2}
        alignItems="center"
        sx={{ mt: theme.spacing(8), mb: theme.spacing(4) }}
      >
        <Avatar sx={{ backgroundColor: theme.palette.secondary.main }}>
          <PersonAddOutlined />
        </Avatar>
        <Typography component="h1" variant="h5">
          Criar conta
        </Typography>

        {submittedEmail ? (
          <Stack spacing={2} sx={{ width: "100%" }}>
            <Alert severity="success">
              Se {submittedEmail} puder receber uma confirmação, enviaremos uma
              mensagem. Confirme o endereço antes de entrar.
            </Alert>
            {resendMessage && <Alert severity="success">{resendMessage}</Alert>}
            {resendError && <Alert severity="error">{resendError}</Alert>}
            <Button
              variant="outlined"
              onClick={resendVerification}
              disabled={isResending}
            >
              {isResending ? "Enviando..." : "Enviar confirmação novamente"}
            </Button>
            <Link component={RouterLink} to="/login" align="center">
              Voltar para o login
            </Link>
          </Stack>
        ) : (
          <Stack
            component="form"
            spacing={2}
            sx={{ width: "100%" }}
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            {submitError && <Alert severity="error">{submitError}</Alert>}
            <TextField
              label="Nome"
              autoComplete="name"
              autoFocus
              required
              fullWidth
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
              {...register("name", {
                required: "Informe seu nome.",
                maxLength: { value: 255, message: "Use até 255 caracteres." },
              })}
            />
            <TextField
              label="E-mail"
              type="email"
              autoComplete="email"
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
            <TextField
              label="Senha"
              type="password"
              autoComplete="new-password"
              required
              fullWidth
              error={Boolean(errors.password)}
              helperText={errors.password?.message ?? "Mínimo de 8 caracteres."}
              {...register("password", {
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
              label="Confirme a senha"
              type="password"
              autoComplete="new-password"
              required
              fullWidth
              error={Boolean(errors.confirmPassword)}
              helperText={errors.confirmPassword?.message}
              {...register("confirmPassword", {
                required: "Confirme sua senha.",
                validate: (value: string) =>
                  value === watch("password") || "As senhas não coincidem.",
              })}
            />
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? "Cadastrando..." : "Cadastrar"}
            </Button>
            <Link component={RouterLink} to="/login" align="center">
              Já tem uma conta? Entre
            </Link>
          </Stack>
        )}
      </Stack>
    </Container>
  );
}
