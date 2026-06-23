import type { SelectedCorpusEntry } from "@/stores/searchStore";
import { SegmentOutlined as SegmentIcon } from "@mui/icons-material";
import type { ChipProps } from "@mui/material";
import { Chip, Stack, Tooltip } from "@mui/material";

/******************************************
 *
 * CorpusChip
 * - Styles the MUI chip for corpus selection.
 *
 ******************************************/

/**
 *
 */
export const CorpusChip = function (props: ChipProps & { corpus?: SelectedCorpusEntry }) {
  const { sx, corpus, ...otherProps } = props;
  const hasModules = corpus?.modules && corpus?.modules.length;
  return (
    <Chip
      variant="outlined"
      icon={
        hasModules ? (
          <Tooltip
            title={
              <Stack spacing={0.5} sx={{ minWidth: 0, flex: "1 0 auto" }} useFlexGap>
                Partial Selection
                {corpus?.modules?.map((module) => (
                  <Chip size="small" key={module} label={module} sx={{ flex: "1 0 auto" }} />
                ))}
              </Stack>
            }
          >
            <SegmentIcon sx={{ fontSize: "1.2em" }} />
          </Tooltip>
        ) : undefined
      }
      sx={[
        {
          borderRadius: 2,
          backgroundColor: "background.paper",
          borderColor: "secondary.main",
          color: "text.secondary",
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...otherProps}
    >
      {props.children}
    </Chip>
  );
};
