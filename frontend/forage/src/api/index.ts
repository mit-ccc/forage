import { ValidationError } from "@/utils/errorHandler";
import { apiFetch, pollTask } from "@/api/utils";
import {
  CORPUS_TYPE,
  type AnalysisQueryData,
  type API,
  type Corpus,
  type Mention,
  type SearchQueryData,
} from "@/api/types";
import { hasEmailValidationError } from "@/utils";
import corporaMetadata from "@/content/corpora-meta";

/* ============================================================
   API Functions
============================================================ */

/**
 * TODO: Search request params validation?
 * Or simple handle error
 */
export const searchAPI = async (
  params: API.PostStartSearch.RequestParams,
): Promise<SearchQueryData> => {
  console.log("API: Start Search API");

  const startTaskResponse = await apiFetch<API.PostStartSearch.ResponseData>(
    "/search",
    { method: "POST", body: JSON.stringify(params) },
    "Search",
  );

  const result = await pollTask<API.GetTaskSearch.ResponseData>(startTaskResponse.task_id);

  if (!isSearchResult(result)) {
    // throw new ApiError({
    //   message: "Invalid search response format",
    //   statusCode: 0,
    //   endpoint: "/search",
    //   details: result,
    // });
    console.error("Invalid search response format", result);
  }

  // TODO: Remove once backend is updated
  result.results = result.results.map(transformPodcastResult);

  return { results: result?.results || [], task_id: startTaskResponse.task_id };
};

/**
 *
 */
export const analyzeAPI = async (
  params: API.PostStartAnalysis.RequestParams,
): Promise<AnalysisQueryData> => {
  console.log("API: Start Analyze API");

  const startTaskResponse = await apiFetch<API.PostStartAnalysis.ResponseData>(
    "/analyze",
    { method: "POST", body: JSON.stringify(params) },
    "Analysis",
  );

  const result = await pollTask<API.GetTaskAnalysis.ResponseData>(startTaskResponse.task_id);

  if (!isAnalysisResult(result)) {
    // throw new ApiError({
    //   message: "Invalid analysis response format",
    //   statusCode: 0,
    //   endpoint: "/analyze",
    //   details: result,
    // });
    console.error("Invalid analysis response format", result);
  }

  // TODO: Remove once backend is updated
  result.rerankedResults = result.rerankedResults.map(transformPodcastResult);

  return result;
};

// Add podcast type and fields
// TODO: Remove once backend is updated
function transformPodcastResult(result: Mention) {
  const resultCopy = { ...result };
  const isPodcast = resultCopy.corpus.match("Podcasts");
  resultCopy.corpus_type = isPodcast ? CORPUS_TYPE.podcast : CORPUS_TYPE.conversation;
  if (isPodcast) {
    resultCopy.speaker_name = "Quote " + resultCopy.res_idx;
  }
  return resultCopy;
}

/**
 *
 */
export const getSearchOptionsAPI = async () => {
  console.log("API: Get Search Options API");
  return apiFetch<API.GetSearchOptions.ResponseData>(
    "/search-options",
    { method: "GET" },
    "Fetch search options",
  );
};

/**
 *
 */
export const getCorporaAPI = async () => {
  console.log("API: Get Corpora API");
  const data = await apiFetch<API.GetCorpora.ResponseData>(
    "/corpora",
    { method: "GET" },
    "Fetch corpora",
  );

  // Add placeholder submodule data
  // TODO: Remove when backend supports submodules
  const corporaWithModules: Record<string, Corpus> = {};
  Object.entries(data.corpora).map(([key, corpus]) => {
    corporaWithModules[key] = {
      ...corpus,
      modules: new Array(corpus.conversationCount).fill(0).map((v, i) => ({
        name: `Conversation ${i}: Sample Conversation`,
        id: i + "",
      })),
    };
  });
  data.corpora = corporaWithModules;

  // Transform podcast data type
  // TODO: Remove when backend returns proper type
  const corporaWithPodcastMetadata: Record<string, Corpus> = {};
  Object.entries(data.corpora).map(([key, corpus]) => {
    corporaWithPodcastMetadata[key] = {
      ...corpus,
      corpusType: corpus.name.match("Podcast") ? "podcast" : "conversation",
    };
  });
  data.corpora = corporaWithPodcastMetadata;

  // Add conversation metadata
  // TODO: Remove when backend returns metadata
  const corporaWithMeta: Record<string, Corpus> = {};
  Object.entries(data.corpora).map(([key, corpus]) => {
    const matchingMeta = corporaMetadata.find((corpusMeta) => corpusMeta.name === corpus.name);
    corporaWithMeta[key] = {
      ...corpus,
    };
    if (matchingMeta && matchingMeta.description) {
      corporaWithMeta[key].description = matchingMeta.description;
      corporaWithMeta[key].link = matchingMeta.link;
    }
  });
  data.corpora = corporaWithMeta;

  return data;
};

/**
 *
 */
export const captureEmailAPI = async ({ email }: API.PostCaptureEmail.RequestBody) => {
  const validationError = hasEmailValidationError(email);

  if (validationError === "missing_required") {
    throw new ValidationError({
      message: "Email is required.",
      fieldName: "email",
      statusCode: 422,
    });
  }

  if (validationError === "invalid") {
    throw new ValidationError({
      message: "Please enter a valid email.",
      fieldName: "email",
      statusCode: 422,
    });
  }

  return apiFetch<API.PostCaptureEmail.ResponseData>(
    "/capture-email",
    { method: "POST", body: JSON.stringify({ email }) },
    "Email capture",
  );
};

/* ============================================================
   Type Guards
============================================================ */

export const isMention = (value: unknown): value is Mention => {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<Mention>;
  return (
    typeof v.audio_start_offset === "number" &&
    typeof v.content === "string" &&
    typeof v.conversation_id === "number" &&
    typeof v.conversation_title === "string" &&
    typeof v.corpus === "string" &&
    typeof v.distance === "number" &&
    typeof v.playback_link === "string" &&
    typeof v.res_idx === "number" &&
    typeof v.speaker_name === "string" &&
    typeof v.start_time === "string"
  );
};

export const isSearchResult = (
  value: unknown,
): value is API.GetTaskSearch.ResponseData["result"] => {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<{ results: unknown }>;
  return Array.isArray(v.results) && v.results.every(isMention);
};

export const isAnalysisResult = (
  value: unknown,
): value is API.GetTaskAnalysis.ResponseData["result"] => {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<{ analysis: unknown; rerankedResults: unknown }>;
  return (
    typeof v.analysis === "string" &&
    Array.isArray(v.rerankedResults) &&
    v.rerankedResults.every(isMention)
  );
};
