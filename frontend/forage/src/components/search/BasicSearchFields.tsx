import type { InputLabelProps, Theme } from "@mui/material";
import { alpha, Box, Button, Paper, TextField, useFormControl, useMediaQuery } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import {
  CUSTOM_OBJECTIVE_MAX_LENGTH,
  getObjectiveOptionLabel,
  SUBJECT_MAX_LENGTH,
} from "@/constants";
import { useTypewriter } from "@gfazioli/mantine-text-animate";
import {
  useSearchSettings,
  useSettingsObjectiveIsCustom,
  useSettingsSubjectOrCustom,
  setSubjectOrCustomObjective,
} from "@/stores/searchStore";
import { useActiveQuery } from "@/hooks/useActiveQuery";
import { useSearchValidation } from "@/hooks/useSearchValidation";

/******************************************
 *
 * BasicSearchFields
 * - Primary search inputs.
 *
 ******************************************/

const searchFieldHeight = { xs: 80, sm: 90 };

interface BasicSearchFormProps {
  shrink?: true | undefined;
  showValidation: boolean;
  clearValidation: () => void;
}

/**
 *
 */
export const BasicSearchFields = function ({
  shrink,
  showValidation,
  clearValidation,
}: BasicSearchFormProps) {
  const { isFetchingSearchOrAnalysis } = useActiveQuery();
  const { canExecuteSearch, global: globalValidation, fields } = useSearchValidation();
  const settingObjective = useSearchSettings.use.objective();
  const isSettingsUsingCustomObjective = useSettingsObjectiveIsCustom();
  const settingsSubjectOrCustomObjective = useSettingsSubjectOrCustom();
  const subjectFieldValidation = isSettingsUsingCustomObjective
    ? fields.settingCustomObjective
    : fields.settingSubject;
  const showSubjectValidation =
    showValidation && (!subjectFieldValidation.valid || !globalValidation.valid);

  const placeholderText = isSettingsUsingCustomObjective
    ? "Enter a full sentence defining your custom objective and subject"
    : "Search Subject";

  const subjectOrCustomMaxLength = isSettingsUsingCustomObjective
    ? CUSTOM_OBJECTIVE_MAX_LENGTH
    : SUBJECT_MAX_LENGTH;

  /**
   *
   */
  const handleInputChange = (e) => {
    if (showValidation) clearValidation();
    setSubjectOrCustomObjective(e.target.value);
  };

  const isSmallBp = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const shrinkAtSmallBp = isSmallBp ? true : undefined;

  return (
    <Paper
      elevation={2}
      sx={{
        position: "relative",
        minHeight: searchFieldHeight,
      }}
    >
      <TextField
        multiline={isSettingsUsingCustomObjective}
        className={isSettingsUsingCustomObjective ? "custom-objective" : ""}
        id="field-simple-search-input"
        variant="filled"
        placeholder={placeholderText}
        label={
          <TypewritingInputLabel>{getObjectiveOptionLabel(settingObjective)}</TypewritingInputLabel>
        }
        value={settingsSubjectOrCustomObjective}
        onChange={handleInputChange}
        error={showSubjectValidation}
        helperText={
          showSubjectValidation ? subjectFieldValidation.error || globalValidation.error : undefined
        }
        slotProps={{
          input: { disableUnderline: true },
          inputLabel: {
            shrink: isSettingsUsingCustomObjective || showValidation || shrink || shrinkAtSmallBp,
          },
          htmlInput: {
            maxLength: subjectOrCustomMaxLength,
          },
        }}
        sx={basicSearchInputStyles}
        fullWidth
      />
      <Button
        loading={isFetchingSearchOrAnalysis}
        sx={{
          position: "absolute",
          top: { xs: searchFieldHeight.xs / 2, md: searchFieldHeight.sm / 2 },
          transform: "translateY(-50%)",
          right: 14,
          p: 0,
          minWidth: { xs: 48, sm: 56 },
          height: { xs: 48, sm: 56 },
          ".MuiButton-endIcon": {
            ml: 0,
            "*:nth-of-type(1)": {
              fontSize: { xs: "1.8em", sm: "2em" },
            },
          },
          ...(canExecuteSearch
            ? {}
            : {
                backgroundColor: (theme) => theme.palette.action.disabledBackground,
                color: (theme) => theme.palette.action.disabled,
                "&:hover": {
                  backgroundColor: (theme) => theme.palette.action.disabledBackground,
                },
              }),
        }}
        endIcon={<SearchIcon />}
        color={"secondary"}
        type="submit"
        variant="contained"
        disableElevation
      />
    </Paper>
  );
};

