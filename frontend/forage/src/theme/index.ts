import { createTheme, responsiveFontSizes } from "@mui/material/styles";
import { chipClasses } from "@mui/material";
import { colorSchemes } from "./colors";

declare module "@mui/material/styles" {}

declare module "@mui/material/Button" {
  interface ButtonPropsColorOverrides {
    neutral: true;
    opposite: true;
  }
}

declare module "@mui/material/IconButton" {
  interface IconButtonOwnProps {
    variant?: "outlined" | "contained";
  }

  interface IconButtonPropsColorOverrides {
    neutral: true;
  }
}

declare module "@mui/material/Chip" {
  interface ChipPropsSizeOverrides {
    xs: true;
  }
}

export const fontFamilies = {
  inter: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  dmMono: '"DM Mono", monospace',
};

// // Shifts elevated elements to centered shadows
// const createCenteredShadows = (color: string) =>
//   [
//     "none",
//     `0 0 1px ${alpha(color, 0.12)}, 0 0 4px ${alpha(color, 0.08)}`,
//     `0 0 1px ${alpha(color, 0.14)}, 0 0 10px ${alpha(color, 0.1)}`,
//     `0 0 1px ${alpha(color, 0.16)}, 0 0 14px ${alpha(color, 0.12)}`,
//     `0 0 1px ${alpha(color, 0.18)}, 0 0 18px ${alpha(color, 0.14)}`,
//     `0 0 1px ${alpha(color, 0.2)}, 0 0 22px ${alpha(color, 0.16)}`,
//     `0 0 1px ${alpha(color, 0.22)}, 0 0 26px ${alpha(color, 0.18)}`,
//     `0 0 1px ${alpha(color, 0.24)}, 0 0 30px ${alpha(color, 0.2)}`,
//     `0 0 1px ${alpha(color, 0.26)}, 0 0 34px ${alpha(color, 0.22)}`,
//     `0 0 1px ${alpha(color, 0.28)}, 0 0 38px ${alpha(color, 0.24)}`,
//     `0 0 1px ${alpha(color, 0.3)}, 0 0 42px ${alpha(color, 0.26)}`,
//     `0 0 1px ${alpha(color, 0.32)}, 0 0 46px ${alpha(color, 0.28)}`,
//     `0 0 1px ${alpha(color, 0.34)}, 0 0 50px ${alpha(color, 0.3)}`,
//     `0 0 1px ${alpha(color, 0.36)}, 0 0 54px ${alpha(color, 0.32)}`,
//     `0 0 1px ${alpha(color, 0.38)}, 0 0 58px ${alpha(color, 0.34)}`,
//     `0 0 1px ${alpha(color, 0.4)}, 0 0 62px ${alpha(color, 0.36)}`,
//     `0 0 1px ${alpha(color, 0.42)}, 0 0 66px ${alpha(color, 0.38)}`,
//     `0 0 1px ${alpha(color, 0.44)}, 0 0 70px ${alpha(color, 0.4)}`,
//     `0 0 1px ${alpha(color, 0.46)}, 0 0 74px ${alpha(color, 0.42)}`,
//     `0 0 1px ${alpha(color, 0.48)}, 0 0 78px ${alpha(color, 0.44)}`,
//     `0 0 1px ${alpha(color, 0.5)}, 0 0 82px ${alpha(color, 0.46)}`,
//     `0 0 1px ${alpha(color, 0.52)}, 0 0 86px ${alpha(color, 0.48)}`,
//     `0 0 1px ${alpha(color, 0.54)}, 0 0 90px ${alpha(color, 0.5)}`,
//     `0 0 1px ${alpha(color, 0.56)}, 0 0 94px ${alpha(color, 0.52)}`,
//     `0 0 1px ${alpha(color, 0.58)}, 0 0 98px ${alpha(color, 0.54)}`,
//   ] as Shadows;

/**
 *
 */
