import { Button, Chip, CircularProgress, Stack, Typography } from "@mui/material";
import FilterAltOutlinedIcon from "@mui/icons-material/FilterAltOutlined";
import { UIContextAction, useUI } from "@/contexts/UIContext";
import { useUserCorporaQuery } from "@/hooks/useCorpora";
import { useSettingsFormattedDateRange } from "@/hooks/useSettingsFormattedDateRange";
import { CorporaMultiselect } from "@/components/sources/CorporaMultiselect";

/******************************************
 *
 * SearchPanelSources
 * - Corpora selection section in the search panel.
 *
 * TODO:
 * - Tooltip causes issues with keyboard
 *
 ******************************************/

export const SearchPanelSources = function ({
  showValidation = false,
  clearValidation,
}: {
  showValidation?: boolean;
  clearValidation: () => void;
}) {
  const { dispatch } = useUI();
  const corporaQuery = useUserCorporaQuery();
  const settingDateRange = useSettingsFormattedDateRange({ formatted: true });

  const handleSourceClick = () => {
    dispatch({ type: UIContextAction.OPEN_SOURCE_SELECTOR });
  };

  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      alignItems={{ xs: "flex-start", sm: "center" }}
      sx={{
        mb: 1,
        maxWidth: "100%",
        overflow: "hidden",
      }}
      spacing={0}
    >
      <Button
        variant="text"
        size="small"
        onClick={handleSourceClick}
        sx={{
          display: "flex",
          alignItems: "center",
          flexShrink: 0,
          ".MuiButton-startIcon": {
            mr: "4px",
          },
        }}
      >
        <Stack>
          <Stack direction="row" alignItems="center">
            <FilterAltOutlinedIcon fill="none" sx={{ fontSize: "1.2em", mr: 0.5 }} />
            Sources:
          </Stack>
          {settingDateRange && (
            <Typography variant="caption" color="text.tertiary" whiteSpace="nowrap" ml={0.5}>
              {`(${settingDateRange})`}
            </Typography>
          )}
        </Stack>
      </Button>
      {corporaQuery.isFetching ? (
        <CircularProgress size={"1em"} color="primary" sx={{ ml: 0.5 }} />
      ) : corporaQuery.isError ? (
        <Chip size="small" color="error" label="Failed to load sources" />
      ) : (
        <CorporaMultiselect showValidation={showValidation} onChange={clearValidation} />
      )}
    </Stack>
  );
};
