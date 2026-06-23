import { getCorporaAPI } from "@/api";
import { QUERY_KEY } from "@/api/client";
import type { CorporaQueryData } from "@/api/types";
import { DEFAULT_CORPORA_NAME } from "@/constants";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/contexts/ToastContext";
import type { UseQueryResult } from "@tanstack/react-query";
import { useIsRestoring, useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

/******************************************
 *
 * useUserCorporaQuery
 * - Fetch user specific corpora data from the new corpora endpoint
 *
 * TODO:
 * - Move error hook to general app instance?
 *
 ******************************************/

/**
 * Fetch user specific corpora data from the new corpora endpoint
 * TODO:
 * - Move error hook to general app instance?
 *
 * @returns {UseQueryResult<CorporaQueryData>}
 */
export const useUserCorporaQuery = (options?: {
  notify?: (message: string) => void;
}): UseQueryResult<CorporaQueryData> => {
  const { user, username, loading } = useAuth();
  const isAuthenticated = !!user;
  const isRestoringQueryCache = useIsRestoring();
  const lastNotifiedUsernameRef = useRef<string | null>(null);
  const hasInitializedRef = useRef(false);
  const toast = useToast();

  const query = useQuery({
    queryKey: [QUERY_KEY.corpora, username],
    queryFn: getCorporaAPI,
    enabled: !loading && !isRestoringQueryCache,
    retry: false,
    retryOnMount: false,
    refetchOnMount: false,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    select: (data): CorporaQueryData => {
      return {
        corpora: Object.values(data.corpora)
          .sort((a, b) => a.name.localeCompare(b.name))
          .sort((a, b) => {
            if (a.name === DEFAULT_CORPORA_NAME) return -1;
            if (b.name === DEFAULT_CORPORA_NAME) return 1;
            return 0;
          }),
        availableCorpora: Object.values(data.corpora)
          .filter((corpus) => corpus.available === true)
          .sort((a, b) => a.name.localeCompare(b.name)),
      };
    },
  });

  // Handle query error
  useEffect(() => {
    if (!query.isError) return;
    toast.error("Failed to fetch source info from the server", {
      id: query.errorUpdatedAt + "",
    });
  }, [query.errorUpdatedAt]);

  // Notify on user change once corpora data is ready
  useEffect(() => {
    const notify = options?.notify;
    if (!notify) return;
    if (!query.isSuccess || query.isFetching) return;

    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      lastNotifiedUsernameRef.current = username;
      return;
    }

    if (lastNotifiedUsernameRef.current === username) return;

    notify(isAuthenticated ? `Logged in. Sources updated` : `Logged out. Sources updated`);
    lastNotifiedUsernameRef.current = username;
  }, [options?.notify, query.isSuccess, query.isFetching, query.dataUpdatedAt, username]);

  return query;
};
