import { Divider, ListItemIcon, ListItemText, Menu, MenuItem } from "@mui/material";
import {
  KeyboardArrowDown as KeyboardArrowDownIcon,
  Search as SearchIcon,
  List as ListIcon,
  FilterAltOutlined as FilterAltOutlinedIcon,
} from "@mui/icons-material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import type { MouseEvent } from "react";
import { useState } from "react";
import { UIContextAction, useUI } from "@/contexts/UIContext";
import { NavButton } from "@/components/navigation/NavButton";
import { ROUTES } from "@/routes";
import { NavLink, useMatch } from "react-router";

/******************************************
 *
 * NavSearchMenu
 * - Search menu in the navigation bar.
 *
 ******************************************/

/**
 *
 */
export const NavSearchMenu = function () {
  const { dispatch } = useUI();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const isSearchRoute = Boolean(useMatch({ path: ROUTES.search.path, end: true }));
  const isResultsRoute = Boolean(useMatch({ path: ROUTES.results.path, end: true }));
  const isSearchActive = open || isSearchRoute || isResultsRoute;

  const handleClick = (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <>
      <NavButton
        to={""}
        className={isSearchActive ? "active" : ""}
        color="primary"
        variant="text"
        id="search-menu-button"
        aria-controls={open ? "search-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        onClick={handleClick}
        endIcon={<KeyboardArrowDownIcon />}
        sx={{
          height: "100%",
        }}
      >
        Search
      </NavButton>
      <Menu
        elevation={0}
        id="search-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          list: {
            "aria-labelledby": "search-menu-button",
          },
          paper: {
            sx: {
              border: "1px solid",
              borderColor: "divider",
              boxShadow: 1,
            },
          },
        }}
      >
        <MenuItem
          onClick={handleClose}
          to={ROUTES.search.path}
          component={NavLink}
          color="primary"
          prefetch="render"
          selected={isSearchRoute}
        >
          <ListItemIcon>
            <SearchIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText> New Search</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={handleClose}
          to={ROUTES.results.path}
          component={NavLink}
          selected={isResultsRoute}
        >
          <ListItemIcon>
            <TrendingUpIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Search Results</ListItemText>
        </MenuItem>
        <MenuItem
          color="primary"
          onClick={() => {
            handleClose();
            dispatch({ type: UIContextAction.OPEN_SOURCE_SELECTOR });
          }}
        >
          <ListItemIcon>
            <FilterAltOutlinedIcon fontSize="small" />{" "}
          </ListItemIcon>
          <ListItemText>Sources</ListItemText>
        </MenuItem>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem
          color="primary"
          onClick={() => {
            handleClose();
            dispatch({ type: UIContextAction.OPEN_SEARCH_HISTORY });
          }}
        >
          <ListItemIcon>
            <ListIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Past Searches</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};
