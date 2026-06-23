import {
  getAnalysisModelOptionLabel,
  getInputScopeOptionLabel,
  getObjectiveOptionLabel,
} from "@/constants";
import {
  defaultSettings,
  setAnalysisModel,
  setInputScope,
  setObjective,
  setRestrictToHighlights,
  useSearchSettings,
} from "@/stores/searchStore";
import { useMemo } from "react";

/******************************************
 *
 * useSettingsModifiedAdvanced
 * - Returns 'advanced search' options that have been modified from default values
 *
 ******************************************/

export function useSettingsModifiedAdvanced(): {
  key: string;
  label: string;
  reset: () => void;
}[] {
  const settingObjective = useSearchSettings.use.objective();
  const settingInputScope = useSearchSettings.use.inputScope();
  const settingAnalysisModel = useSearchSettings.use.analysisModel();
  const settingRestrictToHighlights = useSearchSettings.use.restrictToHighlights();

  return useMemo(() => {
    const modifiedValues: {
      key: string;
      label: string;
      reset: () => void;
    }[] = [];

    if (settingObjective !== defaultSettings.objective) {
      modifiedValues.push({
        key: "objective",
        label: getObjectiveOptionLabel(settingObjective) || "",
        reset: () => setObjective(defaultSettings.objective),
      });
    }
    if (settingInputScope !== defaultSettings.inputScope) {
      modifiedValues.push({
        key: "input_scope",
        label: getInputScopeOptionLabel(settingInputScope) || "",
        reset: () => setInputScope(defaultSettings.inputScope),
      });
    }
    if (settingAnalysisModel !== defaultSettings.analysisModel) {
      modifiedValues.push({
        key: "analysis_model",
        label: getAnalysisModelOptionLabel(settingAnalysisModel) || "",
        reset: () => setAnalysisModel(defaultSettings.analysisModel),
      });
    }
    if (settingRestrictToHighlights !== defaultSettings.restrictToHighlights) {
      modifiedValues.push({
        key: "restrict_to_highlights",
        label: "Highlights only",
        reset: () => setRestrictToHighlights(defaultSettings.restrictToHighlights),
      });
    }
    return modifiedValues;
  }, [settingObjective, settingInputScope, settingAnalysisModel, settingRestrictToHighlights]);
}