/**
 *
 */
const basicSearchInputStyles = (theme: Theme) => ({
  "& .MuiFormControl-root": {},
  "& .MuiFormLabel-root": {
    fontSize: { xs: theme.typography.pxToRem(16), sm: theme.typography.pxToRem(18) },
    fontWeight: theme.typography.fontWeightRegular,
    top: { xs: 12, md: 13 },
    left: { xs: 2, sm: 8 },
    "&[data-shrink=true]": {
      transform: "translate(12px, 0px) scale(0.75)",
    },
  },
  "& .MuiInputBase-root": {
    minHeight: searchFieldHeight,
    paddingLeft: { xs: "0px", sm: "8px" },
    paddingRight: { xs: "64px", sm: "100px" },
  },
  "& .MuiFilledInput-root": {
    overflow: "hidden",
    fontSize: { xs: theme.typography.pxToRem(15), sm: theme.typography.pxToRem(20) },
    fontWeight: theme.typography.fontWeightRegular,
    borderRadius: 1,
    border: "1px solid",
    backgroundColor: "transparent",
    borderColor: "rgba(0,0,0,0.2)",
    transition: theme.transitions.create([
      "border-color",
      "background-color",
      "box-shadow",
      "color",
    ]),
    "&:hover:not(.Mui-disabled)": {
      backgroundColor: "transparent",
    },
    "&.Mui-disabled": {
      pointerEvents: "none",
    },
    "&.Mui-focused": {
      backgroundColor: "transparent",
      boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 2px`,
      borderColor: theme.palette.primary.main,
    },
    ...theme.applyStyles("dark", {
      backgroundColor: theme.palette.background.paper,
      borderColor: theme.palette.neutral.dark,
    }),
  },
  "& .MuiInputBase-input": {
    textOverflow: "ellipsis",
  },
  "&.custom-objective .MuiInputBase-root": {
    paddingTop: 34,
    paddingLeft: 18,
  },
  "&.custom-objective .MuiFilledInput-root": {
    fontSize: theme.typography.pxToRem(14),
  },
  "& .MuiInputBase-root.Mui-error": {
    borderColor: "error.main",
  },
  "& .MuiFormHelperText-root": {
    position: "absolute",
    top: "100%",
    mt: 1,
  },
});

/**
 *
 */
const TypewritingInputLabel = function (props: InputLabelProps) {
  const { focused, filled } = useFormControl() || {};
  const showTypewriting = !focused && !filled;
  const { text: typewriterText } = useTypewriter({
    value: ["Gentrification", "Civic collaboration", "Homelessness"],
    delay: 3000,
    speed: 0.06,
    animate: showTypewriting,
  });
  const TypewriterContent = (
    <Box
      sx={{
        color: "text.primary",
        ml: 1,
        opacity: showTypewriting ? 1 : 0,
        transition: "opacity 333ms ease",
        "[data-shrink=true] &": {
          opacity: 0,
        },
        ".Mui-disabled &": {
          opacity: 0,
        },
      }}
    >
      {typewriterText}
    </Box>
  );
  return (
    <Box sx={{ display: "flex", alignItems: "center" }}>
      {props.children} {TypewriterContent}
    </Box>
  );
};
