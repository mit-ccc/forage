import type { QueryKey, QueryState } from "@tanstack/react-query";
import type { AnalysisQueryKey, SearchQueryKey } from "@/api/client";
import type {
  GUEST_ANALYSIS_MODEL,
  LOGGED_IN_ANALYSIS_MODEL,
  AnalysisModelOption,
  INPUT_SCOPE,
  InputScopeOption,
  OBJECTIVE,
  ObjectiveOption,
} from "@/constants";

/* ============================================================
   Domain Types
============================================================ */

export enum CORPUS_TYPE {
  "podcast" = "podcast",
  "conversation" = "conversation",
}

export interface Mention {
  audio_start_offset: number; // 1655.82,
  content: string; // "Same thing she said.",
  conversation_id: number; // 8385,
  conversation_title: string; // "7.16 Conversation 3",
  corpus: string; // "realTalk@Boston Summer/Fall 2024",
  corpus_type?: CORPUS_TYPE;
  distance: number; // 1.4730453491210938,
  playback_link: string; // "https://app.cortico.ai/conversation/8385?t=1655.82",
  res_idx: number; // 72,
  speaker_name: string; // "Galiji",
  start_time: string; // "2025-07-16"
  highlights: (string | number)[];
}

export interface ConversationRecord {
  conversationCount: number; // 260,
  conversations: Record<string, Conversation>; // {conversationId: conversation},
  description: "Corpus project for public Cortico conversations";
  name: "Public Cortico Conversations";
}

export interface Conversation {
  conversation_guide_id?: number | null; // null,
  cortico_id: number; // 262,
  id: number; // 2235,
  last_updated: string; // "Mon, 16 Feb 2026 20:06:21 GMT",
  recording_platform: string; // "iphone4",
  start_time: string; // "Thu, 14 Nov 2019 19:30:00 GMT",
  title: string; // "United Way of Dane County Conversation"
}

export interface Corpus {
  available: boolean;
  processing?: boolean;
  conversationCount: number; // 260;
  description: string; // "Corpus project for public Cortico conversations";
  earliestConversation: string; // "2019-11-14";
  latestConversation: string; // "2023-04-06";
  name: string; // "Public Cortico Conversations";
  corpusType: "conversation" | "podcast";
  modules: CorpusModule[];
  link?: string;
}

// TODO: Placeholder for corpus sub-item selection (convo, podcast ep)
export interface CorpusModule {
  name: string;
  id: string;
}

/* ============================================================
   API Namespaces & Request/Response Types
============================================================ */

export namespace API {
  export namespace GetSearchOptions {
    export interface ResponseData {
      analysisModel: {
        options: AnalysisModelOption[];
        default: GUEST_ANALYSIS_MODEL | LOGGED_IN_ANALYSIS_MODEL;
      };
      inputScope: {
        options: InputScopeOption[];
        default: INPUT_SCOPE;
      };
      objective: {
        options: ObjectiveOption[];
        default: OBJECTIVE;
      };
    }
  }

  export namespace GetCorpora {
    export interface ResponseData {
      corpora: Record<string, Corpus>;
    }
  }

  export namespace GetConversations {
    export interface ResponseData {
      conversations: Record<string, ConversationRecord>;
    }
  }

  export namespace PostCaptureEmail {
    export interface RequestBody {
      email: string;
    }

    export interface ResponseData {
      message?: string;
      error?: string;
    }
  }

  export namespace PostStartSearch {
    export interface RequestParams {
      subject?: string;
      objective: OBJECTIVE;
      customObjective?: string;
      corpora: string[];
      inputScope: INPUT_SCOPE;
      user: string;
      dateRange?: [string | null, string | null] | null;
      restrictToHighlights: boolean;
    }

    export interface ResponseData {
      message: "Search started";
      status: Task.STATUS;
      task_id: string;
    }
  }

  export namespace PostStartAnalysis {
    export interface RequestParams {
      userInput: string;
      results: Mention[];
      model: GUEST_ANALYSIS_MODEL | LOGGED_IN_ANALYSIS_MODEL;
      inputScope: INPUT_SCOPE;
      logId: string;
      // corpora: string[];
    }

    export interface ResponseData {
      message: "Analysis started";
      status: Task.STATUS;
      task_id: string;
    }
  }

  export namespace Task {
    export enum STATE {
      "STARTED" = "STARTED",
      "SUCCESS" = "SUCCESS",
    }
    export enum STATUS {
      "processing" = "processing",
      "completed" = "completed",
      "failed" = "failed",
    }
    export interface ResponseData {
      message?: string;
      state?: Task.STATE;
      status: Task.STATUS;
      task_id: string;
      result?: unknown;
      error?: unknown;
    }
  }

  export namespace GetTaskSearch {
    export interface ResponseData extends Task.ResponseData {
      message?: "Search started";
      result: {
        logId?: string;
        results: Mention[];
      };
    }
  }

  export namespace GetTaskAnalysis {
    export interface ResponseData extends Task.ResponseData {
      message?: "Analysis started";
      result: {
        analysis: string; // "The remarks about Boston reveal........"
        rerankedResults: Mention[];
      };
    }
  }
}

/* ============================================================
   Query Data
============================================================ */

export interface CorporaQueryData {
  corpora: Corpus[];
  availableCorpora: Corpus[];
}

//
export type SearchQueryData = API.GetTaskSearch.ResponseData["result"] &
  Pick<API.PostStartSearch.ResponseData, "task_id">;

//
export type AnalysisQueryParams = Omit<API.PostStartAnalysis.RequestParams, "results" | "logId">;

//
export type AnalysisQueryData = API.GetTaskAnalysis.ResponseData["result"];

/* ============================================================
  Cached Query Data
============================================================ */

export interface PastQueryData<
  TKey extends QueryKey,
  TParams extends object,
  TData extends object,
> {
  key?: Partial<TKey>;
  params?: TParams;
  result?: TData;
  state?: QueryState<TData>;
}

export type PastSearchData = PastQueryData<
  SearchQueryKey,
  API.PostStartSearch.RequestParams,
  SearchQueryData
>;

export type PastAnalysisData = PastQueryData<
  AnalysisQueryKey,
  AnalysisQueryParams,
  AnalysisQueryData
> & {
  taskId?: string;
};

export interface PastQuery {
  search: PastSearchData;
  analysis?: PastAnalysisData;
}