const theme = createTheme({
  colorSchemes: colorSchemes,
  // shadows: createCenteredShadows("#000"),
  typography: {
    fontFamily: fontFamilies.inter,
    fontSize: 16,
    h1: {
      fontFamily: fontFamilies.dmMono,
      letterSpacing: "-0.03em",
      lineHeight: 1.3,
      fontSize: "2.8rem",
      fontWeight: 500,
    },
    h2: {
      fontFamily: fontFamilies.dmMono,
      letterSpacing: "-0.03em",
      fontSize: "2.2rem",
      lineHeight: 1.3,
      fontWeight: 500,
    },
    h3: {
      fontSize: "1.5rem",
      lineHeight: 1.3,
      fontWeight: 500,
    },
    h4: {
      fontSize: "1.25rem",
      lineHeight: 1.3,
      fontWeight: 500,
    },
    h5: {
      fontSize: "1.1rem",
      lineHeight: 1.3,
      fontWeight: 500,
    },
    h6: {
      fontSize: "1rem",
      lineHeight: 1.3,
      fontWeight: 500,
    },
    body1: {
      fontSize: "0.98rem",
      fontWeight: 500,
      lineHeight: 1.5,
    },
    body2: {
      fontSize: "0.9rem",
      fontWeight: 400,
      lineHeight: 1.55,
    },
    caption: {
      fontSize: "0.8rem",
      fontWeight: 400,
      lineHeight: 1.4,
    },
    button: {
      fontSize: "1rem",
      fontWeight: 500,
      textTransform: "none",
    },
    subtitle1: {
      fontFamily: fontFamilies.dmMono,
      fontSize: "1.1rem",
      lineHeight: 1.2,
      letterSpacing: "0.01em",
      textTransform: "uppercase",
      fontWeight: 400,
    },
    subtitle2: {
      fontFamily: fontFamilies.dmMono,
      fontSize: "0.85rem",
      lineHeight: 1.2,
      letterSpacing: "0.01em",
      textTransform: "uppercase",
      fontWeight: 500,
    },
  },
  spacing: 8,
  components: {
    // Global Styles
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          scrollBehavior: "smooth",
        },
        "img.--fade-in": {
          opacity: 0,
          transition: "opacity 333ms ease",
          "&.--loaded": {
            opacity: 1,
          },
        },
      },
    },
    MuiGrid: {
      defaultProps: {
        spacing: { xs: 1, sm: 2 },
      },
    },
    MuiTypography: {
      styleOverrides: {
        h1: ({ theme }) => ({
          color: theme.palette.text.accent,
          marginBottom: theme.spacing(2),
        }),
        h2: ({ theme }) => ({
          color: theme.palette.text.accent,
          marginBottom: theme.spacing(2),
        }),
        h3: ({ theme }) => ({
          color: theme.palette.text.accent,
          marginBottom: theme.spacing(2),
        }),
        h4: ({ theme }) => ({
          marginBottom: theme.spacing(2),
        }),
      },
    },
    MuiTooltip: {
      defaultProps: {
        arrow: true,
      },
      styleOverrides: {
        tooltip: ({ theme }) => ({
          transition: "transform 120ms ease, opacity 120ms ease",
          fontSize: theme.typography.pxToRem(12),
          padding: theme.spacing(0.75, 1.25),
          borderRadius:
            typeof theme.shape.borderRadius === "number" ? theme.shape.borderRadius * 1.25 : 0,
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          border: `1px solid ${theme.palette.divider}`,
          maxWidth: 260,
        }),
        arrow: ({ theme }) => ({
          color: theme.palette.background.paper,
          "&:before": {
            border: `1px solid ${theme.palette.divider}`,
          },
        }),
      },
    },
    MuiMenu: {
      styleOverrides: {
        list: ({ theme }) => ({
          "& .MuiMenuItem-root": {
            overflow: "hidden",
            textOverflow: "ellipsis",
          },
          [theme.breakpoints.down("sm")]: {
            "& .MuiMenuItem-root": {
              minHeight: "38px",
              fontSize: "0.95rem",
            },
          },
        }),
      },
    },
    MuiListSubheader: {
      styleOverrides: {
        root: ({ theme }) => ({
          fontSize: theme.typography.pxToRem(13),
          lineHeight: 2.5,
          fontFamily: fontFamilies.dmMono,
          fontWeight: theme.typography.fontWeightMedium,
          letterSpacing: "0.03em",
          textTransform: "uppercase",
          color: theme.palette.text.secondary,
          backgroundColor: theme.palette.background.paper,
          borderBottom: `1px solid ${theme.palette.divider}`,
          ...theme.applyStyles("dark", {
            backgroundColor: theme.palette.background.default,
          }),
        }),
      },
    },
    MuiAccordion: {
      defaultProps: {
        disableGutters: true,
        elevation: 0,
        square: true,
      },
      styleOverrides: {
        root: ({ theme }) => ({
          border: "1px solid",
          borderColor: theme.palette.divider,
          borderRadius: 12,
          marginBottom: 12,
          "&:before": {
            display: "none",
          },
          "&.Mui-expanded": {
            margin: "0 0 12px 0",
          },
        }),
      },
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          padding: "0 20px",
          minHeight: 56,
          "&.Mui-expanded": {
            minHeight: 56,
          },
        },
        content: {
          margin: "12px 0",
          "&.Mui-expanded": {
            margin: "12px 0",
          },
        },
      },
    },
    MuiAccordionDetails: {
      styleOverrides: {
        root: {
          padding: "16px 20px 20px",
          borderTop: "1px solid rgba(0,0,0,0.06)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          minWidth: 0,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          variants: [
            {
              props: { variant: "contained" },
              style: {
                border: `1px solid currentColor`,
              },
            },
            {
              props: { variant: "outlined" },
              style: {
                border: `1px solid`,
                borderColor: theme.palette.divider,
                "&:disabled": {
                  opacity: 0.6,
                },
              },
            },
          ],
        }),
      },
    },
    MuiCircularProgress: {
      defaultProps: {
        enableTrackSlot: true,
        thickness: 5,
      },
    },
    MuiDialog: {
      defaultProps: {
        slotProps: {
          paper: {
            elevation: 4,
            sx: (theme) => ({
              margin: 0,
              width: `calc(100% - ${theme.spacing(2)})`,
            }),
          },
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: theme.spacing(2),
          [theme.breakpoints.up("sm")]: {
            padding: theme.spacing(3),
          },
        }),
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: theme.spacing(2),
          [theme.breakpoints.up("sm")]: {
            padding: theme.spacing(3),
          },
        }),
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: theme.spacing(1),
          [theme.breakpoints.up("sm")]: {
            padding: theme.spacing(1.5),
          },
        }),
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: ({ theme }) => ({
          border: "1px solid",
          borderColor: theme.palette["divider"],
          borderRadius:
            typeof theme.shape.borderRadius === "number" ? theme.shape.borderRadius * 2 : 0,
        }),
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: () => ({
          "&:last-child td": {
            borderBottom: "none",
          },
        }),
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 700,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: ({ theme }) => ({
          variants: [
            {
              props: { size: "xs" },
              style: {
                height: 20,
                fontSize: theme.typography.pxToRem(12),
                [`& .${chipClasses.label}`]: {
                  paddingLeft: theme.spacing(0.75),
                  paddingRight: theme.spacing(0.75),
                },
                [`& .${chipClasses.icon}`]: {
                  marginLeft: theme.spacing(0.5),
                  marginRight: -theme.spacing(0.25),
                  fontSize: theme.typography.pxToRem(12),
                },
                [`& .${chipClasses.deleteIcon}`]: {
                  marginRight: theme.spacing(0.25),
                  fontSize: theme.typography.pxToRem(14),
                },
              },
            },
          ],
        }),
        icon: {
          width: "1.1em",
          height: "1.1em",
          fontSize: "1.1em",
        },
      },
    },
    MuiDrawer: {
      defaultProps: {
        elevation: 5,
      },
    },
    MuiCard: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius:
            typeof theme.shape.borderRadius === "number" ? theme.shape.borderRadius * 4 : 0,
        }),
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: ({ theme }) => ({
          [theme.breakpoints.up("sm")]: {
            padding: theme.spacing(4),
            "&:last-child": {
              paddingBottom: theme.spacing(4),
            },
          },
        }),
      },
    },
    MuiBadge: {
      styleOverrides: {
        badge: ({ theme }) => ({
          fontSize: theme.typography.pxToRem(10),
        }),
      },
    },
    // MuiAlert: {
    //   styleOverrides: {
    //     root: ({ theme }) => ({
    //       variants: [
    //         {
    //           props: { severity: "info" },
    //           style: {
    //             backgroundColor: theme.palette.primary.main,
    //             color: theme.palette.primary.contrastText,
    //           },
    //         },
    //       ],
    //     }),
    //   },
    // },
  },
});

const responsiveFontSizesTheme = responsiveFontSizes(theme);

export { responsiveFontSizesTheme as theme };
