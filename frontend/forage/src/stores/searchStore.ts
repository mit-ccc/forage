// searchStore.ts
import type { AnalysisQueryParams, API, Corpus, CorpusModule } from "@/api/types";
import type { GUEST_ANALYSIS_MODEL, LOGGED_IN_ANALYSIS_MODEL } from "@/constants";
import { OBJECTIVE, ZUSTAND_STORE_NAME } from "@/constants";
import { INPUT_SCOPE } from "@/constants";
import {
  DEFAULT_ANALYSIS_MODEL,
  DEFAULT_INPUT_SCOPE,
  DEFAULT_OBJECTIVE,
  OBJECTIVE_OPTIONS,
} from "@/constants";
import { useUserCorporaQuery } from "@/hooks/useCorpora";
import { CustomDateRange } from "@/utils/dateRange";
import { useCallback, useEffect, useState } from "react";
import type { StoreApi, UseBoundStore } from "zustand";
import { create } from "zustand";
import { persist } from "zustand/middleware";

/******************************************
 *
 * searchStore
 * - Zustand store for search state and settings.
 * - Settings persist locally for 24hours to support page refreshes.
 *
 * TODO:
 * - Make sure logged out model is different
 * - Persist with URL
 * - https://zustand.docs.pmnd.rs/learn/guides/connect-to-state-with-url-hash
 *
 ******************************************/

export interface SelectedCorpusEntry {
  name: Corpus["name"];
  moduleIds?: CorpusModule["id"][];
  modules?: CorpusModule["name"][];
}

export interface SearchSettings {
  initializedUsername: string | null;
  corpora: SelectedCorpusEntry[];
  subject: string;
  objective: OBJECTIVE;
  customObjective: string;
  inputScope: INPUT_SCOPE;
  analysisModel: GUEST_ANALYSIS_MODEL | LOGGED_IN_ANALYSIS_MODEL;
  dateRange: [Date | null, Date | null] | null;
  dateRangeEnabled: boolean;
  restrictToHighlights: boolean;
  activeQueryParams: {
    search: API.PostStartSearch.RequestParams;
    analysis: AnalysisQueryParams | null;
  } | null;
  timestamp: number;
}

type SearchState = SearchSettings & {
  update: (updates: Partial<SearchSettings>) => void;
  reset: () => void;
};

export const defaultSettings: SearchSettings = {
  initializedUsername: null,
  corpora: [],
  subject: "",
  customObjective: "",
  objective: DEFAULT_OBJECTIVE,
  inputScope: DEFAULT_INPUT_SCOPE,
  analysisModel: DEFAULT_ANALYSIS_MODEL,
  dateRange: null,
  dateRangeEnabled: false,
  restrictToHighlights: false,
  activeQueryParams: null,
  timestamp: Date.now(),
};

const STORE_PERSIST_TTL = 1000 * 60 * 60 * 24; // 24 hours

const useSearchSettingsBase = create<SearchState>()(
  persist(
    (set) => ({
      ...defaultSettings,
      update: (updates: Partial<SearchState>) => useSearchSettingsBase.setState(updates),
      reset: () => set(defaultSettings),
    }),
    {
      name: ZUSTAND_STORE_NAME,
      // Don't persist select keys
      partialize: ({ initializedUsername: _a, ...otherState }) => otherState,
      // Update version if fields change
      version: 1,
      // Expire persistence
      onRehydrateStorage: () => (state) => {
        if (state) {
          if (Date.now() - (state.timestamp ?? 0) > STORE_PERSIST_TTL) {
            state.reset();
            state.timestamp = Date.now();
            useSearchSettingsBase.persist.clearStorage();
          }
        }
      },
    },
  ),
);

export const useSearchSettings = createSelectors(useSearchSettingsBase);

/******************* Auto Generate Store Selectors ******************** */

type WithSelectors<S> = S extends { getState: () => infer T }
  ? S & { use: { [K in keyof T]: () => T[K] } }
  : never;

function createSelectors<S extends UseBoundStore<StoreApi<object>>>(_store: S) {
  const store = _store as WithSelectors<typeof _store>;
  store.use = {};
  for (const k of Object.keys(store.getState())) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (store.use as any)[k] = () => store((s) => s[k as keyof typeof s]);
  }

  return store;
}

/******************* Store Persistance Hydration ******************** */

export const useSearchStoreHasHydrated = () => {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const unsubFinishHydration = useSearchSettingsBase.persist.onFinishHydration(() =>
      setHydrated(true),
    );
    setHydrated(useSearchSettingsBase.persist.hasHydrated());
    return () => {
      unsubFinishHydration();
    };
  }, []);

  return hydrated;
};

/******************* Store Actions ******************** */

// Corpora
export const setCorpora = (corpora: SearchSettings["corpora"]) =>
  useSearchSettings.setState({ corpora });
export const resetSettingCorpora = () => setCorpora(defaultSettings.corpora);
// Subject
const setSubject = (subject: SearchSettings["subject"]) => useSearchSettings.setState({ subject });
export const resetSettingSubject = () => setSubject(defaultSettings.subject);
// Objective
export const setObjective = (objective: SearchSettings["objective"]) =>
  useSearchSettings.setState({ objective });
export const resetSettingObjective = () => setObjective(defaultSettings.objective);
// Custom Objective
const setCustomObjective = (subject: SearchSettings["subject"]) =>
  useSearchSettings.setState({ subject });
