import { useState, useMemo } from "react";
import { type AnalysisQueryKey, type SearchQueryKey } from "@/api/client";
import type { Query } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import type {
  AnalysisQueryData,
  PastAnalysisData,
  PastQuery,
  PastSearchData,
  SearchQueryData,
} from "@/api/types";
import { isNotUndefined } from "@/utils";
import { useAuth } from "@/hooks/useAuth";
import { useSettingsMatchActiveQuerySearchParams } from "@/hooks/useActiveQuery";
import { resetActiveQueryParams } from "@/stores/searchStore";
import { getAnalysisQueryKey, getSearchQueryKey } from "./useSearchAndAnalysis";

/******************************************
 *
 * usePastQueries
 * - Used primarily in the search history panel
 * - Pulls queries from the cache
 *
 ******************************************/

export function usePastQueries({ isActive }: { isActive: boolean }) {
  const { username } = useAuth();
  const queryClient = useQueryClient();
  const matchesActiveSearchQuery = useSettingsMatchActiveQuerySearchParams();
  const [refreshIndex, setRefreshIndex] = useState<number>(0);
  const queryCache = queryClient.getQueryCache();

  /**
   *
   */
  function refresh() {
    setRefreshIndex(refreshIndex + 1);
  }

  // Past Searches
  const pastSearches: PastSearchData[] = useMemo(() => {
    if (!isActive) return [];
    return (
      queryCache
        .findAll({
          queryKey: getSearchQueryKey(username),
        })
        .map((q) => {
          const typeQ = q as Query<SearchQueryData, Error, SearchQueryData, readonly unknown[]>;
          const queryKey = typeQ.queryKey as Partial<SearchQueryKey>;
          return {
            key: queryKey,
            params: queryKey[2],
            state: typeQ.state,
            result: typeQ.state.data,
          };
        })
        .filter(isNotUndefined)
        .filter((v) => v.params)
        .sort(
          (a, b) =>
            (b.state.dataUpdatedAt || b.state.errorUpdatedAt) -
            (a.state.dataUpdatedAt || a.state.errorUpdatedAt),
        )
        // Put fetching queries at top
        .sort(
          (a, b) =>
            (b.state.fetchStatus === "fetching" ? 1 : 0) -
            (a.state.fetchStatus === "fetching" ? 1 : 0),
        )
    );
  }, [isActive, refreshIndex, username]);

  // Past Analyses
  const pastAnalyses: PastAnalysisData[] = useMemo(() => {
    if (!isActive) return [];
    const queryCache = queryClient.getQueryCache();
    return (
      queryCache
        .findAll({
          queryKey: getAnalysisQueryKey(username),
        })
        .map((q) => {
          const typeQ = q as Query<AnalysisQueryData, Error, AnalysisQueryData, readonly unknown[]>;
          const queryKey = q.queryKey as Partial<AnalysisQueryKey>;
          return {
            key: queryKey,
            params: queryKey[2],
            taskId: queryKey[3],
            state: typeQ.state,
            result: typeQ.state.data,
          };
        })
        .filter(isNotUndefined)
        .filter((v) => v.params)
        .sort(
          (a, b) =>
            (b.state.dataUpdatedAt || b.state.errorUpdatedAt) -
            (a.state.dataUpdatedAt || a.state.errorUpdatedAt),
        )
        // Put fetching queries at top
        .sort(
          (a, b) =>
            (b.state.fetchStatus === "fetching" ? 1 : 0) -
            (a.state.fetchStatus === "fetching" ? 1 : 0),
        )
    );
  }, [isActive, refreshIndex]);

  // Past Queries
  const pastQueries: PastQuery[] = useMemo(() => {
    return pastSearches.map((pastSearch) => {
      const pastSearchTaskId = pastSearch.result?.task_id;
      let pastAnalysis;
      if (pastSearchTaskId) {
        pastAnalysis = pastAnalyses?.find((q) => q.taskId === pastSearchTaskId);
      }
      return { search: pastSearch, analysis: pastAnalysis };
    });
  }, [pastSearches, pastAnalyses]);

  // Has Past Queries
  const hasPastQueries = pastQueries && Array.isArray(pastQueries) && pastQueries.length > 0;

  /**
   *
   */
  function removePastQuery(pastQuery) {
    const { search, analysis } = pastQuery || {};
    if (!(search && search.params)) return;
    // Remove active query to prevent restoring / refetching active
    if (matchesActiveSearchQuery(search.params)) {
      resetActiveQueryParams();
    }
    // Remove cached queries
    setTimeout(() => {
      queryClient.removeQueries({
        queryKey: search.key,
        exact: true,
      });
      if (analysis) {
        queryClient.removeQueries({
          queryKey: analysis.key,
          exact: true,
        });
      }
      refresh();
    }, 1);
  }

  console.log("past", pastSearches);

  return {
    pastQueries,
    hasPastQueries,
    pastSearches,
    removePastQuery,
    refresh,
  };
}
