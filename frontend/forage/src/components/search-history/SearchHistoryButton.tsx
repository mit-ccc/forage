import { UIContextAction, useUI } from "@/contexts/UIContext";
import { CSS_VARS } from "@/styles";
import { Button } from "@mui/material";
import { List as ListIcon } from "@mui/icons-material";

/******************************************
 *
 * SearchHistoryButton
 * - Button that opens search history.
 *
 ******************************************/

/**
 *
 */
export const SearchHistoryButton = function () {
  const { dispatch } = useUI();
  return (
    <Button
      sx={(theme) => ({
        position: "absolute",
        display: { xs: "none", md: "flex" },
        top: `var(${CSS_VARS.primaryNavHeight})`,
        mt: 2,
        right: theme.spacing(2),
      })}
      size="small"
      variant="outlined"
      startIcon={<ListIcon />}
      onClick={() => dispatch({ type: UIContextAction.OPEN_SEARCH_HISTORY })}
      disableElevation
    >
      Past Searches
    </Button>
  );
};
