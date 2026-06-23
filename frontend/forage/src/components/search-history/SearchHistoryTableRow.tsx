import type { MouseEvent } from "react";
import {
  Box,
  Typography,
  IconButton,
  TableCell,
  TableRow,
  Chip,
  Stack,
  Tooltip,
  CircularProgress,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import type { PastQuery } from "@/api/types";
import { capitalize, formatDateTime } from "@/utils";
import { CorpusChip } from "@/components/CorpusChip";
import SettingsIcon from "@mui/icons-material/Settings";
import {
  DEFAULT_ANALYSIS_MODEL,
  DEFAULT_INPUT_SCOPE,
  getAnalysisModelOptionLabel,
  getObjectiveOptionLabel,
  INPUT_SCOPE_OPTIONS,
} from "@/constants";
import { getDateRangeString } from "@/utils";
import { isObjectiveCustom } from "@/stores/searchStore";

/******************************************
 *
 * SearchHistoryTableRow
 * - Row for a single search history entry.
 *
 ******************************************/

export interface SearchHistoryTableRowProps {
  pastQuery: PastQuery;
  selectedMenuQuery?: PastQuery | null;
  handleClick: (e: MouseEvent<HTMLElement>, pastQuery: PastQuery, source: "row" | "icon") => void;
}

/**
 *
 */
export const SearchHistoryTableRow = function ({
  pastQuery,
  selectedMenuQuery,
  handleClick,
}: SearchHistoryTableRowProps) {
  const { search: pastSearch, analysis: pastAnalysis } = pastQuery;
  const { corpora, objective, subject, customObjective } = pastSearch.params || {};
  const isCustomObjective = isObjectiveCustom(objective);
  const objectiveLabel = getObjectiveOptionLabel(objective);
  const restrictToHighlights = pastSearch.params?.restrictToHighlights;
  const updatedAt = pastAnalysis?.state?.dataUpdatedAt || pastSearch.state?.dataUpdatedAt;
  const results = pastAnalysis?.result?.rerankedResults || pastSearch.result?.results;
  const resultCount = results ? results?.length : 0;
  const dateRange = pastSearch.params?.dateRange;
  const dateRangeString = dateRange && getDateRangeString(true, dateRange);
  const isError = pastSearch.state?.status === "error" || pastAnalysis?.state?.status === "error";
  const isFetching =
    pastSearch.state?.fetchStatus === "fetching" || pastAnalysis?.state?.fetchStatus === "fetching";
  const erroredAt = pastAnalysis?.state?.errorUpdatedAt || pastSearch.state?.errorUpdatedAt;
  const inputScope = pastSearch.params?.inputScope;
  const model = pastAnalysis?.params?.model;
  const nonDefaultModel = model !== DEFAULT_ANALYSIS_MODEL;
  const nonDefaultScope = inputScope !== DEFAULT_INPUT_SCOPE;

  // Date format
  const formatDateString = (v) =>
    formatDateTime(v, {
      useToday: true,
      useYesterday: true,
      localeStringOptions: {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "numeric",
        minute: "2-digit",
      },
    });
  const dateString = updatedAt
    ? formatDateString(updatedAt)
    : erroredAt
      ? formatDateString(erroredAt)
      : undefined;

  // Parse non-default fields to render in tooltip
  const nonDefaultAdvancedOptions: string[] = [];
  if (model && nonDefaultModel) {
    const modelOptionLabel = getAnalysisModelOptionLabel(model);
    if (modelOptionLabel) nonDefaultAdvancedOptions.push(modelOptionLabel);
  }
  if (inputScope && nonDefaultScope) {
    const inputScopeOption = INPUT_SCOPE_OPTIONS.find((o) => o.key === inputScope);
    if (inputScopeOption) nonDefaultAdvancedOptions.push(inputScopeOption.label);
  }
  if (restrictToHighlights) {
    nonDefaultAdvancedOptions.push("Highlights only");
  }

  return (
    <TableRow
      onClick={(e) => handleClick(e, pastQuery, "row")}
      selected={pastQuery === selectedMenuQuery}
      sx={{ cursor: "pointer" }}
      hover
    >
      <TableCell sx={{ whiteSpace: "nowrap" }}>
        {isFetching ? "Searching..." : dateString}
      </TableCell>
      <TableCell>
        <Box
          sx={(theme) => ({
            display: "flex",
            flexWrap: "wrap",
            gap: theme.spacing(0.5),
          })}
        >
          {dateRangeString && (
            <Typography variant="caption">
              <code>({dateRangeString})</code>
            </Typography>
          )}
          {corpora?.map((v) => (
            <CorpusChip label={v} key={v} size="small" />
          ))}
        </Box>
      </TableCell>
      <TableCell>
        <Stack
          direction="row"
          sx={{ alignItems: "center", justifyContent: "flex-start" }}
          spacing={1}
        >
          {nonDefaultAdvancedOptions && nonDefaultAdvancedOptions.length ? (
            <Tooltip
              tabIndex={0}
              title={
                <Stack direction="column" spacing={1}>
                  {nonDefaultAdvancedOptions.map((v) => (
                    <Box key={v}>{v}</Box>
                  ))}
                </Stack>
              }
            >
              <SettingsIcon sx={{ flex: "0 0 auto" }} fontSize="inherit" color="primary" />
            </Tooltip>
          ) : undefined}
          <Box sx={{ maxWidth: 350 }}>
            {isCustomObjective ? (
              customObjective
            ) : (
              <>
                {capitalize(objectiveLabel?.replace("Search source for ", "Find ") || "")}{" "}
                <strong>{subject}</strong>
              </>
            )}
          </Box>
        </Stack>
      </TableCell>
      <TableCell align="center">
        {isError ? (
          <Chip size="xs" variant="outlined" color="error" label="failed" />
        ) : isFetching ? (
          <CircularProgress size="1em" />
        ) : (
          <strong>{resultCount}</strong>
        )}
      </TableCell>
      <TableCell align="right">
        <IconButton
          size="small"
          color="neutral"
          onClick={(e) => {
            e.stopPropagation();
            handleClick(e, pastQuery, "icon");
          }}
        >
          <MoreVertIcon fontSize="small" />
        </IconButton>
      </TableCell>
    </TableRow>
  );
};
