import { theme } from "@/theme";
import type { Theme } from "@mui/material";

/******************************************
 *
 * image
 * - Image helper utilities.
 *
 ******************************************/

/**************************************************************
 *
 * Generate Sizes Attribute from MUI Theme Breakpoints
 * - Converts a MUI breakpoint-based object into a responsive `sizes` string
 * - muiImageSizes({ md: '100vw', lg: '700px' });
 * - returns '(min-width:1200px) 700px, (min-width:900px) 100vw'
 *
 ***************************************************************/

type BreakpointKey = keyof Theme["breakpoints"]["values"];
export type MuiBreakpointSizesMap = Partial<Record<BreakpointKey, string>>;

/**
 *
 */
export const muiImageSizes = (sizes: MuiBreakpointSizesMap): string => {
  const breakpoints = theme?.breakpoints?.values ?? {
    xs: 0,
    sm: 600,
    md: 900,
    lg: 1200,
    xl: 1536,
  };

  const entries = Object.entries(sizes) as [BreakpointKey, string][];
  // Default
  if (entries.length === 0) return "80vw";

  // Sort by breakpoint width (descending)
  const sorted = entries.sort(([bpA], [bpB]) => breakpoints[bpB] - breakpoints[bpA]);

  // Build sizes string: (min-width:...) size, ..., fallback
  // Dedupe repeated sizes
  const mapped: string[] = [];
  let lastValue: string | undefined;
  for (const [bp, value] of sorted) {
    if (value === lastValue) continue; // skip duplicates
    const px = breakpoints[bp];
    mapped.push(`(min-width:${px}px) ${value}`);
    lastValue = value;
  }

  // Fallback: use the smallest value as the final one
  const fallback = sorted[sorted.length - 1][1];
  return [...mapped, fallback].join(", ");
};
