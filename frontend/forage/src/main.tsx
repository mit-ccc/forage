import { AuthProvider } from "@/contexts/AuthProvider";
import { queryClient } from "@/contexts/AuthContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ForageApp } from "./App";

const root = document.getElementById("root");

if (!(root instanceof HTMLElement)) {
  throw new Error("Failed to initialize root element");
}

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <ForageApp />
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  </StrictMode>,
);
