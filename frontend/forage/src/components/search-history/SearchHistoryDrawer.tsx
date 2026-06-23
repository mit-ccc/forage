import type { MouseEvent } from "react";
import { useState } from "react";
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Menu,
  MenuItem,
  Divider,
  Button,
  Stack,
  Alert,
  Fade,
} from "@mui/material";
import KeyboardTabIcon from "@mui/icons-material/KeyboardTab";
import TravelExploreIcon from "@mui/icons-material/TravelExplore";
import InsightsIcon from "@mui/icons-material/Insights";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { UIContextAction, useUI } from "@/contexts/UIContext";
import { clearAllSearchHistory } from "@/api/client";
import type { PastQuery } from "@/api/types";
import { useDisclosure } from "@mantine/hooks";
import { ConfirmationDialog } from "@/components/ConfirmationDialog";
import { useToast } from "@/contexts/ToastContext";
import { ErrorBoundary } from "react-error-boundary";
import { UserChip } from "@/components/UserChip";
import { useNavigate } from "react-router";
import { ROUTES } from "@/routes";
import {
  setActiveQueryParams,
  resetActiveQueryParams,
  useRestoreSettingsFromPastQuery,
} from "@/stores/searchStore";
import { SearchHistoryTableRow } from "@/components/search-history/SearchHistoryTableRow";
import { usePastQueries } from "@/hooks/usePastQueries";

/******************************************
 *
 * SearchHistoryDrawer
 * - Drawer showing past searches.
 *
 ******************************************/

export const SearchHistoryDrawer = function () {
  const { state, dispatch } = useUI();
  const isActive = state.isSearchHistoryOpen;

  const handleClose = () => {
    dispatch({ type: UIContextAction.CLOSE_SEARCH_HISTORY });
  };

  return (
    <Drawer
      anchor="right"
      open={isActive}
      onClose={handleClose}
      slotProps={{
        paper: {
          sx: {
            maxWidth: 1000,
            width: "100%",
            p: { xs: 2, sm: 3 },
          },
        },
      }}
      transitionDuration={{
        enter: 444,
        exit: 333,
      }}
    >
      <Box
        sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 3 }}
      >
        <Box>
          <Typography variant="h2" gutterBottom>
            Past Searches
          </Typography>
          <Typography variant="body2" maxWidth={"sm"} color="text.secondary">
            Past searches are only saved to local browser cache. To save searches permanently
            download results.
          </Typography>
        </Box>
        <IconButton
          autoFocus
          onClick={handleClose}
          sx={{ border: "1px solid", borderColor: "divider" }}
        >
          <KeyboardTabIcon />
        </IconButton>
      </Box>
      <ErrorBoundary
        fallback={
          <Alert variant="outlined" severity="error">
            There was an error loading sources.
          </Alert>
        }
      >
        <SearchHistoryDrawerContent handleClose={handleClose} />
      </ErrorBoundary>
    </Drawer>
  );
};

/************** Past Searches Drawer Content *******************/

/**
 *
 *
 */
