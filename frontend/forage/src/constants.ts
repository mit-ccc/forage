/* ============================================================
   Global
============================================================ */

export const SITE_DATA = {
  ccc_website: "https://www.ccc.mit.edu/",
  instagram: "https://www.instagram.com/cccxmit/",
  twitter: "https://x.com/CCCatMIT",
  youtube: "https://www.youtube.com/@cccatmit",
  linkedin: "https://www.linkedin.com/company/cccatmit/",
};
export const ALERT_POSITION = { top: 16, right: 16 };

/* ============================================================
   Storage
============================================================ */

export const LOCAL_STORAGE_PREFIX = "forage_";
export const ZUSTAND_STORE_NAME = "forage_search-store";

export function localStorageKey(keyname: string): string {
  return LOCAL_STORAGE_PREFIX + keyname;
}

/* ============================================================
  Images
============================================================ */

export const responsiveImageWidths: number[] = [600, 1200, 1800] as const;

/* ============================================================
   Search Types / Constants
============================================================ */

export enum LOGGED_IN_ANALYSIS_MODEL {
  "gpt-5.2" = "gpt-5.2",
  "o3" = "o3",
  "o3-mini" = "o3-mini",
}

export enum GUEST_ANALYSIS_MODEL {
  "gpt-5.2" = "gpt-5.2",
}

export enum INPUT_SCOPE {
  "search_only" = "search_only",
  "top_100" = "top_100",
  "top_100_with_context_1" = "top_100_with_context_1",
  "top_50_with_bio" = "top_50_with_bio",
}

export enum OBJECTIVE {
  "generate_themes" = "generate_themes",
  "find_positive_mentions" = "find_positive_mentions",
  "find_narratives" = "find_narratives",
  "find_negative_mentions" = "find_negative_mentions",
  "summarize_opinions" = "summarize_opinions",
  "summarize_experiences" = "summarize_experiences",
  "generate_pitches" = "generate_pitches",
  "best_comments" = "best_comments",
  "other" = "other",
}

export interface SearchSettingOption {
  key: string;
  label: string;
}

export interface AnalysisModelOption extends SearchSettingOption {
  key: LOGGED_IN_ANALYSIS_MODEL | GUEST_ANALYSIS_MODEL;
  label: string;
}

export interface InputScopeOption extends SearchSettingOption {
  key: INPUT_SCOPE;
  label: string;
}

export interface ObjectiveOption extends SearchSettingOption {
  key: OBJECTIVE;
  label: string;
  prompt_template: string;
}

/* ============================================================
   Analysis Models
   TODO: Use single source of truth with backend
============================================================ */

export const DEFAULT_ANALYSIS_MODEL = GUEST_ANALYSIS_MODEL["gpt-5.2"];
export const DEFAULT_ANALYSIS_MODEL_OPTION: AnalysisModelOption = {
  key: DEFAULT_ANALYSIS_MODEL,
  label: "GPT 5.2",
};
export const DEFAULT_LOGGED_IN_ANALYSIS_MODEL = LOGGED_IN_ANALYSIS_MODEL["gpt-5.2"];
export const DEFAULT_GUEST_ANALYSIS_MODEL = GUEST_ANALYSIS_MODEL["gpt-5.2"];

export const LOGGED_IN_MODEL_OPTIONS: AnalysisModelOption[] = [
  DEFAULT_ANALYSIS_MODEL_OPTION,
  { key: LOGGED_IN_ANALYSIS_MODEL["o3"], label: "GPT o3" },
  { key: LOGGED_IN_ANALYSIS_MODEL["o3-mini"], label: "GPT o3-mini" },
];

export const GUEST_MODEL_OPTIONS: AnalysisModelOption[] = [DEFAULT_ANALYSIS_MODEL_OPTION];

export const MODEL_OPTIONS = [...GUEST_MODEL_OPTIONS, ...LOGGED_IN_MODEL_OPTIONS];

