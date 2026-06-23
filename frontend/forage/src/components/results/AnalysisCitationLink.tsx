import { nextFrame } from "@/utils";
import type { SxProps } from "@mui/material";
import { Chip, Link } from "@mui/material";
import type { ReactNode } from "react";

const DEFAULT_TIMEOUT = 2000;

/**
 * Citation link component that scrolls to and highlights the referenced result.
 *
 * TODO:
 * - Make this reactive (eg. hovered active item, last clicked item)
 *
 */
export const AnalysisCitationLink = function ({
  target,
  citationId,
  label,
  onNavigate,
  sx,
}: {
  target: "citation" | "mention";
  citationId: number;
  label: string;
  onNavigate?: () => void;
  sx?: SxProps;
}): ReactNode {
  const handleClick = (e) => {
    e.preventDefault();
    onNavigate?.();

    nextFrame(() => {
      const els = document.querySelectorAll(`[data-${target}-id='${citationId}']`);
      els.forEach((el) => {
        if (el instanceof HTMLElement) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("--cited");
          setTimeout(() => {
            el.classList.remove("--cited");
          }, DEFAULT_TIMEOUT);
        }
      });
    });
    e.target.blur();
    e.currentTarget.blur();
  };

  return (
    <Chip
      data-citation-id={citationId}
      component={Link}
      href={`#cite-${citationId}`}
      label={label}
      onClick={handleClick}
      color="secondary"
      clickable
      sx={[
        {
          color: "text.main",
          backgroundColor: "#DDD",
          textDecoration: "none",
          px: 0,
          fontWeight: 500,
          borderRadius: 2,
          whiteSpace: "nowrap",
          height: "1.5em",
          width: "auto",
          maxWidth: "100%",
          textOverflow: "ellipsis",
          fontSize: "0.8rem",
          "& .MuiChip-label": {
            px: 0.5,
          },
          "&:hover, &.--cited": {
            backgroundColor: "secondary.main",
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
};
