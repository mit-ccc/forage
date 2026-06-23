import { GUEST_MODEL_OPTIONS, LOGGED_IN_MODEL_OPTIONS } from "@/constants";
import { useAuth } from "@/hooks/useAuth";

/**
 *
 */
export function useAvailableModels() {
  const { user } = useAuth();
  const isAuthenticated = !!user;
  return isAuthenticated ? LOGGED_IN_MODEL_OPTIONS : GUEST_MODEL_OPTIONS;
}
