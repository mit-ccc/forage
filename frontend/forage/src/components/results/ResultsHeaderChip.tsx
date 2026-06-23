import { useActiveQuery } from "@/hooks/useActiveQuery";
import { useAppState } from "@/hooks/useAppState";
import { formatDateTime } from "@/utils";
import { Button, CircularProgress, type SxProps } from "@mui/material";

/**
 *
 */
export const ResultsHeaderChip = function ({ sx }: { sx?: SxProps }) {
  const { initialized } = useAppState();
  const { isFetchingSearchOrAnalysis, dataUpdatedAt } = useActiveQuery();
  const updatedAt = formatDateTime(dataUpdatedAt, {
    useToday: true,
    useYesterday: true,
    localeStringOptions: {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "numeric",
    },
  });
  return (
    <Button
      component={"a"}
      variant="contained"
      color="neutral"
      sx={[
        {
          fontSize: "0.875rem",
          fontWeight: 400,
          px: "1em",
          height: "2em",
          borderRadius: 999,
          color: "text.secondary",
          backgroundColor: "background.tertiary",
          border: 1,
          borderColor: "divider",
          whiteSpace: "nowrap",
          "&:hover": {
            backgroundColor: "neutral.light",
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      href="#results"
      disableElevation
      aria-hidden="true" // Used for visual emphasis
    >
      {dataUpdatedAt ? (
        "Results: " + updatedAt
      ) : !initialized || isFetchingSearchOrAnalysis ? (
        <>
          {!initialized ? "Loading" : "Running search"}{" "}
          <CircularProgress size="0.9em" thickness={5} sx={{ ml: 0.5 }} />
        </>
      ) : (
        "No results"
      )}
    </Button>
  );
};
