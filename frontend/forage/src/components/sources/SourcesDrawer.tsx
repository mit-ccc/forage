import { Alert, Box, Button, Divider, Drawer, IconButton, Stack, Typography } from "@mui/material";
import KeyboardTabIcon from "@mui/icons-material/KeyboardTab";
import { FilterAltOutlined as FilterAltOutlinedIcon } from "@mui/icons-material";
import { UIContextAction, useUI } from "@/contexts/UIContext";
import { useUserCorporaQuery } from "@/hooks/useCorpora";
import { useSearchSettings } from "@/stores/searchStore";
import { useAuth } from "@/hooks/useAuth";
import { ErrorBoundary } from "react-error-boundary";
import { CorporaListSelect } from "@/components/sources/CorporaListSelect";
import { formatDateTime, sortByDate } from "@/utils";
import { CorporaMultiselect } from "@/components/sources/CorporaMultiselect";

/******************************************
 *
 * SourcesDrawer
 * - Drawer for choosing sources.
 *
 ******************************************/

/**
 *
 */
const SourcesDrawer = function () {
  const { user, setShowLoginDialog } = useAuth();
  const isAuthenticated = !!user;
  const { state, dispatch } = useUI();
  const handleClose = () => {
    dispatch({ type: UIContextAction.CLOSE_SOURCE_SELECTOR });
  };

  return (
    <Drawer
      anchor="left"
      open={state.isSourceSelectorOpen}
      onClose={handleClose}
      slotProps={{
        paper: {
          sx: {
            maxWidth: 800,
            width: "100%",
            height: "100lvh",
            p: { xs: 2, sm: 3 },
          },
        },
      }}
      transitionDuration={{
        enter: 444,
        exit: 333,
      }}
    >
      {/* Header */}
      <Box
        sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", pb: 4 }}
      >
        <Box>
          <Typography display={"flex"} alignItems={"center"} mb={1} variant="h3">
            <FilterAltOutlinedIcon fill="none" fontSize="inherit" sx={{ mr: 1 }} />
            Sources
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Select source to include in your search.
          </Typography>
          {!isAuthenticated && (
            <Alert
              variant="outlined"
              severity="info"
              sx={{
                mt: 2,
                display: "inline-flex",
                alignItems: "center",
                "& .MuiAlert-action": {
                  pt: 0,
                },
              }}
              action={
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setShowLoginDialog(true)}
                  disableElevation
                >
                  Login
                </Button>
              }
            >
              Not seeing your Cortico sources?
            </Alert>
          )}
        </Box>
        <IconButton onClick={handleClose} sx={{ border: "1px solid", borderColor: "divider" }}>
          <KeyboardTabIcon sx={{ transform: "scaleX(-1)" }} />
        </IconButton>
      </Box>
      <ErrorBoundary
        fallbackRender={() => (
          <Alert variant="outlined" severity="error">
            There was an error loading sources.
          </Alert>
        )}
      >
        <SourcesDrawerContent />
      </ErrorBoundary>
    </Drawer>
  );
};

/************** Drawer Content *******************/

/**
 *
 */
const SourcesDrawerContent = function () {
  const { data: corporaData } = useUserCorporaQuery();
  const { corpora } = corporaData || {};
  const settingCorpora = useSearchSettings.use.corpora();
  const selectedCorporaDetails =
    corpora?.filter((corpus) =>
      settingCorpora.find((setCorpora) => setCorpora.name === corpus.name),
    ) || [];
  const numSelectedCorpora = settingCorpora.length;
  const numSelectedConversations = selectedCorporaDetails.reduce((acc, corpus) => {
    return acc + corpus.conversationCount;
  }, 0);
  const earliestSelectedCorpusDate =
    selectedCorporaDetails.length &&
    formatDateTime(
      selectedCorporaDetails.map((v) => v.earliestConversation).sort(sortByDate)?.[0],
      {
        useToday: true,
        useYesterday: true,
        localeStringOptions: {
          month: "short",
          year: "numeric",
        },
      },
    );
  const lastestSelectedCorpusDate =
    selectedCorporaDetails.length &&
    formatDateTime(
      selectedCorporaDetails
        .map((v) => v.latestConversation)
        .sort(sortByDate)
        .reverse()?.[0],
      {
        useToday: true,
        useYesterday: true,
        localeStringOptions: {
          month: "short",
          year: "numeric",
        },
      },
    );
  const selectionRange = `, spanning ${earliestSelectedCorpusDate}${earliestSelectedCorpusDate !== lastestSelectedCorpusDate ? ` to ${lastestSelectedCorpusDate}` : ""}`;
  const selectionMessage = `Selected ${numSelectedConversations} conversations in ${numSelectedCorpora} ${numSelectedCorpora === 1 ? "source" : "sources"}${numSelectedCorpora ? selectionRange : ""}`;
  return (
    <Stack
      sx={{
        flex: "1 1 auto",
        minHeight: 0,
      }}
      spacing={2}
    >
      <Divider />
      <CorporaMultiselect variant="outlined" sx={{ py: 1, pl: 1 }} />
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="body1">{selectionMessage}</Typography>
      </Stack>
      <Typography variant="caption">Advanced Selection</Typography>
      <Box
        sx={{
          flex: "1 1 auto",
          minHeight: 0,
          overflowY: "auto",
          borderTop: 1,
          borderBottom: 1,
          py: 1,
          borderColor: "divider",
        }}
      >
        <CorporaListSelect />
      </Box>
    </Stack>
  );
};

export { SourcesDrawer };