const SearchHistoryDrawerContent = function ({ handleClose }: { handleClose: () => void }) {
  const { state } = useUI();
  const [menuAnchorEl, setMenuAnchorEl] = useState<HTMLElement | null>(null);
  const [menuAnchorPosition, setMenuAnchorPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [selectedMenuQuery, setSelectedMenuQuery] = useState<PastQuery | null>(null);
  const [isConfirmClearOpen, confirmClearHandlers] = useDisclosure();
  const menuOpen = Boolean(menuAnchorEl || menuAnchorPosition);
  const navigate = useNavigate();
  const restoreSettingsFromPastQuery = useRestoreSettingsFromPastQuery();
  const toast = useToast();

  const {
    pastQueries,
    hasPastQueries,
    pastSearches,
    removePastQuery,
    refresh: refreshPastQueries,
  } = usePastQueries({ isActive: state.isSearchHistoryOpen });

  /**
   *
   */
  const handleMenuOpen = (e: MouseEvent<HTMLElement>, query: PastQuery, source: "row" | "icon") => {
    if (source === "row") {
      setMenuAnchorEl(null);
      setMenuAnchorPosition({ top: e.clientY, left: e.clientX });
    } else {
      setMenuAnchorEl(e.currentTarget);
      setMenuAnchorPosition(null);
    }
    setSelectedMenuQuery(query);
  };

  /**
   *
   */
  const handleMenuClose = () => {
    setMenuAnchorEl(null);
    setMenuAnchorPosition(null);
    setSelectedMenuQuery(null);
  };

  /**
   *
   */
  const handleClearAllQueries = () => {
    resetActiveQueryParams();
    clearAllSearchHistory();
    refreshPastQueries();
  };

  /**
   *
   */
  const handleRestoreSearchParams = () => {
    handleMenuClose();
    const { search, analysis } = selectedMenuQuery || {};
    const success = restoreSettingsFromPastQuery(search?.params, analysis?.params);
    if (success) {
      handleClose();
      navigate(ROUTES.search.path);
      toast.info("Restored search parameters");
    } else {
      toast.info("Failed to restore search");
    }
  };

  /**
   *
   */
  const handleRemoveQuery = () => {
    handleMenuClose();
    removePastQuery(selectedMenuQuery);
  };

  /**
   *
   */
  const handleViewResults = () => {
    handleMenuClose();
    const { search, analysis } = selectedMenuQuery || {};
    if (!(search && search.params)) return;
    const pastSearchParams = search.params;
    const pastAnalysisParams = analysis?.params;
    setActiveQueryParams({ search: pastSearchParams, analysis: pastAnalysisParams ?? null });
    handleClose();
    navigate(ROUTES.results.path);
    toast.info("Restored results");
  };

  return (
    <>
      {/* Controls */}
      <Box>
        <Stack
          spacing={1}
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
          mb={2}
        >
          <Typography variant="subtitle2">All Searches ({pastSearches?.length || 0})</Typography>
          <UserChip />
          <Box flex="1" />
          <Fade in={hasPastQueries}>
            <Button size="small" color="error" onClick={confirmClearHandlers.open}>
              Clear
            </Button>
          </Fade>
        </Stack>
        <ConfirmationDialog
          title="Clear Past Searches"
          open={isConfirmClearOpen}
          onConfirm={() => {
            handleClearAllQueries();
            confirmClearHandlers.close();
          }}
          onCancel={confirmClearHandlers.close}
        >
          <Typography variant="h3" gutterBottom>
            Are you sure you want to clear all past search data?
          </Typography>
          <Typography variant="body1">This action cannot be undone.</Typography>
        </ConfirmationDialog>
      </Box>
      {/* Table */}
      <TableContainer sx={{ mt: 3 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ whiteSpace: "nowrap", width: 260 }}>Search Date</TableCell>
              <TableCell sx={{ whiteSpace: "nowrap" }}>Sources</TableCell>
              <TableCell sx={{ whiteSpace: "nowrap", width: 350 }}>Query</TableCell>
              <TableCell sx={{ whiteSpace: "nowrap", width: 80 }}>Results</TableCell>
              <TableCell sx={{ whiteSpace: "nowrap", width: 0 }} align="right"></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {hasPastQueries &&
              pastQueries.map((pastQuery, index) => (
                <SearchHistoryTableRow
                  key={index}
                  pastQuery={pastQuery}
                  handleClick={(e, pastQuery, source) => handleMenuOpen(e, pastQuery, source)}
                  selectedMenuQuery={selectedMenuQuery}
                />
              ))}
            {!hasPastQueries && (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                    No past searches found
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {/* Action Menu */}
      <Menu
        anchorEl={menuAnchorEl}
        anchorReference={menuAnchorPosition ? "anchorPosition" : "anchorEl"}
        anchorPosition={menuAnchorPosition ?? undefined}
        open={menuOpen}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleRestoreSearchParams}>
          <TravelExploreIcon fontSize="small" sx={{ mr: 1 }} />
          Use Search Parameters
        </MenuItem>
        <MenuItem onClick={handleViewResults}>
          <InsightsIcon fontSize="small" sx={{ mr: 1 }} />
          View Results
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleRemoveQuery} sx={{ color: "error.main" }}>
          <DeleteOutlineIcon fontSize="small" sx={{ mr: 1 }} />
          Remove
        </MenuItem>
      </Menu>
    </>
  );
};
