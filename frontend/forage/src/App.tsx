import { lazy, Suspense } from "react";
import { Navigation } from "@/components/Navigation";
import { ErrorFallback } from "@/components/ErrorFallback";
import { ToastProvider } from "@/contexts/ToastContext";
import { Box, CircularProgress, CssBaseline, Divider, Link } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import { Footer } from "@/components/Footer";
import { theme } from "@/theme";
import { NavControls, NavLinks, NavMobileLinks } from "@/components/navigation/Navigation";
import { ScrollBehavior } from "@/components/ScrollBehavior";
import { ROUTES } from "@/routes";
import { SearchHistoryDrawer } from "@/components/search-history/SearchHistoryDrawer";
import ForageLogo from "@/assets/svgs/forage-logo.svg?react";
import { EmailCaptureDialog } from "@/components/EmailCaptureDialog";
import { GridPreview } from "@/components/GridPreview";
import { UIProvider } from "@/contexts/UIContext";
import { SourcesDrawer } from "@/components/sources/SourcesDrawer";
import { HelpDrawer } from "@/components/HelpDrawer";
import { BrowserRouter, NavLink, Route, Routes } from "react-router";
import { ErrorBoundary } from "react-error-boundary";
import { CustomQueryClientProvider } from "@/api/client";
import { useInitializeUser } from "./hooks/useInitializeUser";
import { CSS_VARS } from "@/styles";
import { GlobalStylesComponent } from "@/theme/global";
import { SearchPage } from "@/pages/Search";
import "@fontsource/dm-mono/300.css";
import "@fontsource/dm-mono/500.css";
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";

/**
 * Root Forage application wrapper that provides necessary context providers.
 * Sets up QueryClient for API state management, Toast notifications, and navigation.
 */
const ForageApp = function () {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <BrowserRouter basename="forage">
        <CustomQueryClientProvider>
          <ScrollBehavior />
          <ThemeProvider theme={theme}>
            <ToastProvider>
              <CssBaseline />
              {GlobalStylesComponent}
              <GridPreview />
              <UIProvider>
                <ForageAppContent />
              </UIProvider>
            </ToastProvider>
          </ThemeProvider>
        </CustomQueryClientProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
};

/**
 *
 */
const LazyRoute = function (component: Parameters<typeof lazy>[0]) {
  const Component = lazy(component);

  return (
    <Suspense
      fallback={
        <Box
          sx={{
            width: "100%",
            display: "flex",
            flex: "1",
            py: 2,
          }}
        >
          <CircularProgress sx={{ margin: "auto" }} />
        </Box>
      }
    >
      <Component />
    </Suspense>
  );
};

const LazyAboutPage = LazyRoute(() => import("@/pages/About"));
const LazyExploreMediaPage = LazyRoute(() => import("@/pages/ExploreMedia"));
const LazyContactPage = LazyRoute(() => import("@/pages/Contact"));
const LazyTermsPage = LazyRoute(() => import("@/pages/Terms"));
const LazyNotFoundPage = LazyRoute(() => import("@/pages/NotFound"));

/**
 *
 */
const ForageAppContent = function () {
  // Global hooks
  useInitializeUser();
  return (
    <>
      <Navigation
        appLogo={
          <Link
            component={NavLink}
            to="/"
            aria-label="Forage Search"
            style={{
              display: "inline-block",
              height: "100%",
            }}
          >
            <ForageLogo style={{ width: "auto", height: "100%" }} />
          </Link>
        }
        appLogoTo="/"
        links={<NavLinks />}
        mobileLinks={(closeMenu) => (
          <Box>
            <NavMobileLinks onNavigate={closeMenu} />
            <Divider sx={{ my: 1 }} />
            <NavControls sx={{ px: 1, mt: 2 }} />
          </Box>
        )}
        controls={<NavControls />}
        useLoginDialog
      />
      <SourcesDrawer />
      <SearchHistoryDrawer />
      <HelpDrawer />
      <EmailCaptureDialog />
      <Box
        sx={[
          {
            paddingTop: `var(${[CSS_VARS.primaryNavHeight]})`,
            minHeight: "100vh",
            position: "relative",
          },
        ]}
      >
        <Box
          sx={{
            minHeight: `calc(100vh - var(${[CSS_VARS.primaryNavHeight]}))`,
            display: "flex",
          }}
        >
          <ErrorBoundary FallbackComponent={ErrorFallback}>
            <Routes>
              <Route path={ROUTES.search.path} element={<SearchPage />} />
              <Route path={ROUTES.results.path} element={<SearchPage showResults />} />
              <Route path={ROUTES.about.path} element={LazyAboutPage} />
              <Route path={ROUTES.contact.path} element={LazyContactPage} />
              <Route path={ROUTES.exploreMedia.path} element={LazyExploreMediaPage} />
              <Route path={ROUTES.terms.path} element={LazyTermsPage} />
              <Route path="*" element={LazyNotFoundPage} />
            </Routes>
          </ErrorBoundary>
        </Box>
      </Box>
      <Footer />
    </>
  );
};

export { ForageApp };
