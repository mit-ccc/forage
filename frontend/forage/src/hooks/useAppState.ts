import { useSearchSettings, useSearchStoreHasHydrated } from "@/stores/searchStore";
import { useAuth } from "@/hooks/useAuth";
import { useIsRestoring } from "@tanstack/react-query";

/******************************************
 *
 * useAppState
 * - Tells the app whether it is loading or ready for search
 *
 ******************************************/

/**
 * Tells the app whether it is loading or ready for search
 * @returns
 */
export const useAppState = () => {
  const { username, loading: isAuthLoading } = useAuth();
  const isRestoringQueryCache = useIsRestoring();
  const isSearchStoreHydrated = useSearchStoreHasHydrated();
  const searchStoreInitializedUsername = useSearchSettings.use.initializedUsername();
  const isCurrentUserInitialized = username === searchStoreInitializedUsername;
  const initialized =
    !isAuthLoading && !isRestoringQueryCache && isSearchStoreHydrated && isCurrentUserInitialized;
  return {
    initialized,
  };
};
