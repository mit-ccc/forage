import type { SxProps } from "@mui/material";
import {
  Alert,
  Box,
  CircularProgress,
  Link,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { Children, type ReactNode, useEffect, useRef } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { IconQuestionTooltip } from "../IconQuestionTooltip";
import { useAnalysisQuery, useSearchQuery } from "@/hooks/useSearchAndAnalysis";
import { useSearchSettings } from "@/stores/searchStore";
import {
  useActiveQuery,
  useActiveQueryIncludesAnalysis,
  useActiveQueryParamsInputScopeLabel,
  useActiveQueryParamsUserInputString,
} from "@/hooks/useActiveQuery";
import Markdown from "react-markdown";
import { AnalysisCitationLink } from "./AnalysisCitationLink";
import { IconButtonDownload } from "../IconButtonDownload";
import { useAppState } from "@/hooks/useAppState";

/******************************************
 *
 * AnalysisResults
 * - Analysis results panel with citations.
 *
 * TODO:
 * - Scroll to top when results change
 * - Make this reactive (eg. hovered active item, last clicked item)
 *
 ******************************************/

/**
 *
 */
export const AnalysisResults = function ({
  sx,
  handleShowSearchPanel,
}: {
  sx?: SxProps;
  handleShowSearchPanel?: () => void;
}) {
  const activeQueryParams = useSearchSettings.use.activeQueryParams();
  const hasActiveQuery = !!activeQueryParams;
  const searchQuery = useSearchQuery();
  const activeQueryIncludesAnalysis = useActiveQueryIncludesAnalysis();
  const { isFetchingSearchOrAnalysis } = useActiveQuery();
  const searchQueryCompletedEmpty =
    !searchQuery.isFetching && searchQuery.isSuccess && searchQuery.data.results.length === 0;
  const disabled = !hasActiveQuery || !activeQueryIncludesAnalysis || searchQueryCompletedEmpty;

  return (
    <Paper
      role="region"
      aria-label="Analysis results"
      aria-disabled={disabled || undefined}
      aria-busy={activeQueryIncludesAnalysis && isFetchingSearchOrAnalysis}
      sx={[
        {
          pt: 0,
          height: "100%",
          border: "1px solid",
          borderColor: "divider",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          ...(disabled && {
            opacity: 0.8,
            pointerEvents: "none",
          }),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      elevation={0}
    >
      <AnalysisResultsHeading />
      <ErrorBoundary
        fallback={
          <Alert variant="outlined" severity="error" sx={{ mt: 4 }}>
            There was an error loading sources.
          </Alert>
        }
      >
        <AnalysisResultsContent handleShowSearchPanel={handleShowSearchPanel} />
      </ErrorBoundary>
    </Paper>
  );
};

/************** Analysis Result Heading *******************/

/**
 *
 */
const AnalysisResultsHeading = function () {
  const activeQueryParams = useSearchSettings.use.activeQueryParams();
  const hasActiveQuery = !!activeQueryParams;
  const activeQueryInputScopeLabel = useActiveQueryParamsInputScopeLabel();
  const activeQueryUserInputString = useActiveQueryParamsUserInputString();
  const { downloadFilename, isFetchingSearch, isFetchingAnalysis, isFetchingSearchOrAnalysis } =
    useActiveQuery();
  const analysisQuery = useAnalysisQuery();
  const activeQueryIncludesAnalysis = useActiveQueryIncludesAnalysis();
  const showProgress = activeQueryIncludesAnalysis && isFetchingSearchOrAnalysis;
  return (
    <Paper
      sx={{
        flex: "0 0 auto",
        minHeight: 0,
        px: { xs: 2, lg: 3, xl: 4 },
        py: 1,
        alignItems: "center",
        borderBottom: "1px solid",
        borderColor: "divider",
        boxShadow: "var(--Paper-shadow)",
        zIndex: 1,
      }}
      elevation={0}
      square
    >
      <Stack
        sx={{
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
          minHeight: 38,
        }}
        direction="row"
        spacing={{ xs: 0.5, md: 1 }}
      >
        <Typography
          color="primary"
          variant="h5"
          sx={{ display: "flex", alignItems: "center", gap: "4px" }}
        >
          <strong>Analysis</strong>{" "}
          {hasActiveQuery ? (
            <IconQuestionTooltip>
              The LLM was prompted with <em>{activeQueryUserInputString}</em> alongside the{" "}
              <em>{activeQueryInputScopeLabel}</em> source media item results.
            </IconQuestionTooltip>
          ) : undefined}
        </Typography>
        <IconButtonDownload
          color="neutral"
          tooltip="Download Analysis"
          dataType="analysis"
          filename={`analysis_${downloadFilename}.txt`}
          data={analysisQuery.data?.analysis || ""}
          disabled={!activeQueryIncludesAnalysis}
          size="small"
        />
      </Stack>
      <Stack sx={{ width: "100%" }} direction="row" spacing={2}>
        {showProgress && (
          <CircularProgress
            enableTrackSlot
            variant={isFetchingSearch ? "determinate" : "indeterminate"}
            value={isFetchingSearch ? 0 : undefined}
            color="primary"
            size={18}
            thickness={6}
          />
        )}
        {activeQueryIncludesAnalysis && (
          <Typography variant="body2" color="text.tertiary">
            {isFetchingSearch
              ? "Awaiting search results..."
              : isFetchingAnalysis
                ? "Running analysis"
                : undefined}
          </Typography>
        )}
      </Stack>
    </Paper>
  );
};

/************** Analysis Result Content  *******************/

/**
 *
 */
const AnalysisResultsContent = function ({
  handleShowSearchPanel,
}: {
  handleShowSearchPanel?: () => void;
}) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const { initialized } = useAppState();
  const { isFetchingSearch, isFetchingAnalysis } = useActiveQuery();
  const searchQuery = useSearchQuery();
  const analysisQuery = useAnalysisQuery();
  const activeQueryIncludesAnalysis = useActiveQueryIncludesAnalysis();
  const searchResultsCount = searchQuery.data?.results.length ?? 0;
  const state = getAnalysisState({
    initialized,
    analysisQuery,
    isFetchingAnalysis,
    isFetchingSearch,
  });
  const showInsufficientResults =
    !state && searchQuery.isSuccess && searchResultsCount > 0 && activeQueryIncludesAnalysis;
  let content: ReactNode = null;

  if (state === "success") {
    content = (
      <MarkdownRenderer
        markdown={analysisQuery.data?.analysis || ""}
        handleShowSearchPanel={handleShowSearchPanel}
      />
    );
  } else if (state === "error") {
    content = (
      <Alert variant="outlined" severity="error">
        An unknown error occurred loading analysis results.
      </Alert>
    );
  } else if (state === "loading" && activeQueryIncludesAnalysis) {
    content = (
      <>
        {[7, 9, 8, 10, 9, 7].map((v, i) => (
          <Skeleton
            key={i}
            variant="text"
            sx={{ fontSize: 30, width: v * 10 + "%" }}
            animation="wave"
          />
        ))}
      </>
    );
  } else if (!activeQueryIncludesAnalysis) {
    content = <Typography variant="body2">Search does not include analysis.</Typography>;
  } else if (showInsufficientResults) {
    content = (
      <Alert variant="outlined" severity="info">
        Search did not return sufficient results for analysis.
      </Alert>
    );
  }

  useEffect(() => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollTo({ top: 0, behavior: "auto" });
  }, [
    state,
    activeQueryIncludesAnalysis,
    analysisQuery.data?.analysis,
    searchQuery.isSuccess,
    searchQuery.data?.results.length,
  ]);

  return (
    <Box ref={scrollContainerRef} sx={{ py: 2, px: 4, overflowY: "auto" }}>
      <Box
        sx={{
          margin: "auto",
          ul: {
            paddingLeft: "1.5rem",
            marginTop: "1rem",
            marginBottom: "1.4rem",
          },
          ol: {
            paddingLeft: "1.5rem",
            marginTop: 0,
            marginBottom: "1.4rem",
          },
          li: {
            marginBottom: "1.4rem",
          },
        }}
      >
        {content}
      </Box>
    </Box>
  );
};

interface MarkdownRendererProps {
  markdown: string;
  handleShowSearchPanel?: () => void;
}

type AnalysisState = "loading" | "error" | "success" | null;

function getAnalysisState({
  initialized,
  analysisQuery,
  isFetchingAnalysis,
  isFetchingSearch,
}: {
  initialized: boolean;
  analysisQuery: ReturnType<typeof useAnalysisQuery>;
  isFetchingAnalysis: boolean;
  isFetchingSearch: boolean;
}): AnalysisState {
  let state: AnalysisState = null;

  if (analysisQuery.isPending && !isFetchingAnalysis) {
    state = null;
  }
  if (analysisQuery.isError) {
    state = "error";
  }
  if (analysisQuery.isSuccess && !isFetchingAnalysis) {
    state = "success";
  }
  if (!initialized || isFetchingAnalysis || isFetchingSearch) {
    state = "loading";
  }

  return state;
}

/************** Analysis Markdown Parsing *******************/

/**
 *
 */
function parseCitationText(text: string, handleShowSearchPanel?: () => void) {
  const citationTokenRegex = /\[\[CITE:(\d+)\|([^\]]+)\]\]/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = citationTokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const labelWithoutNumber = match[2].replace(/(\(#[0-9]+\))/, "");
    nodes.push(
      <AnalysisCitationLink
        target="mention"
        key={`cite-${match.index}`}
        citationId={parseInt(match[1], 10)}
        label={labelWithoutNumber}
        onNavigate={handleShowSearchPanel}
      />,
    );
    lastIndex = citationTokenRegex.lastIndex;
  }
  // remaining text
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function renderWithCitations(children: ReactNode, handleShowSearchPanel?: () => void) {
  const processed: ReactNode[] = [];
  Children.forEach(children, (child) => {
    if (typeof child === "string") {
      processed.push(...parseCitationText(child, handleShowSearchPanel));
    } else {
      processed.push(child);
    }
  });
  return processed;
}

/************** Analysis Markdown Render *******************/

/**
 *
 */
export const MarkdownRenderer = function ({
  markdown,
  handleShowSearchPanel,
}: MarkdownRendererProps) {
  const safeMarkdown = markdown.replace(
    /<sup>\s*\[([^\]]+)\]\(#cite-(\d+)\)\s*<\/sup>/g,
    "[[CITE:$2|$1]]",
  );
  return (
    <Markdown
      components={{
        h1: (props) => <Typography {...props} variant={"h4"} mt={3} mb={3} />,
        h2: (props) => <Typography {...props} variant={"h5"} mt={3} mb={3} />,
        h3: (props) => <Typography {...props} variant={"h6"} mt={4} mb={3} />,
        h4: (props) => <Typography {...props} variant={"body1"} mt={6} mb={3} />,
        h5: (props) => <Typography {...props} variant={"subtitle1"} mt={6} mb={3} />,
        h6: (props) => <Typography {...props} variant={"subtitle2"} mt={6} mb={3} />,
        p(props) {
          // eslint-disable-next-line
          const { children, ...otherProps } = props;
          return (
            <Typography {...otherProps} variant={"body2"}>
              {renderWithCitations(children, handleShowSearchPanel)}
            </Typography>
          );
        },
        li(props) {
          // eslint-disable-next-line
          const { children, ...otherProps } = props;
          return (
            <Typography variant="body2" component="li" {...otherProps}>
              {renderWithCitations(children, handleShowSearchPanel)}
            </Typography>
          );
        },
        a: (props) => <Link {...props} />,
      }}
    >
      {safeMarkdown}
    </Markdown>
  );
};
