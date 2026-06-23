import Box from "@mui/material/Box";
import { useEffect, useMemo, useRef } from "react";
import { useTheme, type PaletteColor, type SxProps, type Theme } from "@mui/material/styles";
import type { CorticoIframeEmbed } from "@/types/cortico";
import { type TypographyProps } from "@mui/material";
import { useHighlightAudioController } from "@/hooks/useHighlightAudioController";
import { useDocumentVisibility, usePrevious } from "@mantine/hooks";

/**************************************************************
 *
 * Highlight Iframe:
 * - Loads the iframe necessary for audio playback, and interactive scroll
 * Enhancement:
 * - Use the duration to estimate the height (<10s, height is half?)
 *
 ***************************************************************/

// Types
export interface HighlightIframeProps {
  highlightId: string;
  embedOptions?: CorticoIframeEmbed.Options;
  textColor?: TypographyProps["color"];
  bgColor?: PaletteColor;
  highlightColor?: TypographyProps["color"];
  sx?: SxProps<Theme>;
  shouldPlay?: boolean;
}

// Constants
const defaultHighlightEmbedOptions: CorticoIframeEmbed.Options = {
  type: "lvn",
  backgroundColor: "transparent",
  highlightColor: "primary",
  fontSize: "15px",
  italics: true,
  scrolling: true,
  fontFamily: "Open Sans",
  audioControls: true,
  height: "220px",
};

/**
 * Component Function
 */
export const HighlightIframe = function (props: HighlightIframeProps) {
  // Props
  const {
    highlightId,
    embedOptions,
    textColor = "text",
    highlightColor = "primary",
    shouldPlay,
    sx,
  } = props;

  useEffect(() => {
    console.log("HID:", highlightId);
  }, [highlightId]);

  // Context
  const { play, pause, attachIframe, detachIframe, isReady, error, isPlaying } =
    useHighlightAudioController(highlightId);

  // Reactive
  const iframeContainerRef = useRef<HTMLDivElement>(null);
  const documentState = useDocumentVisibility();
  const prevDocState = usePrevious(documentState);
  const theme = useTheme();
  const computedEmbedOptions = useMemo(() => {
    return {
      ...defaultHighlightEmbedOptions,
      textColor: theme.palette[textColor].main,
      highlightColor: theme.palette[highlightColor].main,
      ...(embedOptions || {}),
    };
  }, [theme, textColor, highlightColor, embedOptions]);

  // Detach on unmount
  useEffect(() => {
    if (attachIframe && iframeContainerRef.current && highlightId && highlightId.length) {
      attachIframe(iframeContainerRef, computedEmbedOptions);
    }
    return () => {
      if (detachIframe) detachIframe();
    };
  }, [attachIframe, iframeContainerRef.current, computedEmbedOptions, highlightId, detachIframe]);

  // Reactive;
  const isError = !!error;

  // Only one active iframe allowed per page. Render a non-interactive iframe
  const IframeEl = <></>;

  useEffect(() => {
    if (
      isReady &&
      !isPlaying &&
      shouldPlay &&
      prevDocState === "visible" &&
      documentState === "visible" &&
      play
    )
      play();
  }, [isReady, isPlaying, shouldPlay && prevDocState && documentState, play]);

  // If tab changes, pause
  useEffect(() => {
    if (documentState === "hidden" && pause) {
      pause();
    }
  }, [documentState, pause]);

  useEffect(() => {
    console.log("IS ERROR: ", isError);
  }, [isError]);

  return (
    <Box
      sx={[
        {
          px: 0.5,
          position: "relative",
          overflow: "hidden",
          width: "100%",
          height: "100%",
          color: computedEmbedOptions.textColor,
          textAlign: "center",
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box
        sx={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          py: 1,
        }}
      >
        <Box
          ref={iframeContainerRef}
          sx={{
            width: "100%",
            height: "100%",
            iframe: {
              border: "none",
              overflow: "hidden",
              width: "100%",
              height: "100%",
            },
          }}
        >
          {IframeEl}
        </Box>
        {isError && (
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              border: "1px solid",
              borderColor: theme.palette[textColor].main,
              p: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            Failed to load highlight
          </Box>
        )}
      </Box>
    </Box>
  );
};
