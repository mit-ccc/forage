import { Box, Divider, IconButton, Link, Tooltip, tooltipClasses, Typography } from "@mui/material";
import type { Corpus } from "@/api/types";
import { CORPUS_TYPE, type Mention } from "@/api/types";
import { ChatBubbleOutline as ChatBubbleOutlineIcon, Mic as MicIcon } from "@mui/icons-material";
import { formatDateTime } from "@/utils";
import type { ActiveMediaItem } from "@/components/results/ResultsActiveMediaItem";
import { type RowComponentProps } from "react-window";
import { useFocusWithin, useHover, useMergedRef } from "@mantine/hooks";
import { Dot } from "../Dot";
import { AnalysisCitationLink } from "./AnalysisCitationLink";

/******************************************
 *
 * SearchResultListItem
 * - Single search result list item in results page.
 *
 ******************************************/

export interface SearchResultListItemProps {
  results: Mention[];
  corpora: Corpus[];
  setActiveMediaItem: (mediaItem: ActiveMediaItem) => void;
  handleShowAnalysisPanel?: () => void;
}

/**
 * Renders a single search result with speaker info and conversation details.
 */
export const SearchResultListItem = function ({
  index,
  results,
  corpora,
  setActiveMediaItem,
  handleShowAnalysisPanel,
  style,
}: RowComponentProps<SearchResultListItemProps>) {
  const { hovered, ref: hoverRef } = useHover();
  const { focused, ref: focusRef } = useFocusWithin();
  const mergedRef = useMergedRef(hoverRef, focusRef);
  const active = hovered || focused;
  const result = results[index];
  const speakerName = result.speaker_name || "Unknown Speaker";
  const link = result.playback_link;
  const corpusName = result.corpus;
  const conversationTitle = result.conversation_title || "Unknown Title";
  const startTime = result.start_time || "";
  const isPodcast = result.corpus_type === CORPUS_TYPE.podcast;
  const corpusData = corpora.find((otherCorpus) => otherCorpus.name === corpusName);
  const hasYtLink = isPodcast && result.playback_link && result.playback_link.match("youtube");
  const hasHighlight =
    result.corpus_type === CORPUS_TYPE.conversation &&
    result.highlights &&
    result.highlights.length;
  const hasMedia = hasHighlight || hasYtLink;
  const sourceLinkTooltipTitle = isPodcast
    ? "View episode on YouTube"
    : "View conversation on Cortico";
  const mediaTooltipTitle = isPodcast ? "Play YouTube clip" : "Play highlight";
  const moduleLabel = isPodcast ? "Episode" : "Conversation";
  const ModuleIcon = isPodcast ? MicIcon : ChatBubbleOutlineIcon;

  // Play highlight or video
  const handlePlaybackClick = (e) => {
    e.target.blur();
    e.currentTarget.blur();

    if (hasYtLink) {
      console.log("youtube click: ", {
        type: result.corpus_type,
        url: result.playback_link,
        play: true,
      });
      setActiveMediaItem({
        type: result.corpus_type,
        url: result.playback_link,
        play: true,
      });
    }
    if (hasHighlight) {
      console.log("highlight click: ", {
        type: result.corpus_type,
        id: result.highlights[0] + "",
        startTime: result.audio_start_offset,
        play: true,
      });
      setActiveMediaItem({
        type: result.corpus_type,
        id: result.highlights[0] + "",
        startTime: result.audio_start_offset,
        play: true,
      });
    }
  };

  return (
    <Box role="listitem" sx={{ width: "100%", overflow: "hidden", ...style }} key={index}>
      <Box
        ref={mergedRef}
        data-result-index={index}
        data-mention-id={result.res_idx}
        sx={(theme) => ({
          display: "grid",
          gridTemplateColumns: "auto 50px",
          gap: {
            xs: theme.spacing(1),
            md: theme.spacing(2),
            lg: theme.spacing(3),
            xl: theme.spacing(4),
          },
          alignItems: "flex-start",
          justifyContent: "space-between",
          py: { xs: 3, lg: 4, xl: 5 },
          px: { xs: 1, lg: 2, xl: 3 },
          maxWidth: { xs: 700, lg: 750, xl: 850 },
          margin: "auto",
          borderRadius: 2,
          transition: "background-color 333ms ease",
          ...(active && {
            backgroundColor: "background.default",
          }),
          "&.--cited": {
            backgroundColor: "secondary.light",
          },
        })}
      >
        <Box sx={{ width: "100%" }}>
          <Typography component="p" variant="h6" sx={{ mb: 1.5, fontWeight: 500 }}>
            &ldquo;{result.content}&rdquo;
          </Typography>
          <Typography variant="body2" mb={1}>
            <AnalysisCitationLink
              target="citation"
              label={speakerName}
              citationId={result.res_idx}
              onNavigate={handleShowAnalysisPanel}
              sx={{
                fontSize: "0.9rem",
                px: 0.5,
              }}
            />
          </Typography>
          <Typography variant="body2">
            <Box component="span" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <ModuleIcon sx={{ fontSize: "1.2em" }} /> {moduleLabel}
              {startTime && (
                <>
                  {" "}
                  <Dot />{" "}
                  {formatDateTime(startTime, {
                    localeStringOptions: {
                      year: "numeric",
                      month: "long",
                      day: "2-digit",
                    },
                  })}
                </>
              )}
            </Box>
            {link && (
              <>
                <Tooltip title={sourceLinkTooltipTitle} enterDelay={777}>
                  <span>
                    <Link href={link} target="_blank" rel="noopener noreferrer" underline="always">
                      {conversationTitle}
                    </Link>
                  </span>
                </Tooltip>{" "}
                |{" "}
                {corpusData?.description ? (
                  <Tooltip
                    sx={{
                      [`& .${tooltipClasses.tooltip}`]: {
                        maxWidth: 500,
                      },
                    }}
                    title={
                      <>
                        <Typography variant="body1">{corpusName}</Typography>
                        <Divider sx={{ my: 1 }} />
                        <Typography variant="body2">
                          {corpusData.description}
                          <br />
                          {corpusData.link ? <Link>{corpusData.link}</Link> : undefined}
                        </Typography>
                      </>
                    }
                    enterDelay={777}
                  >
                    <span>{corpusName}</span>
                  </Tooltip>
                ) : (
                  corpusName
                )}
              </>
            )}{" "}
          </Typography>
        </Box>
        {/* Media */}
        {hasMedia ? (
          <Tooltip title={mediaTooltipTitle} enterDelay={333}>
            <IconButton
              variant="outlined"
              disabled={!hasMedia}
              onClick={handlePlaybackClick}
              aria-label={mediaTooltipTitle}
              sx={{
                marginLeft: "auto",
                aspectRatio: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "primary.light",
              }}
              size="small"
            >
              {isPodcast ? (
                <MicIcon color="inherit" fontSize="small" />
              ) : (
                <ChatBubbleOutlineIcon color="inherit" fontSize="small" sx={{ p: "0.1em" }} />
              )}
            </IconButton>
          </Tooltip>
        ) : (
          <div>
            <wbr />
          </div>
        )}
      </Box>
    </Box>
  );
};
