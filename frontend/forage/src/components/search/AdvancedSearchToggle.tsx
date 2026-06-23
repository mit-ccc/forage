import { UIContextAction, useUI } from "@/contexts/UIContext";

import type { ButtonProps } from "@mui/material";
import { Box, Button, Chip, Stack, Tooltip } from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";
import { useSettingsModifiedAdvanced } from "@/hooks/useSettingsModifiedAdvanced";

/******************************************
 *
 * AdvancedSearchToggle
 * - Toggles Advanced Search, and shows current advanced options
 *
 ******************************************/

export const AdvancedSearchToggle = function (props: ButtonProps) {
  const { state, dispatch } = useUI();
  const settingsModifiedAdvanced = useSettingsModifiedAdvanced();

  const handleToggleAdvancedSearch = () => {
    dispatch({
      type: state.isSearchAdvancedOpen
        ? UIContextAction.CLOSE_ADVANCED_SEARCH
        : UIContextAction.OPEN_ADVANCED_SEARCH,
    });
  };

  const ButtonIcon =
    settingsModifiedAdvanced.length && !state.isSearchAdvancedOpen ? (
      <Box sx={{ display: "flex", alignItems: "center", gap: "0.2em" }}>
        <SettingsIcon color="inherit" fontSize="inherit" />
        <Box sx={{ fontSize: "0.8em !important" }}>{settingsModifiedAdvanced.length}</Box>
      </Box>
    ) : (
      <SettingsIcon color="inherit" />
    );

  return (
    <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={1}>
      <Tooltip
        enterDelay={1000}
        title={
          !state.isSearchAdvancedOpen && settingsModifiedAdvanced.length ? (
            <Stack alignItems="flex-start">
              {settingsModifiedAdvanced.map((v) => (
                <Chip
                  variant="outlined"
                  sx={{ border: "none", borderBottom: "0px solid", borderRadius: 0, px: 0 }}
                  size="small"
                  key={v.key}
                  label={v.label}
                  onDelete={v.reset}
                />
              ))}
            </Stack>
          ) : undefined
        }
      >
        <Button
          {...props}
          color="primary"
          variant="text"
          size="small"
          endIcon={ButtonIcon}
          onClick={handleToggleAdvancedSearch}
        >
          {state.isSearchAdvancedOpen ? "Basic Search" : "Advanced Search"}
        </Button>
      </Tooltip>
    </Stack>
  );
};
