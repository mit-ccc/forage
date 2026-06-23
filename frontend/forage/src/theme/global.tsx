import { GlobalStyles } from "@mui/material";
import { fontFamilies } from ".";
import { CSS_VARS } from "@/styles";

/******************************************
 *
 * global
 * - Global styles and component overrides for the theme.
 * - Cannot be added in CSS baseline
 *
 ******************************************/

export const GlobalStylesComponent = (
  <GlobalStyles
    styles={(theme) => ({
      ":root": {
        [CSS_VARS.primaryNavHeight]: "44px",
        [theme.breakpoints.up("sm")]: {
          [CSS_VARS.primaryNavHeight]: "48px",
        },
        [theme.breakpoints.up("md")]: {
          [CSS_VARS.primaryNavHeight]: "52px",
        },
        [theme.breakpoints.up("lg")]: {
          [CSS_VARS.primaryNavHeight]: "56px",
        },
      },
      code: {
        fontFamily: fontFamilies.dmMono,
        fontSize: "0.85rem",
        letterSpacing: "-0.01em",
        fontWeight: 400,
        border: "1px solid",
        color: theme.palette.primary.dark,
        borderColor: theme.palette.divider,
        backgroundColor: theme.palette.background.paper,
        borderRadius: "4px",
        whiteSpace: "nowrap",
        padding: "2px 4px",
        ...theme.applyStyles("dark", {
          color: theme.palette.text.secondary,
        }),
      },
    })}
  />
);
