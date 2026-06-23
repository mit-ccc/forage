import { Box, Button, Container, Fade, Slide, Stack } from "@mui/material";
import { SearchPanel } from "@/components/search/SearchPanel";
import { UIContextAction, useUI } from "@/contexts/UIContext";
import { Close as CloseIcon, InfoOutline as InfoIcon } from "@mui/icons-material";
import { CSS_VARS } from "@/styles";
import { SearchHistoryButton } from "@/components/search-history/SearchHistoryButton";
import { ResultsPanel } from "@/components/results/ResultsPanel";
import { useEffect, type MouseEvent } from "react";
import { NavLink } from "react-router";
import { ROUTES } from "@/routes";

/******************************************
 *
 * Search
 * - Main search page and experience.
 *
 ******************************************/

/**
 * Main Forage application component that handles search, analysis, and dataset management.
 * Integrates with the authentication system and provides a unified interface for
 * exploring conversation data through semantic search and AI-powered analysis.
 *
 */
const SearchPage = function ({ showResults = false }: { showResults?: boolean }) {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [showResults]);

  return (
    <Stack
      sx={{
        width: "100%",
        backgroundColor: "background.tertiary",
      }}
    >
      {/* Background Gradient */}
      <Box
        sx={(theme) => ({
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          maxHeight: { xs: "200lvh", lg: "100lvh" },
          background: "linear-gradient(#EEEDF4, #b1a9ce)",
          ...theme.applyStyles("dark", {
            background: "linear-gradient(#1c1b1f, #18171c)",
          }),
        })}
      />
      <HelpButton showResults={showResults} />
      <SearchHistoryButton />
      <Container
        component="section"
        sx={{
          width: "100%",
          maxWidth: { xs: 800 },
          py: 8,
        }}
      >
        <SearchPanel
          showTitle={!showResults}
          slotProps={{ basicSearchForm: { shrink: showResults ? true : undefined } }}
        />
      </Container>
      <Slide in={showResults} direction="up" timeout={{ enter: 1200, exit: 1000 }} unmountOnExit>
        <Box>
          <ResultsPanel />
        </Box>
      </Slide>
    </Stack>
  );
};

/**
 *
 */
const HelpButton = function ({ showResults }: { showResults: boolean }) {
  const { state, dispatch } = useUI();

  // /**
  //  *
  //  */
  // const handleHelpClick = () => {
  //   dispatch({ type: UIContextAction.OPEN_HELP });
  // };

  /**
   *
   */
  const handleHelpDismiss = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch({ type: UIContextAction.DISMISS_HELP });
  };

  return (
    <Fade in={!state.isHelpDismissed && !showResults}>
      <Button
        component={NavLink}
        variant="outlined"
        to={ROUTES.about.path}
        startIcon={<InfoIcon />}
        endIcon={<CloseIcon onClick={handleHelpDismiss} />}
        size="small"
        sx={(theme) => ({
          display: { xs: "none", md: "flex" },
          position: "absolute",
          top: `var(${CSS_VARS.primaryNavHeight})`,
          mt: 2,
          left: theme.spacing(2),
        })}
      >
        New to Forage?
      </Button>
    </Fade>
  );
};

export { SearchPage };
