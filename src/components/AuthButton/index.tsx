import { useState } from "react";
import {
  Avatar,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  useTheme,
} from "@mui/material";
import { LoginOutlined, LogoutOutlined } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export function AuthButton() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const login = () => {
    navigate("/login");
  };

  const logout = () => {
    signOut();
    navigate("/");
  };

  if (!user)
    return (
      <Stack direction="row" spacing={1}>
        <Button
          color="inherit"
          endIcon={<LoginOutlined />}
          onClick={login}
          sx={{ marginLeft: theme.spacing(1) }}
        >
          Login
        </Button>
        <Button color="primary" variant="contained" onClick={() => navigate("/register")}>
          Cadastrar
        </Button>
      </Stack>
    );

  const displayName = user.name?.trim() || user.username;
  const closeMenu = () => setAnchorEl(null);
  const changePassword = () => {
    closeMenu();
    navigate("/alterar-senha");
  };
  const logoutFromMenu = () => {
    closeMenu();
    logout();
  };

  return (
    <>
      <IconButton
        color="inherit"
        aria-label={`Menu da conta de ${displayName}`}
        aria-controls={anchorEl ? "account-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={anchorEl ? "true" : undefined}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={{ marginLeft: theme.spacing(1) }}
      >
        <Avatar sx={{ width: 32, height: 32 }}>
          {displayName.charAt(0).toUpperCase()}
        </Avatar>
      </IconButton>
      <Menu
        id="account-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={closeMenu}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem onClick={changePassword}>Alterar senha</MenuItem>
        <MenuItem onClick={logoutFromMenu}>
          <LogoutOutlined fontSize="small" sx={{ mr: 1 }} />
          Logout
        </MenuItem>
      </Menu>
    </>
  );
}