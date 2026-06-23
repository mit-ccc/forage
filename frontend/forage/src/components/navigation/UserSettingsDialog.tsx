import { SimpleDialog } from "@/components/SimpleDialog";
import { useToast } from "@/contexts/ToastContext";
import {
  Box,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Typography,
  type IconButtonProps,
} from "@mui/material";
import { useState } from "react";
import { UserChip } from "@/components/UserChip";
import { Settings as SettingsIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { clearAllSearchHistory } from "@/api/client";

/******************************************
 *
 * UserSettingsDialog
 * - Dialog for user settings.
 *
 * TODO:
 * - Store this? Note to user this will persist locally across uses?
 *
 ******************************************/

/**
 *
 */
export const UserSettingsDialog = function (props: IconButtonProps) {
  const toast = useToast();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [historyCleared, setHistoryCleared] = useState<boolean>(false);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const menuId = "settings-menu";
  const menuButtonId = "settings-menu-button";

  // // TODO: Store this? Note to user this will persist locally across uses?
  // const [openAIApiKey, setOpenAIApiKey] = useUserLocalStorage(
  //   user,
  //   LOCAL_STORAGE_PREFIX + "key",
  //   "",
  // );

  const handleClearAllSearchHistory = () => {
    setHistoryCleared(true);
    clearAllSearchHistory();
    toast.success("Search history cleared");
  };

  return (
    <>
      <IconButton
        color="primary"
        id={menuButtonId}
        component="button"
        aria-controls={open ? menuId : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        onClick={handleClick}
        {...props}
      >
        <SettingsIcon fontSize="small" />
      </IconButton>
      <SimpleDialog
        id="user-settings-dialog"
        open={!!anchorEl}
        onClose={handleClose}
        slotOverrides={{
          title: (
            <>
              <Typography variant="h2" mb={0}>
                Settings
              </Typography>
              <Box flex="1" />
              <UserChip />
            </>
          ),
        }}
      >
        <List
          component="nav"
          aria-labelledby="settings-local-data-subheader"
          subheader={
            <ListSubheader id="settings-local-data-subheader" disableGutters>
              Local Data
            </ListSubheader>
          }
        >
          <ListItemButton
            disabled={historyCleared}
            onClick={handleClearAllSearchHistory}
            disableGutters
          >
            <ListItemIcon>
              <DeleteIcon color="error" />
            </ListItemIcon>
            <ListItemText
              primary="Delete all search history"
              secondary="Search history is stored on this device."
            />
          </ListItemButton>
        </List>
      </SimpleDialog>
    </>
  );
};
