import { LOCAL_STORAGE_PREFIX } from "@/constants";
import type { OmitKeyof } from "@tanstack/react-query";
import { QueryClient } from "@tanstack/react-query";
import type { QueryClient as QueryCoreClient } from "@tanstack/query-core";
import { del, get, set, createStore } from "idb-keyval";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import type { PersistQueryClientOptions } from "@tanstack/react-query-persist-client";
import {
  PersistQueryClientProvider,
  removeOldestQuery,
} from "@tanstack/react-query-persist-client";
import type { PropsWithChildren } from "react";
import type { AnalysisQueryParams, API } from "./types";

/* ============================================================
   Tanstack Query Client
   - Used to handle and cache api calls
============================================================ */

export enum MUTATION_KEY {
  email_capture = "email_capture",
}

export enum QUERY_KEY {
  search_config = "search_config",
  corpora = "corpora",
  conversations = "conversations",
  corpus_info = "corpus_info",
  search_result = "search_result",
  analysis_result = "analysis_result",
}

export type SearchQueryKey =
  | readonly [
      QUERY_KEY.search_result,
      string | "guest",
      API.PostStartSearch.RequestParams | undefined,
    ]
  | readonly [QUERY_KEY.search_result, string | "guest"];

export type AnalysisQueryKey =
  | readonly [
      QUERY_KEY.analysis_result,
      string | "guest",
      AnalysisQueryParams | undefined,
      string | undefined,
    ]
  | readonly [QUERY_KEY.analysis_result, string | "guest"];

/* ============================================================
   Client
============================================================ */

const ms1hr = 1000 * 60 * 60;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: false,
      retryOnMount: false,
      staleTime: ms1hr * 24,
      gcTime: ms1hr * 24,
    },
  },
});

// Devtools
// TypeScript only:
declare global {
  interface Window {
    __TANSTACK_QUERY_CLIENT__: QueryCoreClient;
  }
}
window.__TANSTACK_QUERY_CLIENT__ = queryClient;

// Prevent garbage collection on search results
// TODO: vary the GC time based on user logged in state
queryClient.setQueryDefaults([QUERY_KEY.search_result], {
  staleTime: Infinity,
  gcTime: Infinity,
});

queryClient.setQueryDefaults([QUERY_KEY.analysis_result], {
  staleTime: Infinity,
  gcTime: Infinity,
});

/* ============================================================
   Persister and Client Provider
============================================================ */

// IDB Persister
const store = createStore(LOCAL_STORAGE_PREFIX + "tanstack_query_db", "query_cache_store");

// Define the async storage interface
const IDBStorage = {
  setItem: async (key, value) => set(key, value, store),
  getItem: async (key) => get(key, store),
  removeItem: async (key) => del(key, store),
};

// Create the persister instance
const persister = createAsyncStoragePersister({
  storage: IDBStorage,
  retry: removeOldestQuery,
});

// Increase the default persist from 24hrs to 30days
const ms24hr = ms1hr * 24;
const ms30day = ms24hr * 30;
const persistOptions: OmitKeyof<PersistQueryClientOptions, "queryClient"> = {
  persister,
  maxAge: ms30day,
};

export const CustomQueryClientProvider = function ({ children }: PropsWithChildren) {
  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
      <ReactQueryDevtools />
      {children}
    </PersistQueryClientProvider>
  );
};

/* ============================================================
   Client Methods
============================================================ */

/**
 *
 */
export const clearAllSearchHistory = () => {
  queryClient.removeQueries({ queryKey: [QUERY_KEY["conversations"]] });
  queryClient.removeQueries({ queryKey: [QUERY_KEY.corpus_info] });
  queryClient.removeQueries({ queryKey: [QUERY_KEY.search_result] });
  queryClient.removeQueries({ queryKey: [QUERY_KEY.analysis_result] });
};
