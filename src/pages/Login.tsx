import {
  Avatar,
  Button,
  Container,
  Grid,
  Link,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { LockOutlined } from "@mui/icons-material";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { SignInCredentials } from "../contexts/AuthProvider";
import { useToast } from "../hooks/useToast";
import { Link as RouterLink } from "react-router-dom";

export default function Login() {
  const { signIn } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const theme = useTheme();
  const { handleSubmit, register } = useForm<SignInCredentials>();

  const onSubmit = async (data: SignInCredentials) => {
    try {
      await signIn(data);
      addToast({ message: "credenciais Ok!", type: "success" });
      navigate("/");
      addToast({ message: "Usuário autenticado com sucesso", type: "success" });
    } catch {
      addToast({
        message: "Credenciais inválidas ou e-mail ainda não confirmado.",
        type: "error",
      });
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <div
        style={{
          marginTop: theme.spacing(8),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Avatar
          sx={{
            margin: theme.spacing(1),
            backgroundColor: theme.palette.secondary.main,
          }}
        >
          <LockOutlined />
        </Avatar>
        <Typography component="h1" variant="h5">
          Login
        </Typography>
        <form
          style={{
            width: "100%", // Fix IE 11 issue.
            marginTop: theme.spacing(1),
          }}
          noValidate
          onSubmit={handleSubmit(onSubmit)}
        >
          <TextField
            variant="outlined"
            margin="normal"
            required
            fullWidth
            id="username"
            label="E-mail ou usuário"
            autoComplete="username"
            autoFocus
            {...register("username")}
          />
          <TextField
            variant="outlined"
            margin="normal"
            required
            fullWidth
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
            {...register("password")}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            sx={{ margin: theme.spacing(3, 0, 2) }}
          >
            Entrar
          </Button>
          <Button
            component={RouterLink}
            to="/register"
            fullWidth
            variant="outlined"
            color="primary"
          >
            Criar conta
          </Button>
          <Grid container>
            <Grid item xs>
              <Link component={RouterLink} to="/">
                Voltar
              </Link>
            </Grid>
            <Grid item>
              <Link component={RouterLink} to="/forgot-password">
                Esqueceu a senha?
              </Link>
            </Grid>
          </Grid>
        </form>
      </div>
    </Container>
  );
}
