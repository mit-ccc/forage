import {
  resetActiveQueryParams,
  useSearchSettings,
  useSearchStoreHasHydrated,
} from "@/stores/searchStore";
import { useActiveQueryParamsAnalysis, useActiveQueryParamsSearch } from "@/hooks/useActiveQuery";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/contexts/ToastContext";
import { useIsRestoring, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useUserCorporaQuery } from "./useCorpora";
import { useActiveSearchQueryKey } from "./useSearchAndAnalysis";
import { useAvailableModels } from ".";
import {
  DEFAULT_CORPORA_NAME,
  DEFAULT_GUEST_ANALYSIS_MODEL,
  DEFAULT_LOGGED_IN_ANALYSIS_MODEL,
} from "@/constants";

/******************************************
 *
 * useInitializeUser
 * - Handle user change initialization.
 * - Reset init flags on auth change
 * - Sync corpora selection to the user's available corpora
 * - Normalize analysis model to valid options for auth state
 *
 ******************************************/

export const useInitializeUser = () => {
  const { user, username, loading: isAuthLoading } = useAuth();
  const isAuthenticated = !!user;
  const toast = useToast();
  const isRestoringQueryCache = useIsRestoring();
  const isSearchStoreHydrated = useSearchStoreHasHydrated();
  const corporaQuery = useUserCorporaQuery({
    notify: (message) => toast.info(message),
  });
  const updateSettings = useSearchSettings.use.update();
  const searchStoreInitializedUsername = useSearchSettings.use.initializedUsername();
  const settingCorpora = useSearchSettings.use.corpora();
  const settingAnalysisModel = useSearchSettings.use.analysisModel();
  const activeQuerySearchParams = useActiveQueryParamsSearch();
  const activeQueryAnalysisParams = useActiveQueryParamsAnalysis();
  const activeSearchQueryKey = useActiveSearchQueryKey();
  const queryClient = useQueryClient();
  const availableModels = useAvailableModels();
  const defaultAnalysisModel = isAuthenticated
    ? DEFAULT_LOGGED_IN_ANALYSIS_MODEL
    : DEFAULT_GUEST_ANALYSIS_MODEL;

  // When a user logs in or out, sync the store states.
  useEffect(() => {
    if (isAuthLoading) return;
    if (isRestoringQueryCache) return;
    if (!isSearchStoreHydrated) return;
    if (corporaQuery.isFetching) return;
    if (username === searchStoreInitializedUsername) return;

    /**
     * 1. Sync Store Corpora
     */
    const availableCorpora = corporaQuery?.data?.availableCorpora || [];
    const publicCorticoCorpus = (availableCorpora || [])?.find(
      (c) => c.name === DEFAULT_CORPORA_NAME,
    );
    const defaultCorpora = availableCorpora?.length
      ? [{ name: publicCorticoCorpus ? publicCorticoCorpus.name : availableCorpora[0].name }]
      : [];

    // 1a: Nothing selected → pick first
    if (settingCorpora.length === 0) {
      updateSettings({ corpora: defaultCorpora });
    }
    // 1b: Validate persisted selection
    const validSelections = settingCorpora.filter((selection) =>
      availableCorpora.find((c) => c.name === selection.name),
    );
    if (validSelections.length === 0 && availableCorpora.length > 0) {
      updateSettings({ corpora: defaultCorpora });
    }
    // 1c: Persisted selection is valid → keep it
    if (validSelections.length !== settingCorpora.length) {
      updateSettings({ corpora: validSelections });
    }

    /**
     * 2. Sync Active & Available Models
     */
    const isCurrentModelValid = availableModels.some((model) => model.key === settingAnalysisModel);
    if (!isCurrentModelValid) {
      updateSettings({ analysisModel: defaultAnalysisModel });
    }

    /**
     * 3. Sync active query
     * - If user has active query params (from persist), allow using active query from cache.
     * - If active query params contain invalid data, remove
     */
    if (activeQuerySearchParams) {
      // If activeQuery contains corpora not available to current user, clear active query
      if (
        activeQuerySearchParams?.corpora?.length &&
        availableCorpora?.length &&
        activeQuerySearchParams.corpora.some(
          (corpusName) => !availableCorpora.some((c) => c.name === corpusName),
        )
      ) {
        resetActiveQueryParams();
      }

      // If activeQuery contains a model not available to current user, clear active query
      if (
        activeQueryAnalysisParams?.model &&
        !availableModels.some((model) => model.key === settingAnalysisModel)
      ) {
        resetActiveQueryParams();
      }

      // If active query does not exist in cache, clear active query
      const cached = queryClient.getQueryData(activeSearchQueryKey);
      if (!cached) {
        resetActiveQueryParams();
      }
    }

    // 3. Finally, store synced user
    updateSettings({ initializedUsername: username });
  }, [
    isAuthLoading,
    isRestoringQueryCache,
    isSearchStoreHydrated,
    corporaQuery.dataUpdatedAt,
    corporaQuery.data,
    corporaQuery.status,
    username,
    searchStoreInitializedUsername,
  ]);
};
