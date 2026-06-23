import { grey } from "@mui/material/colors";
import { alpha, type CssVarsThemeOptions } from "@mui/material/styles";

/******************************************
 *
 * colors
 * - Color palette tokens for the theme.
 *
 ******************************************/

declare module "@mui/material/styles" {
  interface PaletteColor {
    text: string;
  }

  interface SimplePaletteColorOptions {
    text?: string;
  }

  interface TypeText {
    icon: string;
    tertiary: string;
    accent: string;
    opposite: string;
  }

  interface TypeBackground {
    tertiary: string;
  }

  interface Palette {
    neutral: Palette["primary"];
    dividerTertiary: string;
  }

  interface PaletteOptions {
    neutral?: PaletteOptions["primary"];
    dividerTertiary?: string;
  }
}

// Custom Colors
const lightText = "#FAFAFA";
const darkText = "#0e0d11";
const customColors = {
  grape: {
    // dark: "#413e5f",
    main: "#514e78",
    // light: "#7d7b9f",
    // contrastText: darkText,
  },
  darkGrape: {
    // light: "#5d5b7e",
    main: "#bcb9d7",
    // dark: "#dddaf6",
    // contrastText: lightText,
  },
  sunflower: {
    main: "#E8B931",
    contrastText: darkText,
  },
  darkSunflower: {
    main: "#c39200",
  },
  offwhite: "#f4f4f6",
};

export const colorSchemes: CssVarsThemeOptions["colorSchemes"] = {
  light: {
    palette: {
      text: {
        primary: alpha(darkText, 0.85),
        secondary: alpha(darkText, 0.7),
        tertiary: alpha(darkText, 0.55),
        disabled: "rgba(0,0,0,0.38)",
        accent: customColors.grape.main,
        opposite: lightText,
        icon: "rgb(0 0 0 / 0.4)", // systemGray for icons
      },
      neutral: {
        dark: grey[700],
        main: grey[500],
        light: grey[300],
        contrastText: darkText,
      },
      primary: customColors.grape,
      secondary: customColors.sunflower,
      success: {
        main: "rgb(1, 118, 14)", // green
      },
      error: {
        main: "rgb(228, 67, 69)", // red
      },
      warning: {
        main: "rgb(240, 206, 70)", // yellow
      },
      info: customColors.grape,
      dividerTertiary: alpha("#000", 0.08),
      background: {
        default: "#EEEDF4",
        paper: "#f4f4f6",
        tertiary: "#dbdae1",
      },
    },
  },
  dark: {
    palette: {
      text: {
        primary: alpha(lightText, 0.85),
        secondary: alpha(lightText, 0.7),
        tertiary: alpha(lightText, 0.55),
        accent: "#a29fd6",
        opposite: darkText,
      },
      neutral: {
        dark: grey[700],
        main: grey[600],
        light: grey[500],
        contrastText: lightText,
      },
      primary: customColors.darkGrape,
      secondary: customColors.darkSunflower,
      success: {
        main: "rgb(48, 209, 88)", // green for dark
      },
      error: {
        main: "rgb(255, 112, 104)", // red for dark
      },
      warning: {
        main: "rgb(255, 214, 10)", // yellow for dark
      },
      info: customColors.darkGrape,
      divider: "rgba(255,255,255,0.18)",
      dividerTertiary: alpha("#FFF", 0.2),
      background: {
        default: "#242227",
        paper: "rgb(29, 27, 32)",
        tertiary: "#18181a",
      },
      //  background: {
      //   default: "#1b1b1f",
      //   paper: "rgb(35, 33, 38)",
      //   tertiary: "#18181a",
      // },
    },
  },
};
