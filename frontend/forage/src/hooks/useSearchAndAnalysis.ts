import type { UseQueryResult } from "@tanstack/react-query";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { searchAPI, analyzeAPI } from "@/api";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/contexts/ToastContext";
import type { AnalysisQueryData, AnalysisQueryParams, SearchQueryData } from "@/api/types";
import { type API } from "@/api/types";
import {
  useActiveQueryIncludesAnalysis,
  useActiveQueryParamsAnalysis,
  useActiveQueryParamsSearch,
} from "@/hooks/useActiveQuery";
import {
  useSettingResolvedCustomObjective,
  useSettingsUserInputString,
  useSearchSettings,
  setActiveQueryParams,
  isObjectiveCustom,
} from "@/stores/searchStore";
import { useEffect } from "react";
import type { AnalysisQueryKey, SearchQueryKey } from "@/api/client";
import { QUERY_KEY } from "@/api/client";
import { useAppState } from "@/hooks/useAppState";
import { useSettingsFormattedDateRange } from "./useSettingsFormattedDateRange";

/******************************************
 *
 * useSearchAndAnalysis
 * - Runs search and analysis queries with shared state.
 *
 * TODO:
 * - Should include date range if only one date? (ask Ali)
 * - Switch to corpora modules when possible
 *
 ******************************************/

/**
 *
 */
const useAllSettings = (): {
  search: API.PostStartSearch.RequestParams;
  analysis: AnalysisQueryParams;
} => {
  const { user } = useAuth();
  const settingCorpora = useSearchSettings.use.corpora();
  const settingSubject = useSearchSettings.use.subject();
  const settingObjective = useSearchSettings.use.objective();
  const settingInputScope = useSearchSettings.use.inputScope();
  const settingAnalysisModel = useSearchSettings.use.analysisModel();
  const settingRestrictToHighlights = useSearchSettings.use.restrictToHighlights();
  const settingCustomObjective = useSettingResolvedCustomObjective();
  const settingUserInputString = useSettingsUserInputString();
  const isSettingObjectiveCustom = isObjectiveCustom(settingObjective);
  const computedSettingDateRange = useSettingsFormattedDateRange({ formatted: false });
  return {
    search: {
      // TODO: Here is where we can switch to corpora modules when possible
      corpora: settingCorpora.map((corpora) => corpora.name),
      subject: isSettingObjectiveCustom ? undefined : settingSubject,
      objective: settingObjective,
      customObjective: isSettingObjectiveCustom ? settingCustomObjective : undefined,
      inputScope: settingInputScope,
      user: user?.email || "",
      dateRange: computedSettingDateRange as [string | null, string | null] | null,
      restrictToHighlights: settingRestrictToHighlights,
    },
    analysis: {
      userInput: settingUserInputString,
      model: settingAnalysisModel,
      inputScope: settingInputScope,
    },
  };
};

/**
 * Function to execute search
 * - If errored cached search, clear it
 */
export const useExecuteSearch = (): (() => void) => {
  const { username } = useAuth();
  const toast = useToast();
  const allSettings = useAllSettings();
  const queryClient = useQueryClient();
  return () => {
    const newSearchKey = getSearchQueryKey(username, allSettings.search);
    const cachedQueryState = queryClient.getQueryState(newSearchKey);
    if (cachedQueryState) {
      if (cachedQueryState.error) {
        queryClient.invalidateQueries({ queryKey: newSearchKey });
      } else {
        toast.info("Found search in cache.");
      }
    }
    // Execute search
    setActiveQueryParams(allSettings);
  };
};

/**
 * Generate search key
 */
export function getSearchQueryKey(
  username: string,
  searchRequestParams?: API.PostStartSearch.RequestParams,
): SearchQueryKey {
  if (!searchRequestParams) return [QUERY_KEY.search_result, username];
  return [QUERY_KEY.search_result, username, searchRequestParams];
}

/**
 * A key that uses the active search params.
 */
