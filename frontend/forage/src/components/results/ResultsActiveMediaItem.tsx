import type { SxProps } from "@mui/material";
import { Box, Stack, IconButton, Paper, Typography } from "@mui/material";
import { HighlightIframe } from "@/components/HighlightIframe";
import { Close as CloseIcon } from "@mui/icons-material";
import { lazy, useEffect, useId, useRef } from "react";
import { CORPUS_TYPE } from "@/api/types";

/******************************************
 *
 * ResultsActiveMediaItem
 * - Active media item display in results.
 *
 ******************************************/

export interface ActiveMediaItem {
  type?: CORPUS_TYPE;
  play?: boolean;
  id?: string;
  url?: string;
  startTime?: number;
}

type SearchActiveMediaItemProps = ActiveMediaItem & {
  handleClose: () => void;
  sx?: SxProps;
};

const LazyYoutubePlayer = lazy(() => import("@/components/YoutubePlayer"));

/**
 *
 * @param param0
 * @returns
 */
export const ResultsActiveMediaItem = function ({
  type,
  id,
  url,
  play,
  startTime: _startTime,
  handleClose,
  sx,
}: SearchActiveMediaItemProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const headingId = useId();
  const hasItem = id || url;

  useEffect(() => {
    if (!hasItem) {
      return;
    }
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    containerRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "nearest",
    });
  }, [hasItem]);

  return (
    <Paper
      role="region"
      aria-labelledby={headingId}
      aria-live="polite"
      ref={containerRef}
      sx={[
        {
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          border: "1px solid",
          borderColor: "divider",
          boxShadow: "var(--Paper-shadow)",
          zIndex: 1,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      elevation={0}
    >
      <Stack
        direction="row"
        sx={{
          flex: "0 1 auto",
          width: "100%",
          px: { xs: 2, lg: 3, xl: 4 },
          py: 0.5,
          alignItems: "center",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
        spacing={1}
      >
        <Typography id={headingId} color="primary" variant="body1">
          <strong>Media</strong>
        </Typography>
        <Box flex={1} />
        <IconButton
          aria-label="Close selected media"
          onClick={handleClose}
          size="small"
          sx={{
            opacity: hasItem ? 1 : 0,
            visibility: hasItem ? "visible" : "hidden",
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Stack>
      {type === CORPUS_TYPE.conversation && id && id.length && (
        <Box sx={{ flex: 1, width: "100%", height: "100%" }}>
          <HighlightIframe highlightId={id} shouldPlay={play} />
        </Box>
      )}
      {type === CORPUS_TYPE.podcast && url && (
        <Box
          sx={{ flex: 1, width: "100%", height: "100%", position: "relative", overflow: "hidden" }}
        >
          <LazyYoutubePlayer
            src={url}
            style={{
              width: "100%",
            }}
            autoPlay={play}
            // config={{
            //   start: startTime,
            // }}
          />
        </Box>
      )}
    </Paper>
  );
};
