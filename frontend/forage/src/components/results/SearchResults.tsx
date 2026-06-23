import type { SxProps } from "@mui/material";
import {
  Box,
  CircularProgress,
  IconButton,
  Alert,
  Skeleton,
  Stack,
  Typography,
  Tooltip,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import { Fragment, useState, type ReactNode } from "react";
import type { Dispatch, SetStateAction } from "react";
import {
  Cached as CachedIcon,
  Mic as MicIcon,
  ChatBubbleOutline as ChatBubbleOutlineIcon,
  Search,
} from "@mui/icons-material";
import { IconButtonDownload } from "../IconButtonDownload";
import { useInvalidateActiveSearchQuery, useSearchQuery } from "@/hooks/useSearchAndAnalysis";
import { List, useDynamicRowHeight } from "react-window";
import { defaultSettings, useSearchSettings } from "@/stores/searchStore";
import type { ActiveMediaItem } from "./ResultsActiveMediaItem";
import { ErrorBoundary } from "react-error-boundary";
import { isNotUndefined } from "@/utils";
import { CorpusChip } from "@/components/CorpusChip";
import { getAnalysisModelOptionLabel, getObjectiveOptionLabel } from "@/constants";
import { useActiveQuery, useActiveQueryDateRange } from "@/hooks/useActiveQuery";
import {
  useActiveQueryIncludesAnalysis,
  useActiveQueryParamsInputScopeLabel,
  useActiveQueryParamsSearchObjective,
} from "@/hooks/useActiveQuery";
import { CSS_VARS } from "@/styles";
import { IconQuestionTooltip } from "../IconQuestionTooltip";
import { Dot } from "../Dot";
import {
  SearchResultListItem,
  type SearchResultListItemProps,
} from "@/components/results/SearchResultListItem";
import { CORPUS_TYPE } from "@/api/types";
import { useAppState } from "@/hooks/useAppState";
import { useUserCorporaQuery } from "@/hooks/useCorpora";

/******************************************
 *
 * SearchResults
 * - List of search results.
 *
 * TODO:
 * - Scroll to top when results change
 *
 ******************************************/

type SearchResultsState = "loading" | "error" | "success" | "empty" | null;

/**
 *
 */
export const SearchResults = function ({
  setActiveMediaItem,
  handleShowAnalysisPanel,
}: {
  setActiveMediaItem: (mediaItem: ActiveMediaItem | null) => void;
  handleShowAnalysisPanel?: () => void;
}) {
  const [resultFilter, setResultFilter] = useState<CORPUS_TYPE | null>(null);
  return (
    <>
      {/* Results Toolbar */}
      <SearchResultsToolbar resultFilter={resultFilter} setResultFilter={setResultFilter} />
      {/* Results List */}
      <ErrorBoundary
        fallback={
          <Alert variant="outlined" severity="error" sx={{ mt: 4 }}>
            There was an error loading results.
          </Alert>
        }
      >
        <Box sx={{ py: 4 }}>
          <SearchResultsContent
            handleShowAnalysisPanel={handleShowAnalysisPanel}
            resultFilter={resultFilter}
            setActiveMediaItem={setActiveMediaItem}
          />
        </Box>
      </ErrorBoundary>
    </>
  );
};

/**
 *
 */
function useSearchResultsHeaderData() {
  const { initialized } = useAppState();
  const {
    hasActiveQuery,
    results,
    hasResults,
    dataUpdatedAt,
    formattedUpdatedAt,
    downloadFilename,
    subjectOrCustomObjective,
    isQueryObjectiveCustom,
    isFetchingSearch,
    isFetchingAnalysis,
    isFetchingSearchOrAnalysis,
  } = useActiveQuery();
  const activeQueryParams = useSearchSettings.use.activeQueryParams();
  const { search: activeQuerySearch, analysis: activeQueryAnalysis } = activeQueryParams || {};
  const searchQuery = useSearchQuery();
  const invalidateSearchQuery = useInvalidateActiveSearchQuery();
  const activeQueryObjective = useActiveQueryParamsSearchObjective();
  const activeQueryObjectiveLabel = getObjectiveOptionLabel(activeQueryObjective);
  const activeQueryIncludesAnalysis = useActiveQueryIncludesAnalysis();
  const activeQueryInputScopeLabel = useActiveQueryParamsInputScopeLabel();
  const activeQueryDateRange = useActiveQueryDateRange();
  const activeQueryModel = getAnalysisModelOptionLabel(activeQueryAnalysis?.model);
  const queryAnalysisModelNotDefault = activeQueryAnalysis?.model !== defaultSettings.analysisModel;
  const queryInputScopeNotDefault =
    activeQueryParams?.search.inputScope !== defaultSettings.inputScope;
  const state = getSearchResultsState({ initialized, searchQuery, isFetchingSearch, hasResults });
  const hasConversations = results.some(
    (result) => result.corpus_type === CORPUS_TYPE.conversation,
  );
  const hasPodcasts = results.some((result) => result.corpus_type === CORPUS_TYPE.podcast);
  return {
    activeQueryIncludesAnalysis,
    activeQueryObjectiveLabel,
    activeQueryParams,
    activeQuerySearch,
    dataUpdatedAt,
    downloadFilename,
    formattedUpdatedAt,
    hasActiveQuery,
    hasConversations,
    hasPodcasts,
    hasResults,
    invalidateSearchQuery,
    isFetchingAnalysis,
    isFetchingSearch,
    isFetchingSearchOrAnalysis,
    isQueryObjectiveCustom,
    queryAnalysisModelNotDefault,
    queryInputScopeNotDefault,
    results,
    searchQuery,
    state,
    subjectOrCustomObjective,
    activeQueryDateRange,
    activeQueryInputScopeLabel,
    activeQueryModel,
  };
}

/**
 *
 */
export const ResultsQuerySummary = function ({ sx }: { sx?: SxProps }) {
  const {
    activeQueryIncludesAnalysis,
    activeQueryDateRange,
    activeQueryInputScopeLabel,
    activeQueryModel,
    activeQueryObjectiveLabel,
    activeQuerySearch,
    dataUpdatedAt,
    formattedUpdatedAt,
    hasActiveQuery,
    isQueryObjectiveCustom,
    queryAnalysisModelNotDefault,
    queryInputScopeNotDefault,
    subjectOrCustomObjective,
  } = useSearchResultsHeaderData();

  if (!hasActiveQuery) {
    return (
      <Stack
        sx={[
          {
            pb: 2,
            px: 2,
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1,
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        <Stack
          sx={{ bgcolor: "background.tertiary", p: 1, mb: 2, borderRadius: 2 }}
          role="presentation"
        >
          <Search color="primary" />
        </Stack>
        <Typography variant="h3" mb="10px">
          No active search
        </Typography>
        <Typography variant="body1">Start a new search to see results</Typography>
      </Stack>
    );
  }

  const searchDetails = [
    activeQueryIncludesAnalysis ? "Search & Analysis" : "Search",
    dataUpdatedAt ? formattedUpdatedAt : undefined,
    queryInputScopeNotDefault ? activeQueryInputScopeLabel : undefined,
    activeQueryIncludesAnalysis && queryAnalysisModelNotDefault ? activeQueryModel : undefined,
    activeQueryDateRange ? activeQueryDateRange : undefined,
  ]
    .filter(isNotUndefined)
    .map((v, i, t) =>
      i === t.length - 1 ? (
        <Fragment key={String(v)}>{v}</Fragment>
      ) : (
        <Fragment key={String(v)}>
          {v} <Dot />{" "}
        </Fragment>
      ),
    );

  return (
    <Box
      component="section"
      role="region"
      aria-label="Search summary"
      sx={[
        {
          zIndex: 1,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap mb={1}>
        {activeQuerySearch?.corpora.map((c) => (
          <CorpusChip
            key={c}
            label={c}
            size="small"
            sx={{
              fontSize: "0.85rem",
              background: "transparent",
              opacity: 0.9,
            }}
          />
        ))}
      </Stack>
      <Typography
        variant={subjectOrCustomObjective.length < 60 ? "h3" : "h4"}
        color="text.primary"
        sx={{ fontWeight: 400 }}
        mb={1}
      >
        {activeQueryObjectiveLabel}
        {isQueryObjectiveCustom ? ":" : ""} <strong>{subjectOrCustomObjective}</strong>
      </Typography>
      <Stack maxWidth="sm">
        <Typography variant="caption" color="text.secondary">
          {searchDetails}
          {activeQuerySearch?.restrictToHighlights ? (
            <Box component="span" sx={{ fontWeight: "800", color: "primary.main" }}>
              {" "}
              <Dot /> Highlights only
            </Box>
          ) : undefined}
        </Typography>
      </Stack>
    </Box>
  );
};

/**
 *
 */
const SearchResultsToolbar = function ({
  resultFilter,
  setResultFilter,
}: {
  resultFilter: CORPUS_TYPE | null;
  setResultFilter: Dispatch<SetStateAction<CORPUS_TYPE | null>>;
}) {
  const {
    activeQueryParams,
    downloadFilename,
    hasActiveQuery,
    hasConversations,
    hasPodcasts,
    hasResults,
    invalidateSearchQuery,
    isFetchingAnalysis,
    isFetchingSearch,
    isFetchingSearchOrAnalysis,
    results,
    searchQuery,
    state,
  } = useSearchResultsHeaderData();

  function handleRerunSearch() {
    invalidateSearchQuery();
  }

  if (!hasActiveQuery) {
    return null;
  }

  return (
    <Stack
      role="region"
      aria-label="Search results controls"
      sx={{
        pt: 6,
        position: "sticky",
        top: {
          xs: `calc(var(${CSS_VARS.primaryNavHeight}) + 36px)`,
          md: `var(${CSS_VARS.primaryNavHeight})`,
        },
        pb: 2,
        backgroundColor: "text.opposite",
        borderBottom: "1px solid",
        borderColor: "divider",
        zIndex: 1,
      }}
    >
      <Stack
        sx={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <Stack
            direction="row"
            component={Typography}
            variant="h5"
            color="primary.main"
            alignItems="center"
            spacing={0.5}
          >
            <strong>Results</strong>
          </Stack>
          {isFetchingSearchOrAnalysis && (
            <CircularProgress
              enableTrackSlot
              variant={isFetchingAnalysis ? "determinate" : "indeterminate"}
              value={isFetchingAnalysis ? 0 : undefined}
              color="primary"
              size={18}
              thickness={6}
            />
          )}
          <Box
            role="status"
            aria-live="polite"
            aria-atomic="true"
            sx={{ display: "flex", alignItems: "center" }}
          >
            <Typography
              variant="body2"
              color="text.tertiary"
              sx={{ display: "flex", alignItems: "center", gap: 1 }}
            >
              {isFetchingSearch
                ? " Finding relevant sources"
                : isFetchingAnalysis
                  ? " Waiting for analysis"
                  : searchQuery.isSuccess
                    ? ` Found ${results.length}`
                    : undefined}
              <IconQuestionTooltip>
                Results are ranked by how closely they match the search query, then sorted by LLM
                analysis.
              </IconQuestionTooltip>
            </Typography>
          </Box>
        </Stack>
        {activeQueryParams && (
          <Stack direction="row" spacing={0.5}>
            <Tooltip title="Rerun Search">
              <IconButton
                color="neutral"
                variant="outlined"
                onClick={handleRerunSearch}
                disabled={!hasActiveQuery}
                size="small"
              >
                <CachedIcon />
              </IconButton>
            </Tooltip>
            <IconButtonDownload
              color="neutral"
              variant="outlined"
              tooltip="Download Search"
              dataType="csv"
              filename={`search_${downloadFilename}.csv`}
              data={results}
              disabled={state !== "success" || !hasResults}
              size="small"
            />
          </Stack>
        )}
      </Stack>
      {hasPodcasts && hasConversations && (
        <ToggleButtonGroup
          color="primary"
          size="small"
          value={resultFilter}
          exclusive
          onChange={(e, v) => setResultFilter(v)}
          aria-label="Filter search results by source type"
          sx={{ fontSize: "1rem" }}
        >
          <ToggleButton color="primary" value={CORPUS_TYPE.conversation} size="small" key="left">
            <ChatBubbleOutlineIcon sx={{ fontSize: "1.2em", mr: 0.5 }} />
            {""}Conversations
          </ToggleButton>
          <ToggleButton color="primary" value={CORPUS_TYPE.podcast} size="small" key="right">
            <MicIcon sx={{ fontSize: "1.2em", mr: 0.5 }} /> Podcasts
          </ToggleButton>
        </ToggleButtonGroup>
      )}
    </Stack>
  );
};

/**
 *
 */
const SearchResultsContent = function ({
  setActiveMediaItem,
  handleShowAnalysisPanel,
  resultFilter,
}: {
  setActiveMediaItem: (mediaItem: ActiveMediaItem | null) => void;
  handleShowAnalysisPanel?: () => void;
  resultFilter: CORPUS_TYPE | null;
}) {
  const { initialized } = useAppState();
  const corporaQuery = useUserCorporaQuery();
  const { corpora } = corporaQuery.data || {};
  const searchQuery = useSearchQuery();
  const { hasActiveQuery, results, hasResults, isFetchingSearch, isFetchingAnalysis } =
    useActiveQuery();
  const state = getSearchResultsState({ initialized, searchQuery, isFetchingSearch, hasResults });
  const rowHeight = useDynamicRowHeight({
    defaultRowHeight: 200,
  });
  const filteredResults = results.filter((result) =>
    !resultFilter ? true : result.corpus_type === resultFilter,
  );

  let content: ReactNode = <></>;

  if (!state || !hasActiveQuery) {
    content = <></>;
  }
  if (state === "loading") {
    content = (
      <>
        {new Array(4).fill("").map((_, i) => (
          <SearchResultSkeleton key={i} />
        ))}
      </>
    );
  }
  if (state === "error") {
    content = (
      <Alert variant="outlined" severity="error">
        An unknown error occurred loading search results.
      </Alert>
    );
  }
  if (state === "empty") {
    content = (
      <Alert variant="outlined" severity="info">
        No results found. Try expanding your corpora or date range.
      </Alert>
    );
  }
  if (state === "success") {
    content = (
      <>
        <Box
          role="list"
          aria-label="Search results"
          aria-busy={isFetchingAnalysis || isFetchingSearch}
          sx={{
            ...(isFetchingAnalysis && {
              pointerEvents: "none",
              opacity: 0.6,
            }),
          }}
        >
          <List<SearchResultListItemProps>
            rowComponent={SearchResultListItem}
            rowCount={filteredResults.length}
            rowHeight={rowHeight}
            rowProps={{
              results: filteredResults,
              corpora: corpora || [],
              setActiveMediaItem,
              handleShowAnalysisPanel,
            }}
          />
        </Box>
      </>
    );
  }

  return content;
};

/**
 *
 */
const SearchResultSkeleton = function () {
  return (
    <Stack direction="row" sx={{ width: "100%", mb: 3 }} spacing={1}>
      <Skeleton variant="rounded" sx={{ flexGrow: 2, height: 120 }} animation="wave" />
      <Box sx={{ flexGrow: 3 }}>
        <Skeleton variant="text" animation="wave" sx={{ fontSize: 20 }} />
        <Skeleton variant="text" animation="wave" sx={{ fontSize: 20, width: "80%" }} />
      </Box>
    </Stack>
  );
};

/**
 *
 */
function getSearchResultsState({
  initialized,
  searchQuery,
  isFetchingSearch,
  hasResults,
}: {
  initialized: boolean;
  searchQuery: ReturnType<typeof useSearchQuery>;
  isFetchingSearch: boolean;
  hasResults: boolean;
}): SearchResultsState {
  let state: SearchResultsState = null;
  if (searchQuery.isPending && !isFetchingSearch) {
    state = null;
  }
  if (searchQuery.isError) {
    state = "error";
  }
  if (searchQuery.isSuccess) {
    state = "success";
  }
  if (!initialized || isFetchingSearch) {
    state = "loading";
  }
  if (searchQuery.isSuccess && !hasResults) {
    state = "empty";
  }
  return state;
}
