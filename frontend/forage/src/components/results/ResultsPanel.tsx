import type { SxProps } from "@mui/material";
import { Box, Grid, Stack, Tab, Tabs, useMediaQuery, useTheme } from "@mui/material";
import { AnalysisResults } from "@/components/results/AnalysisResults";
import { ResultsQuerySummary, SearchResults } from "@/components/results/SearchResults";
import { SkeletonOverlay } from "@/components/SkeletonOverlay";
import { CSS_VARS } from "@/styles";
import type { ActiveMediaItem } from "@/components/results/ResultsActiveMediaItem";
import { useEffect, useId, useRef, useState } from "react";
import { useActiveQuery, useActiveQueryParamsSearch } from "@/hooks/useActiveQuery";
import { useSearchSettings } from "@/stores/searchStore";
import { ResultsHeaderChip } from "./ResultsHeaderChip";
import { useShallowEffect } from "@mantine/hooks";
import { ResultsPanelMobileMedia } from "./ResultsMobileMedia";

/******************************************
 *
 * ResultsPanel
 * - Container for results and analysis panels.
 *
 ******************************************/

type ResultsPanelMobileTab = "search" | "analysis" | "media";

/**
 *
 */
export const ResultsPanel = function ({ sx }: { sx?: SxProps }) {
  const theme = useTheme();
  const isMobileResultsView = useMediaQuery(theme.breakpoints.down("md"));
  const tabsId = useId();
  const activeQueryParamsSearch = useActiveQueryParamsSearch();
  const [mobileTab, setMobileTab] = useState<ResultsPanelMobileTab>("search");
  const [activeMediaItem, setActiveMediaItem] = useState<ActiveMediaItem | null>(null);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const shouldFocusActivePanelRef = useRef(false);
  const hasMountedMobileTabsRef = useRef(false);
  const searchPanelRef = useRef<HTMLDivElement | null>(null);
  const analysisPanelRef = useRef<HTMLDivElement | null>(null);
  const mediaPanelRef = useRef<HTMLDivElement | null>(null);
  const activeQueryParams = useSearchSettings.use.activeQueryParams();
  const hasActiveQuery = !!activeQueryParams;
  const { isFetchingSearch } = useActiveQuery();
  const hasActiveMediaItem = !!(activeMediaItem?.id || activeMediaItem?.url);
  const mobileTabIds = {
    search: `${tabsId}-tab-search`,
    analysis: `${tabsId}-tab-analysis`,
    media: `${tabsId}-tab-media`,
  } as const;
  const mobilePanelIds = {
    search: `${tabsId}-panel-search`,
    analysis: `${tabsId}-panel-analysis`,
    media: `${tabsId}-panel-media`,
  } as const;

  // When search changes, clear media
  useShallowEffect(() => {
    setActiveMediaItem(null);
    setMobileTab("search");
    shouldFocusActivePanelRef.current = false;
  }, [activeQueryParamsSearch]);

  function handleSetActiveMediaItem(mediaItem: ActiveMediaItem | null) {
    setActiveMediaItem(mediaItem);
    if (mediaItem?.id || mediaItem?.url) {
      shouldFocusActivePanelRef.current = true;
      setMobileTab("media");
    }
  }

  function handleShowSearchPanel() {
    if (!isMobileResultsView) {
      return;
    }
    shouldFocusActivePanelRef.current = true;
    setMobileTab("search");
  }

  function handleShowAnalysisPanel() {
    if (!isMobileResultsView) {
      return;
    }
    shouldFocusActivePanelRef.current = true;
    setMobileTab("analysis");
  }

  // Scroll active panel into view on mobile tab change
  useEffect(() => {
    if (!isMobileResultsView) {
      hasMountedMobileTabsRef.current = false;
      return;
    }

    if (!hasMountedMobileTabsRef.current) {
      hasMountedMobileTabsRef.current = true;
      return;
    }

    const activePanel =
      mobileTab === "search"
        ? searchPanelRef.current
        : mobileTab === "analysis"
          ? analysisPanelRef.current
          : mediaPanelRef.current;

    if (!activePanel) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const navHeight = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue(CSS_VARS.primaryNavHeight),
    );
    const tabsHeight = tabsRef.current?.getBoundingClientRect().height ?? 0;
    const panelTop = activePanel.getBoundingClientRect().top + window.scrollY;

    window.scrollTo({
      top: Math.max(0, panelTop - navHeight - tabsHeight),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [isMobileResultsView, mobileTab]);

  // Handle active panel change
  useEffect(() => {
    if (!isMobileResultsView || !shouldFocusActivePanelRef.current) {
      return;
    }
    const activePanel =
      mobileTab === "search"
        ? searchPanelRef.current
        : mobileTab === "analysis"
          ? analysisPanelRef.current
          : mediaPanelRef.current;
    activePanel?.focus();
    shouldFocusActivePanelRef.current = false;
  }, [isMobileResultsView, mobileTab]);

  return (
    <Box
      component="section"
      id="results"
      sx={[
        {
          pt: 12,
          px: { xs: 2, sm: 4 },
          pb: 4,
          borderTop: "1px solid",
          borderColor: "divider",
          minHeight: `calc(100vh - var(${CSS_VARS.primaryNavHeight}))`,
          transition: "max-height 666ms ease",
          maxHeight: "100000px",
          position: "relative",
          backgroundColor: "text.opposite",
          ...(isFetchingSearch && {
            maxHeight: `calc(100vh - var(${CSS_VARS.primaryNavHeight}))`,
            height: "100%",
          }),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {/* Show a flash overlay when results change */}
      <SkeletonOverlay animationKey={JSON.stringify(activeQueryParamsSearch)} />
      {/* Result Chip */}
      <ResultsHeaderChip
        sx={{
          position: "absolute",
          top: 0,
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 300,
        }}
      />
      <Box
        sx={{
          display: { xs: "block", md: "none" },
          pb: 4,
        }}
      >
        <ResultsQuerySummary />
      </Box>
      <Tabs
        ref={tabsRef}
        value={mobileTab}
        onChange={(_, value: ResultsPanelMobileTab) => setMobileTab(value)}
        variant="fullWidth"
        aria-label="Results sections"
        sx={{
          display: { xs: "flex", md: "none" },
          position: "sticky",
          pt: 2,
          top: `calc(var(${CSS_VARS.primaryNavHeight}))`,
          backgroundColor: "text.opposite",
          borderBottom: "1px solid",
          borderColor: "divider",
          zIndex: 10,
        }}
      >
        <Tab
          id={mobileTabIds.search}
          aria-controls={mobilePanelIds.search}
          label="Search"
          value="search"
        />
        <Tab
          id={mobileTabIds.analysis}
          aria-controls={mobilePanelIds.analysis}
          label="Analysis"
          value="analysis"
        />
        <Tab
          id={mobileTabIds.media}
          aria-controls={mobilePanelIds.media}
          label="Media"
          value="media"
          sx={{
            ...(hasActiveMediaItem && {
              color: "primary.main",
            }),
          }}
        />
      </Tabs>
      {/* Results Content */}
      <Grid
        spacing={{ xs: 1, md: 2, xl: 6 }}
        sx={{
          ...(isFetchingSearch && {
            minHeight: 0,
            height: "100%",
            overflow: "hidden",
          }),
        }}
        container
      >
        <Grid
          size={{ xs: 12, md: 6, lg: 7 }}
          ref={searchPanelRef}
          role={isMobileResultsView ? "tabpanel" : undefined}
          id={isMobileResultsView ? mobilePanelIds.search : undefined}
          aria-labelledby={isMobileResultsView ? mobileTabIds.search : undefined}
          hidden={isMobileResultsView ? mobileTab !== "search" : undefined}
          tabIndex={isMobileResultsView ? -1 : undefined}
          sx={{
            display: {
              xs: mobileTab === "search" ? "block" : "none",
              md: "block",
            },
          }}
        >
          <Box
            sx={{
              width: "100%",
              maxWidth: 800,
              margin: "auto",
            }}
          >
            <Box sx={{ display: { xs: "none", md: "block" } }}>
              <ResultsQuerySummary />
            </Box>
            <SearchResults
              setActiveMediaItem={handleSetActiveMediaItem}
              handleShowAnalysisPanel={handleShowAnalysisPanel}
            />
          </Box>
        </Grid>
        <Grid
          size={{ xs: 12, md: 6, lg: 5 }}
          sx={{
            position: { xs: "static", md: "sticky" },
            top: { md: `var(${CSS_VARS.primaryNavHeight})` },
            display: {
              xs: mobileTab === "search" ? "none" : "flex",
              md: "flex",
            },
            flexDirection: "column",
            height: {
              xs: "auto",
              md: `calc(100vh - var(${CSS_VARS.primaryNavHeight}))`,
            },
            py: { xs: 0, md: 6 },
            gap: { xs: 0, md: 4 },
          }}
        >
          <Stack
            sx={{
              width: "100%",
              maxWidth: 600,
              margin: "auto",
              height: { xs: "auto", md: "100%" },
              minHeight: { md: 0 },
            }}
            spacing={{ xs: 0, md: 4 }}
          >
            <Box
              sx={{
                display: {
                  xs: mobileTab === "analysis" ? "block" : "none",
                  md: "flex",
                },
                py: { xs: 4, md: 0 },
                flex: { md: "1 1 auto" },
                minHeight: { md: 0 },
              }}
              ref={analysisPanelRef}
              role={isMobileResultsView ? "tabpanel" : undefined}
              id={isMobileResultsView ? mobilePanelIds.analysis : undefined}
              aria-labelledby={isMobileResultsView ? mobileTabIds.analysis : undefined}
              hidden={isMobileResultsView ? mobileTab !== "analysis" : undefined}
              tabIndex={isMobileResultsView ? -1 : undefined}
            >
              <AnalysisResults
                handleShowSearchPanel={handleShowSearchPanel}
                sx={{
                  flex: "1 1 auto",
                  maxHeight: { xs: "none", md: 650 },
                }}
              />
            </Box>
            {/* Tab panel on mobile */}
            <Box
              sx={{
                py: { xs: 4, md: 0 },
                flex: { md: "0 1 auto" },
              }}
              ref={mediaPanelRef}
              role={isMobileResultsView ? "tabpanel" : undefined}
              id={isMobileResultsView ? mobilePanelIds.media : undefined}
              aria-labelledby={isMobileResultsView ? mobileTabIds.media : undefined}
              hidden={isMobileResultsView ? mobileTab !== "media" : undefined}
              tabIndex={isMobileResultsView ? -1 : undefined}
            >
              <ResultsPanelMobileMedia
                activeMediaItem={activeMediaItem}
                hasActiveQuery={hasActiveQuery}
                handleClose={() => setActiveMediaItem(null)}
                sx={{ display: { xs: "block", md: hasActiveMediaItem ? "block" : "none" } }}
              />
            </Box>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};
