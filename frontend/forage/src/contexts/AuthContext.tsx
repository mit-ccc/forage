import { QueryClient } from "@tanstack/react-query";
import { createContext } from "react";
import { storage } from "@/utils/storage";

export interface AuthContextState {
  user?: {
    email: string;
    id?: number;
    roles?: string[];
  } | null;
  username: string;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: Error }>;
  logout: () => void;
  loading: boolean;
  isOpenLoginDialog: boolean;
  setShowLoginDialog: (show: boolean) => void;
  logoutReason: "inactivity" | "user" | null;
}

const authContextInitialState: AuthContextState = {
  user: undefined,
  username: "guest",
  login: () => {
    throw new Error("AuthContext not properly initialized");
  },
  logout: () => {
    throw new Error("AuthContext not properly initialized");
  },
  loading: false,
  isOpenLoginDialog: false,
  setShowLoginDialog: (_: boolean) => {
    throw new Error("AuthContext not properly initialized");
  },
  logoutReason: null,
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: false,
      staleTime: 1000 * 60 * 60,
    },
    mutations: {
      // Handle logout redirect
      onSettled: async (data, error) => {
        try {
          // @ts-expect-error Unsure what error type is here
          const responseData = data || (await error?.response?.json());

          if (responseData?.action === "redirect") {
            storage.clearToken();
            queryClient.clear();
            window.location.href = responseData.url;
          }
        } catch (e) {
          console.error("Error handling response:", e);
        }
      },
    },
  },
});

const AuthContext = createContext<AuthContextState>(authContextInitialState);

export { AuthContext };
