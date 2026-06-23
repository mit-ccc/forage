import type { SxProps } from "@mui/material";
import { Box, CircularProgress, Paper, Stack, Typography } from "@mui/material";
import {
  ResultsActiveMediaItem,
  type ActiveMediaItem,
} from "@/components/results/ResultsActiveMediaItem";

/******************************************
 *
 * ResultsPanelMobileMedia
 * - Renders media item as mobile tab panel
 *
 ******************************************/

const MOBILE_MEDIA_PANEL_MIN_HEIGHT = 320;

export const ResultsPanelMobileMedia = function ({
  activeMediaItem,
  hasActiveQuery,
  handleClose,
  sx,
}: {
  activeMediaItem: ActiveMediaItem | null;
  hasActiveQuery: boolean;
  handleClose: () => void;
  sx?: SxProps;
}) {
  const hasActiveMediaItem = !!(activeMediaItem?.id || activeMediaItem?.url);

  return (
    <Box
      sx={[
        { position: "relative", minHeight: MOBILE_MEDIA_PANEL_MIN_HEIGHT },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Paper
        elevation={0}
        sx={{
          minHeight: MOBILE_MEDIA_PANEL_MIN_HEIGHT,
          px: 3,
          py: 6,
          border: "1px solid",
          borderColor: "divider",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        {hasActiveMediaItem ? (
          <CircularProgress size={56} thickness={4} />
        ) : (
          <Stack spacing={1.5} alignItems="center">
            <Typography color="primary" variant="h6">
              <strong>Media</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Select a result to view media.
            </Typography>
          </Stack>
        )}
      </Paper>
      {hasActiveMediaItem ? (
        <Box sx={{ position: "absolute", inset: 0, width: "100%" }}>
          <ResultsActiveMediaItem
            {...activeMediaItem}
            handleClose={handleClose}
            sx={{
              height: "100%",
              width: "100%",
              aspectRatio: 3 / 2,
              ...(!hasActiveQuery && {
                opacity: 0.7,
              }),
            }}
          />
        </Box>
      ) : undefined}
    </Box>
  );
};
