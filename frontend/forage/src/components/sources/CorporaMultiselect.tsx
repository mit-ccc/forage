import type { MenuItemProps, SelectProps, SxProps } from "@mui/material";
import {
  alpha,
  Box,
  Chip,
  IconButton,
  Link,
  ListSubheader,
  MenuItem,
  Select,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import { CorpusChip } from "@/components/CorpusChip";
import { useActiveQuery } from "@/hooks/useActiveQuery";
import { useSearchSettings } from "@/stores/searchStore";
import { useUserCorporaQuery } from "@/hooks/useCorpora";
import type { SvgIconComponent } from "@mui/icons-material";
import {
  Sync as SyncIcon,
  CheckCircle as CheckCircleIcon,
  NotInterested as NotInterestedIcon,
  Refresh,
} from "@mui/icons-material";
import { useAuth } from "@/hooks/useAuth";
import { useCorpusSelection } from "@/hooks/useCorpusSelection";
import { useState } from "react";
import { CORPUS_TYPE, type Corpus } from "@/api/types";

/******************************************
 *
 * Corpora Multiselect
 * - Shows selected corpora, and allows selection
 *
 ******************************************/

/**
 *
 */
export const CorporaMultiselect = function ({
  showValidation = false,
  onChange,
  variant,
  sx,
}: {
  showValidation?: boolean;
  onChange?: (value?: string | string[]) => void;
  variant?: SelectProps["variant"];
  sx?: SxProps;
}) {
  const { user, setShowLoginDialog } = useAuth();
  const isAuthenticated = !!user;
  const corporaQuery = useUserCorporaQuery();
  const { corpora, availableCorpora } = corporaQuery.data || {};
  const activeQuery = useActiveQuery();
  const settingCorpora = useSearchSettings.use.corpora();
  const { updateSelectedCorpora } = useCorpusSelection(availableCorpora);
  const [showBadge, setShowBadge] = useState(false);
  const isSearchActive = activeQuery.isFetchingSearchOrAnalysis;
  const isError =
    showValidation &&
    settingCorpora.length === 0 &&
    !corporaQuery.isFetching &&
    !corporaQuery.isError;
  const isDisabled = isSearchActive || corporaQuery.isFetching || corporaQuery.isError;

  const dismissBadge = () => {
    if (showBadge) {
      setShowBadge(false);
    }
  };

  const handleSelectChange = (value: string | string[]) => {
    dismissBadge();
    updateSelectedCorpora(Array.isArray(value) ? value : [value]);
    if (onChange) onChange(value);
  };

  const corpusTypeOrder: Corpus["corpusType"][] = [CORPUS_TYPE.conversation, CORPUS_TYPE.podcast];
  const corpusTypeSubheaders: Record<Corpus["corpusType"], string> = {
    [CORPUS_TYPE.conversation]: "Conversations",
    [CORPUS_TYPE.podcast]: "Podcasts",
  };
  const menuItemGroupings: {
    subheader: string;
    items: Corpus[];
  }[] = corpusTypeOrder
    .map((corpusType) => ({
      subheader: corpusTypeSubheaders[corpusType],
      items: (corpora || []).filter((corpus) => corpus.corpusType === corpusType),
    }))
    .filter((group) => group.items.length > 0);
  const groupedMenuItems = menuItemGroupings.flatMap((group) => [
    <ListSubheader key={group.subheader}>{group.subheader}</ListSubheader>,
    ...group.items.map((corpus) => (
      <CorpusMenuItem
        key={corpus.name}
        value={corpus.name}
        label={corpus.name + (corpus.processing ? " (syncing)" : "")}
        disabled={!corpus.available}
        state={corpus.available ? "available" : corpus.processing ? "processing" : "unavailable"}
        selected={!!settingCorpora.find((setCorpora) => setCorpora.name === corpus.name)}
      />
    )),
  ]);

  return (
    <Select
      id="panel-sources-select"
      variant={variant ?? "filled"}
      aria-label="Select sources"
      disabled={isDisabled}
      value={settingCorpora.map((corpus) => corpus.name)}
      onChange={(e) => handleSelectChange(e.target.value)}
      onOpen={dismissBadge}
      onFocus={dismissBadge}
      sx={[
        (theme) => ({
          ml: 0.5,
          "&.MuiSelect-root": {
            transition: "background-color 150ms ease",
            borderRadius: 2,
            backgroundColor: "transparent",
            "&:hover:not(.Mui-disabled), &.Mui-focused": {
              backgroundColor: alpha(theme.palette.primary.light, 0.2),
            },
          },
          "& .MuiSelect-select": {
            pl: 0.5,
            pt: 0.5,
            pb: 0.5,
          },
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      MenuProps={{
        anchorOrigin: {
          vertical: "bottom",
          horizontal: "left",
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "left",
        },
        PaperProps: {
          style: {
            minWidth: 0,
            width: 500,
            maxHeight: 400,
          },
        },
      }}
      renderValue={(selected) => {
        if (selected.length === 0) {
          return <Chip label="No sources selected" color={isError ? "error" : undefined} />;
        }
        return (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
            {(Array.isArray(selected) ? selected : [selected]).map((value) => (
              <CorpusChip
                key={value}
                label={value}
                corpus={settingCorpora?.find((c) => c.name === value)}
              />
            ))}
          </Box>
        );
      }}
      multiple
      displayEmpty
      disableUnderline
      aria-invalid={isError}
    >
      {groupedMenuItems}
      <Box
        sx={{
          p: 2,
          pb: 1,
          pr: 3,
          mt: 2,
          borderTop: "1px solid",
          borderTopColor: "divider",
          color: "primary.main",
        }}
      >
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
          <Typography variant="body2" color="info">
            {!isAuthenticated ? (
              <>
                Not seeing all your sources?{" "}
                <Link
                  component={"button"}
                  sx={{ p: 0, pointerEvents: "auto" }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowLoginDialog(true);
                  }}
                >
                  Login
                </Link>
              </>
            ) : (
              <>Showing all available and unavailable sources</>
            )}
          </Typography>
          <Tooltip title="Refresh sources">
            <IconButton onClick={() => corporaQuery.refetch()} variant="outlined" size="small">
              <Refresh fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>
    </Select>
  );
};

/************** Menu Item *******************/

type CorpusMenuItemProps = {
  label: string;
  state: "available" | "unavailable" | "processing";
  selected?: boolean;
} & MenuItemProps;

/**
 *
 */
const CorpusMenuItem = function ({ label, state, selected, ...otherProps }: CorpusMenuItemProps) {
  let Icon: SvgIconComponent | null = null;
  switch (state) {
    case "available":
      Icon = selected ? CheckCircleIcon : RadioButtonUncheckedIcon;
      break;
    case "processing":
      Icon = SyncIcon;
      break;
    case "unavailable":
      Icon = NotInterestedIcon;
      break;
    default:
      break;
  }
  return (
    <MenuItem {...otherProps} selected={selected}>
      {Icon && <Icon fontSize="small" color={selected ? "secondary" : "inherit"} sx={{ mr: 2 }} />}
      <Box sx={{ overflow: "hidden", textOverflow: "ellipsis" }}>{label}</Box>
    </MenuItem>
  );
};