export const useActiveSearchQueryKey = (): SearchQueryKey => {
  const { username } = useAuth();
  const activeQuerySearchParams = useActiveQueryParamsSearch();
  return getSearchQueryKey(username, activeQuerySearchParams);
};

/**
 * Use a tanstack react query representing the active search state.
 *
 * @returns {UseQueryResult<SearchQueryData>}
 */
export const useSearchQuery = (): UseQueryResult<SearchQueryData> => {
  const toast = useToast();
  const { initialized: isAppReadyForSearch } = useAppState();
  const activeQueryParams = useSearchSettings.use.activeQueryParams();
  const hasActiveSearchQueryParams = !!(activeQueryParams && activeQueryParams.search);
  const searchQueryKey = useActiveSearchQueryKey();
  const searchQuery = useQuery({
    queryKey: searchQueryKey,
    queryFn: () => {
      if (!hasActiveSearchQueryParams) {
        throw new Error("Attempting to run search without active params");
      }
      return searchAPI(activeQueryParams?.search);
    },
    enabled: isAppReadyForSearch && hasActiveSearchQueryParams,
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });

  // Handle search error
  useEffect(() => {
    if (!searchQuery.isError) return;
    console.error(searchQuery.error);
    toast.error("There was an error executing this search.", {
      id: searchQuery.errorUpdatedAt + "",
    });
  }, [searchQuery.errorUpdatedAt]);

  return searchQuery;
};

/**
 * Generate analysis key
 */
export function getAnalysisQueryKey(
  username: string,
  analysisQueryParams?: AnalysisQueryParams,
  searchTaskId?: string,
): AnalysisQueryKey {
  if (!analysisQueryParams) return [QUERY_KEY.analysis_result, username];
  return [QUERY_KEY.analysis_result, username, analysisQueryParams, searchTaskId];
}

/**
 * Use a tanstack react query representing the active analysis state.
 *
 * @returns {UseQueryResult<AnalysisQueryData>}
 */
export const useAnalysisQuery = (): UseQueryResult<AnalysisQueryData> => {
  const { username } = useAuth();
  const { initialized: isAppReadyForSearch } = useAppState();
  const activeQueryParams = useSearchSettings.use.activeQueryParams();
  const activeQueryIncludesAnalysis = useActiveQueryIncludesAnalysis();
  const searchQuery = useSearchQuery();
  const hasSearchResults = !!searchQuery.data && searchQuery.data.results.length > 0;
  return useQuery({
    queryKey: [
      QUERY_KEY.analysis_result,
      username,
      activeQueryParams?.analysis,
      searchQuery.data?.task_id,
    ],
    queryFn: () => {
      if (!(activeQueryParams && activeQueryParams.analysis)) {
        throw new Error("Attempting to run analysis without active params");
      }
      return analyzeAPI({
        ...activeQueryParams.analysis,
        results: searchQuery?.data?.results || [],
        logId: searchQuery?.data?.logId + "",
      });
    },
    enabled: isAppReadyForSearch && hasSearchResults && activeQueryIncludesAnalysis,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
    retryOnMount: false,
  });
};

/**
 * Invalidates a cached query that matches the active search query. Used to re-run search.
 *
 * @returns {() => void}
 */
export const useInvalidateActiveSearchQuery = () => {
  const queryKey = useActiveSearchQueryKey();
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({
      queryKey,
    });
  };
};

/**
 * Invalidates a cached query that matches the active analysis query. Used to re-run analysis.
 *
 * @returns {() => void}
 */
export const useInvalidateActiveAnalysisQuery = () => {
  const { username } = useAuth();
  const activeQueryParamsAnalysis = useActiveQueryParamsAnalysis();
  const searchQuery = useSearchQuery();
  const queryClient = useQueryClient();
  const queryKey = getAnalysisQueryKey(
    username,
    activeQueryParamsAnalysis ? activeQueryParamsAnalysis : undefined,
    searchQuery.data?.task_id,
  );
  return () => {
    queryClient.invalidateQueries({
      queryKey,
    });
  };
};
