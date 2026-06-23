import { Box, Collapse, Stack, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useUI } from "@/contexts/UIContext";
import { AdvancedSearchFields } from "@/components/search/AdvancedSearchFields";
import { BasicSearchFields } from "@/components/search/BasicSearchFields";
import { useLocation, useNavigate } from "react-router";
import { AdvancedSearchToggle } from "@/components/search/AdvancedSearchToggle";
import { ROUTES } from "@/routes";
import { useAnalysisQuery, useExecuteSearch, useSearchQuery } from "@/hooks/useSearchAndAnalysis";
import { useSearchValidation } from "@/hooks/useSearchValidation";
import { SearchPanelSources } from "@/components/search/SearchPanelSources";

/******************************************
 *
 * SearchPanel
 * - Main search controls panel.
 *
 * TODO:
 * - Fix this logic, handle error / failed search
 *
 ******************************************/

interface SearchPanelProps {
  showTitle?: boolean;
  slotProps?: {
    basicSearchForm?: {
      shrink?: true | undefined;
    };
  };
}

/**
 *
 */
const SearchPanel = function ({ showTitle = true, slotProps }: SearchPanelProps) {
  const { state } = useUI();
  const { canExecuteSearch } = useSearchValidation();
  const executeSearch = useExecuteSearch();
  const navigate = useNavigate();
  const [showValidation, setShowValidation] = useState(false);
  const location = useLocation();
  const searchQuery = useSearchQuery();
  const analysisQuery = useAnalysisQuery();
  const searchExecutionTime = useRef<Date | null>(null);
  const nagivateTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   *
   */
  const handleSubmitSearch = (e) => {
    e.preventDefault();
    if (!canExecuteSearch) {
      setShowValidation(true);
      return;
    }
    setShowValidation(false);

    // Execute search
    executeSearch();
    searchExecutionTime.current = new Date();

    // If on results page, scroll to results
    if (location.pathname === ROUTES.results.path) {
      nagivateTimeout.current = setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 111);
    }
    // Else navigate to reesults
    else {
      nagivateTimeout.current = setTimeout(() => {
        navigate(ROUTES.results.path);
      }, 1000);
    }
  };

  const clearValidation = () => {
    setShowValidation(false);
  };

  // Cancel navigation on search error
  useEffect(() => {
    if (
      searchExecutionTime.current &&
      (searchExecutionTime.current.getTime() < searchQuery.errorUpdatedAt ||
        searchExecutionTime.current.getTime() < analysisQuery.errorUpdatedAt)
    ) {
      if (nagivateTimeout.current) clearTimeout(nagivateTimeout.current);
      setShowValidation(true);
      console.warn(searchQuery.error?.message);
    }
  }, [searchQuery.errorUpdatedAt, analysisQuery.errorUpdatedAt]);

  return (
    <Box sx={{ width: "100%", textAlign: "center", position: "relative" }}>
      <Collapse
        in={showTitle && !state.isSearchAdvancedOpen}
        timeout={{ enter: 666, exit: 666 }}
        defaultChecked
      >
        <Box
          sx={{
            transition:
              showTitle && !state.isSearchAdvancedOpen
                ? "opacity 333ms ease 333ms"
                : "opacity 333ms ease 0ms",
            opacity: showTitle && !state.isSearchAdvancedOpen ? 1 : 0,
            mt: { xs: 0, sm: 2, md: 8 },
            mb: { xs: 6, sm: 10, md: 12 },
          }}
        >
          <Typography variant="h1" color="text.accent" fontWeight="bold">
            Make Sense of the Chatter
          </Typography>
          <Typography variant="h5" color="text.accent">
            Search audio content across conversation channels
          </Typography>
        </Box>
      </Collapse>
      <Box
        component="form"
        onSubmit={handleSubmitSearch}
        autoComplete="off"
        noValidate
        aria-errormessage={state.isSearchAdvancedOpen ? "advanced-search-fields-error" : undefined}
      >
        {/* Above Search */}
        <SearchPanelSources showValidation={showValidation} clearValidation={clearValidation} />
        {/* Search Panel */}
        <Box
          sx={{
            maxHeight: state.isSearchAdvancedOpen ? 900 : 200,
            transition: "max-height 666ms ease",
          }}
        >
          {!state.isSearchAdvancedOpen && (
            <BasicSearchFields
              {...slotProps?.basicSearchForm}
              showValidation={showValidation}
              clearValidation={clearValidation}
            />
          )}
          {state.isSearchAdvancedOpen && (
            <AdvancedSearchFields
              showValidation={showValidation}
              clearValidation={clearValidation}
            />
          )}
        </Box>
        {/* Below Search */}
        <Stack direction="row" mt={1} spacing={1}>
          <Box flex="1" />
          <AdvancedSearchToggle />
        </Stack>
      </Box>
    </Box>
  );
};

export { SearchPanel };
