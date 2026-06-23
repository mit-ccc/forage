import { HelpOutline as IconHelpOutline } from "@mui/icons-material";
import type { TooltipProps } from "@mui/material";
import { Tooltip } from "@mui/material";
import type { PropsWithChildren } from "react";

/******************************************
 *
 * IconQuestionTooltip
 * - Question icon with a tooltip hint.
 *
 ******************************************/

/**
 *
 */
export const IconQuestionTooltip = function ({
  children,
  ...otherProps
}: PropsWithChildren & Omit<TooltipProps, "title" | "children">) {
  return (
    <Tooltip title={children} {...otherProps}>
      <IconHelpOutline sx={{ fontSize: "inherit", color: "inherit", cursor: "help" }} />
    </Tooltip>
  );
};
