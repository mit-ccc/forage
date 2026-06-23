import type { ButtonProps } from "@mui/material";
import { Button } from "@mui/material";
import { styled } from "@mui/material/styles";
import { type NavLinkProps } from "react-router";

/******************************************
 *
 * NavButton
 * - A styled MuiButton for navigation
 *
 * TODO:
 * - Better conditional hover styles
 * - can-hover
 *
 ******************************************/

export const NavButton = styled(Button)<NavLinkProps & Pick<ButtonProps, "component">>(
  ({ theme }) => ({
    position: "relative",
    textTransform: "none",
    borderRadius: 0,
    color: theme.palette.primary.main,
    fontSize: theme.typography.pxToRem(14),
    // Hover state
    // TODO: can-hover
    "&:after": {
      content: '""',
      position: "absolute",
      bottom: 0,
      left: "50%",
      width: "100%",
      transform: "translateX(-50%)",
      borderBottom: `2px solid transparent`,
      transition: "border-color 333ms ease",
    },
    "&:hover:not(.Mui-disabled)": {
      color: theme.palette.primary.dark,
    },
    // Active route (NavLink adds this class automatically)
    "&.active:after": {
      borderBottomColor: theme.palette.primary.main,
    },
  }),
);
