import axios from "axios";
import {
  Alert,
  Button,
  Container,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useToast } from "../hooks/useToast";

interface ChangePasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const GENERIC_ERROR =
  "Não foi possível alterar a senha agora. Tente novamente mais tarde.";

export default function ChangePassword() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [currentPasswordError, setCurrentPasswordError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordForm>();

  const onSubmit = async ({
    currentPassword,
    newPassword,
  }: ChangePasswordForm) => {
    setCurrentPasswordError("");
    setSubmitError("");
    try {
      await api.put("me/password", { currentPassword, newPassword });
      addToast({ message: "Senha alterada com sucesso.", type: "success" });
      navigate("/");
    } catch (error: unknown) {
      const formError =
        axios.isAxiosError(error) &&
        error.response?.status === 400
          ? (error.response.data as { field?: string } | undefined)
          : undefined;
      if (formError?.field === "currentPassword") {
        setCurrentPasswordError("Senha atual incorreta.");
      } else {
        setSubmitError(GENERIC_ERROR);
      }
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Stack spacing={2} alignItems="center" sx={{ mt: theme.spacing(8) }}>
        <Typography component="h1" variant="h5">
          Alterar senha
        </Typography>
        <Stack
          component="form"
          spacing={2}
          sx={{ width: "100%" }}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          {submitError && <Alert severity="error">{submitError}</Alert>}
          <TextField
            label="Senha atual"
            type="password"
            autoComplete="current-password"
            autoFocus
            required
            fullWidth
            error={Boolean(currentPasswordError) || Boolean(errors.currentPassword)}
            helperText={
              currentPasswordError || errors.currentPassword?.message
            }
            {...register("currentPassword", {
              required: "Informe sua senha atual.",
            })}
          />
          <TextField
            label="Nova senha"
            type="password"
            autoComplete="new-password"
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
            {isSubmitting ? "Alterando..." : "Alterar senha"}
          </Button>
        </Stack>
      </Stack>
    </Container>
  );
}
