import { useEffect } from "react";
import { getErrorMessage, type FallbackProps } from "react-error-boundary";
import ErrorIcon from "@mui/icons-material/Error";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Typography,
} from "@mui/material";

/**
 * Component to render with ReactErrorBoundary
 * @returns
 */
export const ErrorFallback = function ({ error, resetErrorBoundary }: FallbackProps) {
  const isDev = import.meta.env.DEV;
  const hasError = !!error;

  useEffect(() => {
    if (hasError && error) {
      console.error(error);
    }
  }, [error]);

  return (
    <Dialog open={true} slotProps={{ paper: { sx: { minWidth: 500 } } }}>
      <DialogTitle
        variant="h4"
        sx={(theme) => ({ display: "flex", alignItems: "center", gap: theme.spacing(2) })}
      >
        <ErrorIcon
          sx={{
            fontSize: 64,
            color: "error.main",
          }}
        />
        Oops! Something went wrong
      </DialogTitle>
      <DialogContent dividers>
        <Typography variant="body1" color="text.secondary">
          We&apos;re sorry for the inconvenience. <br />
          The application encountered an unexpected error.
        </Typography>
        {isDev && hasError && (
          <Paper
            variant="outlined"
            square
            elevation={0}
            sx={{
              marginTop: 2,
              padding: 2,
              borderRadius: 1,
              textAlign: "left",
              height: 120,
              overflow: "auto",
            }}
          >
            <Typography sx={{ fontFamily: "monospace", fontSize: "0.75rem" }}>
              {error?.toString()}
              {getErrorMessage(error)}
            </Typography>
          </Paper>
        )}
      </DialogContent>
      <DialogActions sx={{ mx: 2, my: 1 }}>
        <Button variant="outlined" onClick={() => window.location.reload()}>
          Reload Page
        </Button>
        <Button variant="contained" onClick={resetErrorBoundary}>
          Try Again
        </Button>
      </DialogActions>
    </Dialog>
  );
};