export const resetSettingCustomObjective = () =>
  setCustomObjective(defaultSettings.customObjective);
// Input Scope
export const setInputScope = (inputScope: SearchSettings["inputScope"]) =>
  useSearchSettings.setState({ inputScope });
export const resetSettingInputScope = () => setInputScope(defaultSettings.inputScope);
// Analysis Model
export const setAnalysisModel = (analysisModel: SearchSettings["analysisModel"]) =>
  useSearchSettings.setState({ analysisModel });
export const resetSettingAnalysisModel = () => setAnalysisModel(defaultSettings.analysisModel);
// Date Range
export const setDateRange = (dateRange: SearchSettings["dateRange"]) =>
  useSearchSettings.setState({ dateRange });
export const resetSettingDateRange = () => setDateRange(defaultSettings.dateRange);
// Date Range Enabled
export const setDateRangeEnabled = (dateRangeEnabled: SearchSettings["dateRangeEnabled"]) =>
  useSearchSettings.setState({ dateRangeEnabled });
export const resetSettingDateRangeEnabled = () =>
  setDateRangeEnabled(defaultSettings.dateRangeEnabled);
// Restrict To Highlights
export const setRestrictToHighlights = (
  restrictToHighlights: SearchSettings["restrictToHighlights"],
) => useSearchSettings.setState({ restrictToHighlights });
export const resetSettingRestrictToHighlights = () =>
  setRestrictToHighlights(defaultSettings.restrictToHighlights);

// Set subject or custom objective
export const setSubjectOrCustomObjective = (
  subjectOrCustomObjective: SearchSettings["subject"] | SearchSettings["customObjective"],
) => {
  useSearchSettings.setState((s) => {
    if (isObjectiveCustom(s.objective)) {
      return { customObjective: subjectOrCustomObjective, subject: "" };
    } else {
      return { subject: subjectOrCustomObjective, customObjective: "" };
    }
  });
};

// Active Query Params
export const setActiveQueryParams = (activeQueryParams: SearchSettings["activeQueryParams"]) =>
  useSearchSettings.setState({ activeQueryParams });

export const resetActiveQueryParams = () => useSearchSettings.setState({ activeQueryParams: null });

/******************* Search Settings Objectives ******************** */

export function isObjectiveCustom(obj?: OBJECTIVE): boolean {
  if (!obj) return false;
  return obj === OBJECTIVE.other;
}

export function isInputScopeSearchOnly(scope?: INPUT_SCOPE) {
  if (!scope) return false;
  return scope === INPUT_SCOPE.search_only;
}

export const useSettingsObjectiveIsCustom = () =>
  useSearchSettings((s) => isObjectiveCustom(s.objective));

export const useSettingResolvedCustomObjective = () => {
  const isUsingCustomObjective = useSettingsObjectiveIsCustom();
  const settingCustomObjective = useSearchSettings.use.customObjective();
  return isUsingCustomObjective ? settingCustomObjective : "";
};

export const useSettingsUserInputString = () =>
  useSearchSettings((s) =>
    isObjectiveCustom(s.objective)
      ? s.customObjective
      : OBJECTIVE_OPTIONS.find((obj) => obj.key === s.objective)?.prompt_template?.replace(
          "%s",
          s.subject,
        ) || "",
  );

export const useSettingsSubjectOrCustom = () =>
  useSearchSettings((s) => (isObjectiveCustom(s.objective) ? s.customObjective : s.subject));

export const useSettingsSearchExcludesAnalysis = () =>
  useSearchSettings((s) => isInputScopeSearchOnly(s.inputScope));

export const useSettingHasCorpora = () => useSearchSettings((s) => s.corpora.length > 0);

/******************* Restore from History ******************** */

/**
 *
 */
export const useRestoreSettingsFromPastQuery = () => {
  const corporaQuery = useUserCorporaQuery();
  const { availableCorpora } = corporaQuery.data || {};
  return useCallback(
    (
      pastSearchParams?: API.PostStartSearch.RequestParams,
      pastAnalysisParams?: AnalysisQueryParams,
    ): boolean => {
      try {
        if (!pastSearchParams) throw new Error();
        const {
          corpora,
          subject,
          objective,
          customObjective,
          restrictToHighlights,
          inputScope,
          dateRange,
        } = pastSearchParams;
        const updates: Required<
          Omit<SearchSettings, "timestamp" | "initializedUsername" | "activeQueryParams">
        > = {
          corpora: corpora
            .filter((corpusName) =>
              (availableCorpora || []).find((availCorpus) => availCorpus.name === corpusName),
            )
            .map((c) => ({ name: c })),
          subject: subject ?? defaultSettings.subject,
          inputScope: inputScope ?? defaultSettings.inputScope,
          objective: objective ?? defaultSettings.objective,
          customObjective: customObjective ?? defaultSettings.customObjective,
          dateRangeEnabled: !!dateRange,
          dateRange: dateRange
            ? new CustomDateRange(dateRange ?? null).toTuple()
            : defaultSettings.dateRange,
          restrictToHighlights: restrictToHighlights ?? defaultSettings.restrictToHighlights,
          analysisModel: pastAnalysisParams?.model ?? defaultSettings.analysisModel,
        };
        useSearchSettings.setState(updates);
        return true;
      } catch {
        return false;
      }
    },
    [availableCorpora],
  );
};
