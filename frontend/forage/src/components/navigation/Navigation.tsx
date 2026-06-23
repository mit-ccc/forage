import type { SxProps } from "@mui/material";
import {
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Stack,
} from "@mui/material";
import { NavLink } from "react-router";
import { ROUTES } from "@/routes";
import SearchIcon from "@mui/icons-material/Search";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { ColorModeToggle } from "@/components/ColorModeToggle";
import { NavButton } from "@/components/navigation/NavButton";
import { UIContextAction, useUI } from "@/contexts/UIContext";
import { UserSettingsDialog } from "./UserSettingsDialog";
import { NavSearchMenu } from "./NavSearchMenu";
import {
  ArrowOutward as ArrowOutwardIcon,
  FilterAltOutlined as FilterAltOutlinedIcon,
  List as ListIcon,
} from "@mui/icons-material";

/******************************************
 *
 * Navigation
 * - Primary site navigation bar components passed to shared nav
 *
 ******************************************/

/**
 *
 */
export const NavMobileLinks = function ({ onNavigate }: { onNavigate?: () => void }) {
  const { dispatch } = useUI();
  return (
    <>
      <List subheader={<ListSubheader disableSticky>Search</ListSubheader>} disablePadding>
        <ListItemButton component={NavLink} to={ROUTES.search.path} onClick={onNavigate}>
          <ListItemIcon>
            <SearchIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="New Search" />
        </ListItemButton>
        <ListItemButton onClick={onNavigate}>
          <ListItemIcon>
            <TrendingUpIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Search Results" />
        </ListItemButton>
        <ListItemButton
          color="primary"
          onClick={() => {
            dispatch({ type: UIContextAction.OPEN_SOURCE_SELECTOR });
            onNavigate?.();
          }}
        >
          <ListItemIcon>
            <FilterAltOutlinedIcon fontSize="small" />{" "}
          </ListItemIcon>
          <ListItemText>Sources</ListItemText>
        </ListItemButton>
        <Divider sx={{ mt: 1, mb: 1 }} />
        <ListItemButton
          onClick={() => {
            dispatch({ type: UIContextAction.OPEN_SEARCH_HISTORY });
            onNavigate?.();
          }}
        >
          <ListItemIcon>
            <ListIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Past Searches" />
        </ListItemButton>
      </List>
      <List subheader={<ListSubheader disableSticky>Info</ListSubheader>} disablePadding>
        <ListItemButton component={NavLink} to={ROUTES.exploreMedia.path} onClick={onNavigate}>
          <ListItemIcon>
            <ArrowOutwardIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary={ROUTES.exploreMedia.name} />
        </ListItemButton>
        <ListItemButton component={NavLink} to={ROUTES.about.path} onClick={onNavigate}>
          <ListItemIcon>
            <ArrowOutwardIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary={ROUTES.about.name} />
        </ListItemButton>
      </List>
    </>
  );
};

/**
 *
 */
export const NavLinks = function () {
  return (
    <Stack
      direction="row"
      spacing={1}
      sx={{
        display: { xs: "none", sm: "flex" },
        justifyContent: "space-between",
        alignItems: "center",
        height: "100%",
      }}
    >
      <NavSearchMenu />
      <NavButton
        sx={{
          height: "100%",
        }}
        component={NavLink}
        to={ROUTES.exploreMedia.path}
        viewTransition
      >
        {ROUTES.exploreMedia.name}
      </NavButton>
      <NavButton
        sx={{
          height: "100%",
        }}
        component={NavLink}
        to={ROUTES.about.path}
        viewTransition
      >
        {ROUTES.about.name}
      </NavButton>
    </Stack>
  );
};

/**
 *
 */
export const NavControls = function ({ sx }: { sx?: SxProps }) {
  return (
    <Stack
      direction="row"
      spacing={{ xs: 0, sm: 0.5 }}
      sx={{ px: { xs: 1, md: 0 }, alignItems: "center", ...(Array.isArray(sx) ? sx : [sx]) }}
    >
      <ColorModeToggle />
      <UserSettingsDialog size="small" edge="end" sx={{ ml: { xs: 0, sm: 0.5 } }} />
    </Stack>
  );
};
