import { Alert, Box, Button, Link, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { useAuth } from "@/hooks/useAuth";

/**
 *
 */
const LoginForm = function ({
  onSuccess,
  showCorticoCta = true,
}: {
  onSuccess?: () => void;
  showCorticoCta?: boolean;
}) {
  const [searchParams] = useSearchParams();
  const emailParam = searchParams.get("email") ?? "";
  const [email, setEmail] = useState(emailParam);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await login(email, password);
    if (result?.success) {
      onSuccess?.();
    } else {
      if (result.error) {
        console.log("error", result.error);
        const errorMessage =
          typeof result.error === "string"
            ? result.error
            : typeof result.error?.message === "string"
              ? result.error?.message
              : "Unknown error";
        setError(errorMessage);
      }
    }
    setLoading(false);
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        width: "100%",
      }}
    >
      <TextField
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        fullWidth
        autoComplete="username"
        autoFocus
      />
      <TextField
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        fullWidth
        autoComplete="current-password"
      />
      <Box sx={{ textAlign: "right", mt: -1.5, mb: 1 }}>
        <Link
          href="https://accounts.cortico.ai/password_reset"
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            color: "text.secondary",
            textDecoration: "none",
            fontSize: "0.875rem",
            fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
            fontWeight: 400,
            "&:hover:not(.Mui-disabled)": { textDecoration: "underline" },
          }}
        >
          Forgot password?
        </Link>
      </Box>
      <Button type="submit" variant="contained" loading={loading} fullWidth>
        Log in
      </Button>
      {error && (
        <Alert severity="error" variant="outlined" sx={{ mt: 1 }}>
          {error}
        </Alert>
      )}
      {showCorticoCta && (
        <Box sx={{ textAlign: "center", mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Don&apos;t have an account or need to set a password (if you usually log in via SSO)?
            Register or update your account on{" "}
            <Link href="https://accounts.cortico.ai/" target="_blank" rel="noopener noreferrer">
              the Cortico platform
            </Link>
            .
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export { LoginForm };