export function getAnalysisModelOptionLabel(
  model?: GUEST_ANALYSIS_MODEL | LOGGED_IN_ANALYSIS_MODEL,
): AnalysisModelOption["label"] | undefined {
  return model ? MODEL_OPTIONS.find((option) => option.key === model)?.label : undefined;
}

/* ============================================================
   Input Scopes
   TODO: Use single source of truth with backend
============================================================ */

export const DEFAULT_INPUT_SCOPE = INPUT_SCOPE.top_100;
export const DEFAULT_INPUT_SCOPE_OPTION: InputScopeOption = {
  key: DEFAULT_INPUT_SCOPE,
  label: "Relevant speaker turns [top 100]",
};

export const INPUT_SCOPE_OPTIONS: InputScopeOption[] = [
  { key: INPUT_SCOPE["search_only"], label: "No analysis (search only)" },
  DEFAULT_INPUT_SCOPE_OPTION,
  {
    key: INPUT_SCOPE["top_100_with_context_1"],
    label: "Relevant speaker turns [top 50 with context]",
  },
  {
    key: INPUT_SCOPE["top_50_with_bio"],
    label: "Relevant speaker turns with speaker bios [top 50]",
  },
];

export function getInputScopeOptionLabel(
  scope?: INPUT_SCOPE,
): InputScopeOption["label"] | undefined {
  return scope ? INPUT_SCOPE_OPTIONS.find((option) => option.key === scope)?.label : undefined;
}

/* ============================================================
   Objectives
   TODO: Use single source of truth with backend
============================================================ */

export const OBJECTIVE_OPTIONS: ObjectiveOption[] = [
  {
    key: OBJECTIVE["generate_themes"],
    label: "Search source for themes about",
    prompt_template: "What are themes about %s in these remarks?",
  },
  {
    key: OBJECTIVE["find_positive_mentions"],
    label: "Find positive mentions of",
    prompt_template: "What are positives things people say about %s?",
  },
  {
    key: OBJECTIVE["find_narratives"],
    label: "What are the common narratives related to",
    prompt_template:
      'Consider the following explanation and schema for what we mean by narrative:\n\nIdentify the narratives about the subject "%s" in the remarks, abiding by the schema above.',
  },
  {
    key: OBJECTIVE["find_negative_mentions"],
    label: "Find negative mentions of",
    prompt_template: "What are negative things people say about %s?",
  },
  {
    key: OBJECTIVE["summarize_opinions"],
    label: "Summarize opinions about",
    prompt_template: "Please summarize the opinions people are expressing about %s.",
  },
  {
    key: OBJECTIVE["summarize_experiences"],
    label: "Summarize personal experiences shared about",
    prompt_template: "Please summarize the personal stories people are sharing about %s.",
  },
  {
    key: OBJECTIVE["generate_pitches"],
    label: "Generate story pitches about",
    prompt_template:
      'Please generate some story pitches related to the topic of "%s" based on what people are expressing in these remarks.',
  },
  {
    key: OBJECTIVE["best_comments"],
    label: "Find the most memorable quotes about",
    prompt_template: 'Find the most memorable quotes about the topic of "%s" from these remarks.',
  },
  {
    key: OBJECTIVE["other"],
    label: "Custom objective",
    prompt_template: "%s",
  },
];

export const DEFAULT_OBJECTIVE = OBJECTIVE.generate_themes;
export const DEFAULT_OBJECTIVE_OPTION = OBJECTIVE_OPTIONS[DEFAULT_OBJECTIVE];

export function getObjectiveOptionLabel(
  objective?: OBJECTIVE,
): ObjectiveOption["label"] | undefined {
  return objective
    ? OBJECTIVE_OPTIONS.find((option) => option.key === objective)?.label
    : undefined;
}

/* ============================================================
   Subject
============================================================ */

export const SUBJECT_MAX_LENGTH = 100;
export const CUSTOM_OBJECTIVE_MAX_LENGTH = 160;

/* ============================================================
   Sources | Corpora
============================================================ */

export const DEFAULT_CORPORA_NAME = "Public Cortico Conversations";
