import { useMutation } from "@tanstack/react-query";
import type { PropsWithChildren } from "react";
import { useEffect, useState } from "react";
import { storage } from "@/utils/storage";
import type { AuthContextState } from "@/contexts/AuthContext";
import { AuthContext, queryClient } from "@/contexts/AuthContext";
import { authApiBaseUrl as apiBaseUrl } from "@/config";

const IDLE_TIMEOUT_MS = 2 * 60 * 60 * 1000; // 2 hours

const AuthProvider = function ({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthContextState["user"]>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isOpenLoginDialog, setShowLoginDialog] = useState<boolean>(false);
  const [logoutReason, setLogoutReason] = useState<AuthContextState["logoutReason"]>(null);

  useEffect(() => {
    // Check if user is logged in on mount
    const token = storage.getToken();
    if (token) {
      queryClient
        .fetchQuery({
          queryKey: ["verifyToken"],
          queryFn: () => verifyToken(token),
          staleTime: Infinity, // Keep the result forever until explicitly invalidated
          gcTime: Infinity, // Never delete from cache
        })
        .catch((error: unknown) => {
          console.error("Token verification failed:", error);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const verifyToken = async (token) => {
    try {
      const response = await fetch(`${apiBaseUrl}/auth/verify-token`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        // Only remove token if it's an auth error
        if (response.status === 401) {
          console.error("Clearing Token");
          storage.clearToken();
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.valid) {
        setUser(data.user);
        return data.user;
      } else {
        storage.clearToken();
        return null;
      }
    } catch (error: unknown) {
      console.error("Token verification failed:", error);
      // Only remove token for auth errors, not network errors
      if (error && error instanceof Error && error?.message?.includes("401")) {
        console.error("Clearing Token");
        storage.clearToken();
      }
      throw error; // Re-throw to be caught by the caller
    } finally {
      setLoading(false);
    }
  };

  const loginMutation = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const response = await fetch(`${apiBaseUrl}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data: { token: string; user: AuthContextState["user"]; error?: string } =
        await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }
      return data;
    },
    onSuccess: (data) => {
      storage.setToken(data.token);
      setUser(data.user);
    },
    onError: (error) => {
      console.error("Login failed:", error);
    },
  });

  const login: AuthContextState["login"] = (email, password) => {
    return loginMutation
      .mutateAsync({ email, password })
      .then(() => ({ success: true }))
      .catch((error) => {
        console.error(error.message);
        return {
          success: false,
          error: new Error("An error occured during login. Please try again"),
        };
      });
  };

  const logoutMutation = useMutation({
    mutationFn: async () => {
      // Server-side logout
      console.log("logout");
      const token = storage.getToken();
      if (token) {
        try {
          await fetch(`${apiBaseUrl}/auth/logout`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
        } catch (error) {
          console.error("Backend logout failed:", error);
        }
      }
    },
    onSettled: () => {
      // Client-side cleanup runs on both success and error
      storage.clearToken();
      setUser(null);
      queryClient.clear();
    },
  });

  const logout = () => {
    setLogoutReason("user");
    logoutMutation.mutate();
  };

  useEffect(() => {
    if (!user) return;

    let idleTimer;
    const resetTimer = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        console.log("Idle Logout");
        setLogoutReason("inactivity");
        logoutMutation.mutate();
        setShowLoginDialog(true);
      }, IDLE_TIMEOUT_MS);
    };

    const events = ["mousemove", "mousedown", "keydown", "touchstart", "scroll", "click"];
    events.forEach((e) => window.addEventListener(e, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      clearTimeout(idleTimer);
      events.forEach((e) => window.removeEventListener(e, resetTimer));
    };
  }, [user]);

  const username = (!!user && user?.email) || "guest";

  const value: AuthContextState = {
    user,
    username,
    login,
    logout,
    loading,
    isOpenLoginDialog,
    setShowLoginDialog,
    logoutReason,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export { AuthProvider };
