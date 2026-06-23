import {
  isInputScopeSearchOnly,
  useSearchSettings,
  useSettingsObjectiveIsCustom,
} from "@/stores/searchStore";
import { useAvailableModels } from ".";
import { useUserCorporaQuery } from "./useCorpora";
import { CUSTOM_OBJECTIVE_MAX_LENGTH, INPUT_SCOPE_OPTIONS, SUBJECT_MAX_LENGTH } from "@/constants";
import { useAppState } from "./useAppState";

/******************************************
 *
 * useSearchValidation
 * - Validates search and provides error logging
 *
 ******************************************/

export interface SearchSettingFieldValidation {
  valid: boolean;
  error?: string;
}

export interface SettingsSearchValidation {
  canExecuteSearch: boolean;
  global: SearchSettingFieldValidation;
  fields: {
    settingCorpora: SearchSettingFieldValidation;
    settingSubject: SearchSettingFieldValidation;
    settingCustomObjective: SearchSettingFieldValidation;
    settingInputScope: SearchSettingFieldValidation;
    settingAnalysisModel: SearchSettingFieldValidation;
  };
}

/**
 *
 */
export function useSearchValidation(): SettingsSearchValidation {
  // Hooks
  const { initialized: appInitialized } = useAppState();
  const corporaQuery = useUserCorporaQuery();
  const availableModels = useAvailableModels();
  const settingCorpora = useSearchSettings.use.corpora();
  const settingSubject = useSearchSettings.use.subject();
  const settingCustomObjective = useSearchSettings.use.customObjective();
  const settingInputScope = useSearchSettings.use.inputScope();
  const settingAnalysisModel = useSearchSettings.use.analysisModel();
  const isCustomObjective = useSettingsObjectiveIsCustom();
  // Computed
  const isSearchOnly = isInputScopeSearchOnly(settingInputScope);
  const availableCorpora = corporaQuery.data?.availableCorpora || [];
  const isCorporaLoaded = corporaQuery.isSuccess && !corporaQuery.isFetching;
  const corporaSelected = settingCorpora.length > 0;
  const hasAvailableCorpusSelected = settingCorpora.some((selection) =>
    availableCorpora.some((corpus) => corpus.name === selection.name),
  );
  const subjectTooLong = settingSubject.length > SUBJECT_MAX_LENGTH;
  const customObjectiveTooLong = settingCustomObjective.length > CUSTOM_OBJECTIVE_MAX_LENGTH;
  const inputScopeValid =
    !!settingInputScope && INPUT_SCOPE_OPTIONS.some((option) => option.key === settingInputScope);
  const analysisModelValid =
    isSearchOnly || availableModels.some((model) => model.key === settingAnalysisModel);

  // General validation
  let globalValidation: SearchSettingFieldValidation = { valid: true };
  if (!appInitialized) {
    globalValidation = {
      valid: false,
      error: "Still loading user data. Please wait a moment and try again.",
    };
  }
  if (corporaQuery.isFetching) {
    globalValidation = {
      valid: false,
      error: "Cannot perform search until sources finish loading",
    };
  } else if (corporaQuery.isError) {
    globalValidation = {
      valid: false,
      error: "Failed to load sources. Please check your network connection.",
    };
  }

  // Validate corpora selection: require at least one, and ensure it still exists.
  let settingCorporaValidation: SearchSettingFieldValidation;
  if (!corporaSelected) {
    settingCorporaValidation = { valid: false, error: "At least one source is required." };
  } else if (isCorporaLoaded && !hasAvailableCorpusSelected) {
    settingCorporaValidation = { valid: false, error: "Selected sources are not available." };
  } else {
    settingCorporaValidation = { valid: true };
  }

  // Validate subject: required unless custom objective is enabled; enforce length.
  let settingSubjectValidation: SearchSettingFieldValidation;
  if (isCustomObjective) {
    settingSubjectValidation = { valid: true };
  } else if (settingSubject.length === 0) {
    settingSubjectValidation = { valid: false, error: "Subject is required." };
  } else if (subjectTooLong) {
    settingSubjectValidation = {
      valid: false,
      error: `Subject must be ${SUBJECT_MAX_LENGTH} characters or fewer.`,
    };
  } else {
    settingSubjectValidation = { valid: true };
  }

  // Validate custom objective when enabled: required and length-limited.
  let settingCustomObjectiveValidation: SearchSettingFieldValidation;
  if (!isCustomObjective) {
    settingCustomObjectiveValidation = { valid: true };
  } else if (settingCustomObjective.length === 0) {
    settingCustomObjectiveValidation = { valid: false, error: "Objective is required." };
  } else if (customObjectiveTooLong) {
    settingCustomObjectiveValidation = {
      valid: false,
      error: `Objective must be ${CUSTOM_OBJECTIVE_MAX_LENGTH} characters or fewer.`,
    };
  } else {
    settingCustomObjectiveValidation = { valid: true };
  }

  // Validate input scope: must match a known option.
  const settingInputScopeValidation: SearchSettingFieldValidation = inputScopeValid
    ? { valid: true }
    : { valid: false, error: "Input scope is required." };

  // Validate analysis model: required unless scope is search-only.
  const settingAnalysisModelValidation: SearchSettingFieldValidation = analysisModelValid
    ? { valid: true }
    : { valid: false, error: "Analysis model is required." };

  const fields = {
    settingCorpora: settingCorporaValidation,
    settingSubject: settingSubjectValidation,
    settingCustomObjective: settingCustomObjectiveValidation,
    settingInputScope: settingInputScopeValidation,
    settingAnalysisModel: settingAnalysisModelValidation,
  };

  return {
    canExecuteSearch: Object.values(fields).every((field) => field.valid) && globalValidation.valid,
    global: globalValidation,
    fields,
  };
}
