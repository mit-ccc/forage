import {
  CUSTOM_OBJECTIVE_MAX_LENGTH,
  INPUT_SCOPE_OPTIONS,
  OBJECTIVE_OPTIONS,
  SUBJECT_MAX_LENGTH,
} from "@/constants";
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  Stack,
  TextField,
  Typography,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Link,
  Autocomplete,
  InputAdornment,
  IconButton,
  Fade,
  Divider,
  Paper,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { type ReactNode } from "react";
import {
  defaultSettings,
  resetSettingAnalysisModel,
  resetSettingInputScope,
  setAnalysisModel,
  setInputScope,
  setRestrictToHighlights,
  useSearchSettings,
  useSettingsObjectiveIsCustom,
  useSettingsSearchExcludesAnalysis,
  useSettingsSubjectOrCustom,
  setSubjectOrCustomObjective,
  resetSettingCustomObjective,
  resetSettingSubject,
} from "@/stores/searchStore";
import { useAvailableModels } from "@/hooks";
import { IconQuestionTooltip } from "../IconQuestionTooltip";
import { Clear as ClearIcon } from "@mui/icons-material";
import { DateRangeField } from "@/components/DateRangeField";
import { useActiveQuery } from "@/hooks/useActiveQuery";
import { useSearchValidation } from "@/hooks/useSearchValidation";
import { useSettingsModifiedAdvanced } from "@/hooks/useSettingsModifiedAdvanced";

/******************************************
 *
 * AdvancedSearchFields
 * - Advanced search inputs.
 *
 ******************************************/

interface AdvancedSearchFormProps {
  showValidation: boolean;
  clearValidation: () => void;
}

/**
 *
 */
