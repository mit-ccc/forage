import {
  Add as AddIcon,
  Close as CloseIcon,
  ExpandMore as ExpandMoreIcon,
  ChatBubbleOutline as ChatBubbleIcon,
  Mic as MicIcon,
  Segment as SegmentIcon,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Collapse,
  Divider,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { useState } from "react";
import type { SelectedModulesByCorpus } from "@/hooks/useCorpusSelection";
import { useCorpusSelection } from "@/hooks/useCorpusSelection";
import { CorpusChip } from "../CorpusChip";
import type { Corpus } from "@/api/types";
import { capitalize, formatDateTime } from "@/utils";
import { useSearchSettings } from "@/stores/searchStore";
import { Sync as SyncIcon } from "@mui/icons-material";
import { useUserCorporaQuery } from "@/hooks/useCorpora";

/******************************************
 *
 * CorporaListSelect
 * - List of corpora available for selection.
 * - Allows fine grained selection of individual submodules (episodes, conversations)
 *
 ******************************************/

export const CorporaListSelect = function () {
  const corporaQuery = useUserCorporaQuery();
  const { corpora } = corporaQuery.data || {};
  const settingCorpora = useSearchSettings.use.corpora();
  const { selectedModulesByCorpus, toggleCorpus, toggleModule } = useCorpusSelection(corpora);

  if (corporaQuery.isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          py: 4,
        }}
      >
        <CircularProgress size={24} thickness={6} />
      </Box>
    );
  }

  if (corporaQuery.isError) {
    return (
      <Alert variant="outlined" severity="error">
        Failed to load sources.
      </Alert>
    );
  }

  if ((corpora || []).length === 0) {
    return (
      <Alert variant="outlined" severity="info">
        No sources available.
      </Alert>
    );
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableBody>
          {(corpora || []).map((corpus) => {
            const isSelected = !!settingCorpora.find(
              (setCorpora) => setCorpora.name === corpus.name,
            );
            return (
              <CorpusTableRow
                key={corpus.name}
                corpus={corpus}
                isSelected={isSelected}
                toggleCorpus={toggleCorpus}
                toggleModule={toggleModule}
                selectedModulesByCorpus={selectedModulesByCorpus}
              />
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

/************** Table Row *******************/

interface TableRowProps {
  corpus: Corpus;
  isSelected: boolean;
  toggleCorpus: (corpusName) => void;
  toggleModule: (corpusName: string, moduleId: string) => void;
  selectedModulesByCorpus: SelectedModulesByCorpus;
}

/**
 *
 */
const CorpusTableRow = function (props: TableRowProps) {
  const { corpus, isSelected, selectedModulesByCorpus, toggleCorpus, toggleModule } = props;
  console.log(corpus);
  const [open, setOpen] = useState(false);
  const modules = corpus.modules || [];
  const submoduleType = corpus.corpusType === "podcast" ? "episode" : "conversation";
  const selectedModuleIds = selectedModulesByCorpus[corpus.name];
  const selectedModuleCount = isSelected ? selectedModuleIds?.length || modules.length : 0;
  const isAvailable = corpus.available;
  const isPartiallySelected =
    isSelected && !!selectedModuleIds && selectedModuleIds.length < modules.length;
  const isFullySelected =
    isSelected &&
    (modules.length === 0 || !selectedModuleIds || selectedModuleIds.length === modules.length);
  const dateFormatOptions = {
    useToday: true,
    useYesterday: true,
    localeStringOptions: {
      month: "short",
      year: "numeric",
    },
  } satisfies Parameters<typeof formatDateTime>[1];
  const earliestFormatted = formatDateTime(corpus.earliestConversation, dateFormatOptions);
  const latestFormatted = formatDateTime(corpus.latestConversation, dateFormatOptions);
  return (
    <>
      <TableRow
        sx={{ "& > *": { borderBottom: "unset" } }}
        onClick={() => setOpen(!open)}
        hover={!!modules.length}
      >
        <TableCell sx={{ py: 3, border: "none" }}>
          <Stack>
            <Stack
              direction="row"
              spacing={0.5}
              alignItems="center"
              sx={{ minWidth: 0, flexWrap: "wrap", mb: 1 }}
            >
              <Button
                variant="outlined"
                disabled={!isAvailable}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCorpus(corpus.name);
                }}
                size="small"
                sx={{
                  color: "inherit",
                  fontWeight: 600,
                  pl: 0,
                  py: 0,
                  borderTopLeftRadius: 999,
                  borderBottomLeftRadius: 999,
                  borderRadius: "12px",
                  borderColor: isSelected ? "secondary.main" : "divider",
                }}
                startIcon={
                  <Tooltip
                    title={
                      !isAvailable
                        ? "Data set is processing"
                        : !isSelected
                          ? "Add Corpus"
                          : "Remove Corpus"
                    }
                    enterDelay={666}
                  >
                    <Box
                      sx={(theme) => ({
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 34,
                        height: 34,
                        fontSize: "1.3rem",
                        color: "text.primary",
                        borderRadius: "12px",
                        backgroundColor: !isAvailable
                          ? "transparent"
                          : isFullySelected
                            ? "secondary.main"
                            : "rgba(255,255,255,0.5)",
                        "&:hover:not(.Mui-disabled)": {
                          backgroundColor: !isAvailable
                            ? "transparent"
                            : isFullySelected
                              ? "secondary.dark"
                              : "rgba(255,255,255,0.1)",
                        },
                        opacity: isAvailable ? 1 : 0.5,
                        border: "1px solid",
                        borderColor:
                          isFullySelected || isPartiallySelected ? "secondary.main" : "divider",
                        transition: "transform 180ms ease, background-color 180ms ease",
                        transform: isSelected ? "rotate(180deg)" : "rotate(0deg)",
                        ...(isPartiallySelected
                          ? {
                              backgroundColor: "background.paper",
                            }
                          : {}),
                        ...theme.applyStyles("dark", {
                          backgroundColor: !isAvailable
                            ? "transparent"
                            : isFullySelected
                              ? "secondary.main"
                              : "rgba(255,255,255,0.05)",
                        }),
                      })}
                    >
                      {!isAvailable ? (
                        <SyncIcon fontSize="inherit" />
                      ) : isSelected ? (
                        <CloseIcon fontSize="inherit" />
                      ) : (
                        <AddIcon fontSize="inherit" />
                      )}
                    </Box>
                  </Tooltip>
                }
              >
                {corpus.corpusType === "podcast" ? (
                  <MicIcon sx={{ fontSize: "1.3em", mr: 1 }} />
                ) : (
                  <ChatBubbleIcon sx={{ fontSize: "1.3em", mr: 1 }} />
                )}{" "}
                {corpus.name}
              </Button>
              {!!modules.length && (
                <IconButton
                  size="small"
                  sx={{
                    color: "text.primary",
                    transform: open ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 180ms ease",
                  }}
                >
                  <ExpandMoreIcon fontSize="small" />
                </IconButton>
              )}
            </Stack>
            <Stack direction="row" useFlexGap flexWrap="wrap" pl={5}>
              <Typography variant="caption" sx={{ display: "flex", alignItems: "center" }}>
                {modules.length > 0 ? (
                  <>
                    {isPartiallySelected && <SegmentIcon sx={{ fontSize: "1.2em", mr: 1 }} />}
                    {isAvailable && selectedModuleCount ? (
                      <strong>
                        {selectedModuleCount}/{modules.length} {submoduleType}s
                        {isAvailable ? " selected" : ""}
                      </strong>
                    ) : (
                      <>
                        {isAvailable ? selectedModuleCount + "/" : ""}
                        {modules.length} {submoduleType}s{isAvailable ? " selected" : ""}
                      </>
                    )}
                    , from{" "}
                    {earliestFormatted === latestFormatted
                      ? earliestFormatted
                      : `${earliestFormatted} to ${latestFormatted}`}
                  </>
                ) : (
                  `No ${submoduleType}s available yet`
                )}
              </Typography>{" "}
            </Stack>
          </Stack>
        </TableCell>
        <TableCell sx={{ border: "none" }}>
          <Stack
            direction="row"
            alignItems={"flex-end"}
            justifyContent={"flex-end"}
            textAlign="right"
            spacing={3}
          >
            <Tooltip title={!corpus.available && "Data set is processing"}>
              <Typography
                variant="body2"
                color={
                  corpus.available
                    ? "success.main"
                    : corpus.processing
                      ? "info.main"
                      : "error.light"
                }
                sx={{ textDecoration: !corpus.available ? "underline" : "" }}
              >
                {corpus.available ? "Available" : corpus.processing ? "Syncing" : "Unavailable"}
              </Typography>
            </Tooltip>
          </Stack>
        </TableCell>
      </TableRow>
      {!!modules.length && (
        <TableRow>
          <TableCell
            colSpan={4}
            sx={{
              py: 0,
              backgroundColor: "background.tertiary",
            }}
          >
            <Collapse in={open} timeout="auto" unmountOnExit>
              <Box sx={{ px: 1, py: 2, overflowY: "auto" }}>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  {corpus.description}
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="caption">{capitalize(submoduleType)}s</Typography>
                <Stack direction="row" flexWrap="wrap" gap={1} mt={1}>
                  {modules.map((module) => {
                    const isModuleSelected =
                      isSelected &&
                      (!selectedModuleIds || selectedModuleIds.includes(String(module.id)));
                    return (
                      <CorpusChip
                        key={module.id}
                        label={module.name}
                        disabled={!isAvailable}
                        clickable
                        color="secondary"
                        onClick={() => toggleModule(corpus.name, String(module.id))}
                        sx={{
                          fontWeight: 500,
                          color: "text.primary",
                          backgroundColor: isModuleSelected ? "secondary.main" : "background.paper",
                          borderColor: "neutral.main",
                          opacity: isModuleSelected ? 1 : 0.8,
                        }}
                        variant={isModuleSelected ? "filled" : "outlined"}
                      />
                    );
                  })}
                </Stack>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      )}
    </>
  );
};
