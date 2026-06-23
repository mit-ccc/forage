import { Alert, Snackbar } from "@mui/material";
import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useState } from "react";

type ToastSeverity = "success" | "error" | "warning" | "info";
type ToastId = string;

interface ToastPosition {
  vertical: "top" | "bottom";
  horizontal: "left" | "center" | "right";
}

interface Toast {
  id: ToastId;
  message: string;
  severity: ToastSeverity;
  duration: number;
  position: ToastPosition;
  open: boolean;
}

interface ToastOptions {
  id?: ToastId;
  severity?: ToastSeverity;
  duration?: number;
  position?: ToastPosition;
}

interface ToastContextState {
  showToast: (message: string, options?: ToastOptions) => void;
  success: (message: string, options?: Omit<ToastOptions, "severity">) => void;
  error: (message: string, options?: Omit<ToastOptions, "severity">) => void;
  warning: (message: string, options?: Omit<ToastOptions, "severity">) => void;
  info: (message: string, options?: Omit<ToastOptions, "severity">) => void;
}

const defaultState: ToastContextState = {
  showToast: (_m, _o) => {
    throw new Error("Accessing toast context before it is initialized");
  },
  success: (_m, _o) => {
    throw new Error("Accessing toast context before it is initialized");
  },
  error: (_m, _o) => {
    throw new Error("Accessing toast context before it is initialized");
  },
  warning: (_m, _o) => {
    throw new Error("Accessing toast context before it is initialized");
  },
  info: (_m, _o) => {
    throw new Error("Accessing toast context before it is initialized");
  },
};

const ToastContext = createContext<ToastContextState>(defaultState);

/**
 *
 */
export const useToast = (): ToastContextState => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
};

/**
 *
 */
export const ToastProvider = function ({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Map<ToastId, Toast>>(() => new Map());

  const handleClose = (id: ToastId) => {
    setToasts((prev) => {
      const next = new Map(prev);
      const toast = next.get(id);
      if (toast) {
        next.set(id, { ...toast, open: false });
      }
      return next;
    });

    setTimeout(() => {
      setToasts((prev) => {
        const next = new Map(prev);
        next.delete(id);
        return next;
      });
    }, 300);
  };

  const showToast = useCallback((message: string, options: ToastOptions = {}) => {
    const {
      id = Date.now() + "",
      severity = "info",
      duration = 5000,
      position = { vertical: "top", horizontal: "center" },
    } = options;

    const newToast: Toast = {
      id,
      message,
      severity,
      duration,
      position,
      open: true,
    };

    setToasts((prev) => {
      const next = new Map(prev);
      next.set(id, newToast);
      return next;
    });

    if (duration) {
      setTimeout(() => handleClose(id), duration);
    }
  }, []);

  const success: ToastContextState["success"] = (message, options = {}) =>
    showToast(message, { ...options, severity: "success" });

  const error: ToastContextState["error"] = (message, options = {}) =>
    showToast(message, { ...options, severity: "error" });

  const warning: ToastContextState["warning"] = (message, options = {}) =>
    showToast(message, { ...options, severity: "warning" });

  const info: ToastContextState["info"] = (message, options = {}) =>
    showToast(message, { ...options, severity: "info" });

  return (
    <ToastContext.Provider value={{ showToast, success, error, warning, info }}>
      {children}
      {/* Render all active toasts */}
      {Array.from(toasts.values()).map((toast) => (
        <Snackbar
          key={toast.id}
          open={toast.open}
          autoHideDuration={toast.duration}
          onClose={() => handleClose(toast.id)}
          anchorOrigin={toast.position}
          sx={{
            // Stack multiple toasts if needed
            position: "fixed",
            zIndex: 9999,
          }}
        >
          <Alert
            onClose={() => handleClose(toast.id)}
            severity={toast.severity}
            variant="filled"
            sx={{
              width: "100%",
              boxShadow: 3,
            }}
          >
            {toast.message}
          </Alert>
        </Snackbar>
      ))}
    </ToastContext.Provider>
  );
};
