import type { API } from "@/api/types";
import { formatDateTime } from "@/utils";
import { hashKey } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAnalysisQuery, useSearchQuery } from "./useSearchAndAnalysis";
import { isInputScopeSearchOnly, isObjectiveCustom, useSearchSettings } from "@/stores/searchStore";
import { getInputScopeOptionLabel, getObjectiveOptionLabel } from "@/constants";

/******************************************
 *
 * useActiveQuery
 * - Uses parameters from the ActiveQuery search store setting
 * - Combines active search and analysis states and results
 * - Derives active query keys and display labels.
 *
 ******************************************/

export const useActiveQueryParamsSearch = () =>
  useSearchSettings((s) => s.activeQueryParams?.search);

export const useActiveQueryParamsSearchDateRange = () =>
  useSearchSettings((s) => s.activeQueryParams?.search.dateRange);

export const useActiveQueryParamsAnalysisModel = () =>
  useSearchSettings((s) => s.activeQueryParams?.analysis?.model);

export const useActiveQueryParamsSearchObjective = () =>
  useSearchSettings((s) => s.activeQueryParams?.search.objective);

export const useActiveQueryParamsInputScopeLabel = () =>
  useSearchSettings((s) => getInputScopeOptionLabel(s.activeQueryParams?.analysis?.inputScope));

export const useActiveQueryParamsUserInputString = () =>
  useSearchSettings((s) => s.activeQueryParams?.analysis?.userInput);

export const useActiveQueryParamsAnalysis = () =>
  useSearchSettings((s) => s.activeQueryParams?.analysis);

export const useActiveQueryIncludesAnalysis = () =>
  useSearchSettings((s) => !isInputScopeSearchOnly(s.activeQueryParams?.search.inputScope));

/******************* Active Query Hooks ******************** */

/**
 * Check if search params are identical to the active query params (used in sources panel)
 *
 * @returns {(searchParams: API.PostStartSearch.RequestParams) => boolean}
 */
export function useSettingsMatchActiveQuerySearchParams() {
  const activeQuerySearchParams = useActiveQueryParamsSearch();
  return (searchParams: API.PostStartSearch.RequestParams) => {
    const hashedActiveSearchKey = hashKey([activeQuerySearchParams]);
    const hashedComparisonKey = hashKey([searchParams]);
    return hashedActiveSearchKey === hashedComparisonKey;
  };
}

/**
 * Format date range for active query
 *
 * TODO:
 * - Use standard date range formatter
 * - Consolidate date range info.
 * - Handle date range logic, and display
 *
 * @returns {(string | boolean)}
 */
export function useActiveQueryDateRange(): string | boolean {
  const activeQueryParamsSearchDateRange = useActiveQueryParamsSearchDateRange();
  return useMemo(() => {
    if (
      !activeQueryParamsSearchDateRange ||
      !activeQueryParamsSearchDateRange[0] ||
      !activeQueryParamsSearchDateRange[1]
    )
      return false;
    return [activeQueryParamsSearchDateRange[0], activeQueryParamsSearchDateRange[1]]
      .map((v) =>
        formatDateTime(v as string, {
          localeStringOptions: {
            year: "numeric",
            day: "numeric",
            month: "numeric",
          },
        }),
      )
      .join(" - ");
  }, [activeQueryParamsSearchDateRange]);
}

/**
 * Get details of active query
 */
export const useActiveQuery = () => {
  const activeQuerySearch = useActiveQueryParamsSearch();
  const activeQueryIncludesAnalysis = useActiveQueryIncludesAnalysis();
  const searchQuery = useSearchQuery();
  const analysisQuery = useAnalysisQuery();
  const objective = useActiveQueryParamsSearchObjective();
  const objectiveLabel = getObjectiveOptionLabel(objective);
  const isQueryObjectiveCustom = isObjectiveCustom(objective);
  const dataUpdatedAt = activeQueryIncludesAnalysis
    ? analysisQuery.dataUpdatedAt || searchQuery.dataUpdatedAt
    : searchQuery.dataUpdatedAt;
  const subjectOrCustomObjective =
    (isQueryObjectiveCustom ? activeQuerySearch?.customObjective : activeQuerySearch?.subject) ||
    "";
  const formattedUpdatedAt = dataUpdatedAt
    ? formatDateTime(dataUpdatedAt, {
        useToday: true,
        useYesterday: true,
        localeStringOptions: {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "numeric",
          minute: "numeric",
        },
      })
    : "";
  const downloadFilename = [
    objectiveLabel,
    subjectOrCustomObjective?.slice(0, 40),
    dataUpdatedAt
      ? formatDateTime(dataUpdatedAt, {
          useToday: false,
          useYesterday: false,
          localeStringOptions: {
            year: "2-digit",
            month: "2-digit",
            day: "2-digit",
          },
        })
      : undefined,
  ]
    .join("_")
    .replace(/[\s<>:"/\\|?*]/g, "_")
    .toLowerCase();
  const results = analysisQuery.data?.rerankedResults || searchQuery.data?.results || [];
  const hasResults = results && results?.length > 0;
  return {
    hasActiveQuery: activeQuerySearch,
    isFetchingSearch: searchQuery.isFetching,
    isFetchingAnalysis: analysisQuery.isFetching,
    isFetchingSearchOrAnalysis: searchQuery.isFetching || analysisQuery.isFetching,
    isError: searchQuery.isError || analysisQuery.isError,
    dataUpdatedAt,
    formattedUpdatedAt,
    downloadFilename,
    results,
    hasResults,
    isQueryObjectiveCustom,
    subjectOrCustomObjective,
  };
};