export const AdvancedSearchFields = function ({
  showValidation,
  clearValidation,
}: AdvancedSearchFormProps) {
  // App State
  const availableModels = useAvailableModels();
  // Search
  const { canExecuteSearch, global: globalValidation, fields } = useSearchValidation();
  const updateSearchSettings = useSearchSettings.use.update();
  const settingObjective = useSearchSettings.use.objective();
  const settingInputScope = useSearchSettings.use.inputScope();
  const settingAnalysisModel = useSearchSettings.use.analysisModel();
  const settingRestrictToHighlights = useSearchSettings.use.restrictToHighlights();
  const isSettingsUsingCustomObjective = useSettingsObjectiveIsCustom();
  const settingsSearchExcludesAnalysis = useSettingsSearchExcludesAnalysis();
  const settingsSubjectOrCustomObjective = useSettingsSubjectOrCustom();
  const settingsModifiedAdvanced = useSettingsModifiedAdvanced();
  const subjectFieldValidation = isSettingsUsingCustomObjective
    ? fields.settingCustomObjective
    : fields.settingSubject;
  const showSubjectValidation = showValidation && !subjectFieldValidation.valid;
  const helperText = showSubjectValidation ? subjectFieldValidation.error : undefined;
  const subjectOrCustomMaxLength = isSettingsUsingCustomObjective
    ? CUSTOM_OBJECTIVE_MAX_LENGTH
    : SUBJECT_MAX_LENGTH;
  const resetSubjectOrCustomObjective = isSettingsUsingCustomObjective
    ? resetSettingCustomObjective
    : resetSettingSubject;
  // Active Query
  const { isFetchingSearchOrAnalysis } = useActiveQuery();

  return (
    <Paper
      elevation={2}
      sx={{
        textAlign: "left",
        border: "1px solid",
        borderColor: "rgba(0,0,0,0.2)",
      }}
    >
      <FieldsSubheading title="Query" />
      <Box
        sx={(theme) => ({
          px: { xs: 1, sm: 2, md: 3 },
          py: { xs: 4, md: 5 },
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
          gap: theme.spacing(2),
        })}
      >
        <Autocomplete
          value={OBJECTIVE_OPTIONS.find((opt) => opt.key === settingObjective)}
          options={OBJECTIVE_OPTIONS}
          getOptionKey={(option) => option.label}
          onChange={(_, v) => {
            clearValidation();
            updateSearchSettings({ objective: v && v.key ? v.key : defaultSettings.objective });
          }}
          disabled={isFetchingSearchOrAnalysis}
          disableClearable={settingObjective === defaultSettings.objective}
          renderInput={(params) => <TextField {...params} label="Framing" />}
          sx={{
            ".MuiAutocomplete-clearIndicator": {
              visibility: "visible",
            },
          }}
        />
        {/* Subject or Custom Objective */}
        <FormControl>
          <TextField
            multiline={isSettingsUsingCustomObjective}
            rows={5}
            label={isSettingsUsingCustomObjective ? "Custom Objective" : "Subject"}
            value={settingsSubjectOrCustomObjective}
            onChange={(e) => {
              clearValidation();
              setSubjectOrCustomObjective(e.target.value);
            }}
            error={showSubjectValidation}
            helperText={helperText}
            sx={{
              "& .MuiInputBase-input": {
                textOverflow: "ellipsis",
              },
            }}
            slotProps={{
              input: {
                endAdornment: (
                  <Fade in={settingsSubjectOrCustomObjective.length > 0}>
                    <InputAdornment aria-label="Clear field" position="end">
                      <IconButton size="small" onClick={resetSubjectOrCustomObjective}>
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  </Fade>
                ),
              },
              inputLabel: {
                shrink: true,
              },
              htmlInput: {
                maxLength: subjectOrCustomMaxLength,
              },
            }}
            placeholder={
              isSettingsUsingCustomObjective
                ? "Enter a full sentence defining your custom objective and subject"
                : "Any topic"
            }
            variant="outlined"
            disabled={isFetchingSearchOrAnalysis}
            fullWidth
          />
          {/* Custom Objective Char Limit */}
          {isSettingsUsingCustomObjective && (
            <Typography
              variant="caption"
              sx={{
                position: "absolute",
                right: 2,
                bottom: 8,
                color: "text.secondary",
                pointerEvents: "none",
                pr: 1,
                zIndex: 0,
              }}
            >
              {settingsSubjectOrCustomObjective.length}/{subjectOrCustomMaxLength}
            </Typography>
          )}
        </FormControl>
        <Divider sx={{ gridColumn: "1 / -1", my: { xs: 0, md: 1 } }} />
        <Stack sx={{ gridColumn: "1 / -1" }} direction="row" alignItems="center" spacing={0.5}>
          <FormControlLabel
            color="inherit"
            label="Limit search to only highlights"
            control={
              <Checkbox
                size="small"
                disabled={isFetchingSearchOrAnalysis}
                checked={settingRestrictToHighlights}
                onChange={(e) => {
                  clearValidation();
                  setRestrictToHighlights(e.target.checked);
                }}
                sx={{ mr: 0.5 }}
              />
            }
          />
          <IconQuestionTooltip>
            Limit the search to only use speaker turns contained within a{" "}
            <Link
              href="https://help.cortico.ai/hc/en-us/articles/1500008388501-Creating-a-highlight"
              target="_blank"
              rel="noopener"
            >
              Cortico highlight
            </Link>
          </IconQuestionTooltip>
        </Stack>
        <DateRangeField disabled={isFetchingSearchOrAnalysis} sx={{ gridColumn: "1 / -1" }} />
      </Box>
      {/* Analysis Fields */}
      <FieldsSubheading title="Analysis" />
      <Box
        sx={(theme) => ({
          px: { xs: 1, sm: 2, md: 3 },
          py: { xs: 4, md: 5 },
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
          gap: theme.spacing(2),
          rowGap: theme.spacing(4),
        })}
      >
        {/* Analysis Type */}
        <FormControl sx={{ flex: "1 1 50%" }}>
          <InputLabel shrink>Analyze Input</InputLabel>
          <Select
            label="Analyze Input"
            value={settingInputScope}
            onChange={(e) => setInputScope(e.target.value)}
            disabled={isFetchingSearchOrAnalysis}
            sx={{
              pr: 5,
            }}
            endAdornment={
              <Fade in={settingInputScope !== defaultSettings.inputScope}>
                <InputAdornment sx={{ position: "absolute", right: 34 }} position="end">
                  <IconButton size="small" onClick={resetSettingInputScope}>
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              </Fade>
            }
          >
            {INPUT_SCOPE_OPTIONS.map((scope) => (
              <MenuItem key={scope.key} value={scope.key}>
                {scope.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* AI Model */}
        <Box
          sx={{
            flex: "1 1 50%",
            display: settingsSearchExcludesAnalysis ? { xs: "none", md: "block" } : {},
          }}
        >
          {!settingsSearchExcludesAnalysis && (
            <FormControl fullWidth>
              <InputLabel>Analysis AI Model</InputLabel>
              <Select
                value={settingAnalysisModel}
                label="Analysis AI Model"
                onChange={(e) => {
                  clearValidation();
                  setAnalysisModel(e.target.value);
                }}
                endAdornment={
                  <Fade in={!!settingsModifiedAdvanced.find((v) => v.key === "analysisModel")}>
                    <InputAdornment sx={{ position: "absolute", right: 34 }} position="end">
                      <IconButton size="small" onClick={resetSettingAnalysisModel}>
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  </Fade>
                }
                disabled={isFetchingSearchOrAnalysis}
              >
                {availableModels.map((modelOption) => (
                  <MenuItem key={modelOption.key} value={modelOption.key}>
                    {modelOption.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </Box>
        {/* Submit */}
        <Box sx={{ gridColumn: "1 / -1" }}>
          <Button
            variant="contained"
            color={"secondary"}
            type="submit"
            startIcon={<SearchIcon />}
            sx={{
              justifySelf: "flex-start",
              ...(canExecuteSearch
                ? {}
                : {
                    backgroundColor: (theme) => theme.palette.neutral.light,
                    // color: (theme) => theme.palette.text.secondary,
                    "&:hover": {
                      backgroundColor: (theme) => theme.palette.neutral.main,
                    },
                  }),
            }}
            loading={isFetchingSearchOrAnalysis}
            disableElevation
          >
            {settingsSearchExcludesAnalysis ? "Run Search" : "Run Search & Analysis"}
          </Button>
          {showValidation && globalValidation.error && (
            <Typography
              variant="caption"
              color="error"
              sx={{ display: "block", mt: 1 }}
              role="alert"
              id="advanced-search-panel-error"
            >
              {globalValidation.error}
            </Typography>
          )}
        </Box>
      </Box>
    </Paper>
  );
};

/**
 *
 */
const FieldsSubheading = function ({
  title,
  tooltip,
}: {
  title: string;
  tooltip?: string | ReactNode;
}) {
  return (
    <Stack
      direction="row"
      spacing={0.5}
      sx={{
        px: { xs: 1, sm: 2, md: 3 },
        py: 1,
        width: "100%",
        backgroundColor: "background.tertiary",
        borderBottom: 1,
        borderColor: "dividerTertiary",
        justifyContent: "flex-start",
        alignItems: "center",
        color: "text.tertiary",
      }}
    >
      <Typography variant="subtitle2">{title}</Typography>
      {tooltip && <IconQuestionTooltip>{tooltip}</IconQuestionTooltip>}
    </Stack>
  );
};
