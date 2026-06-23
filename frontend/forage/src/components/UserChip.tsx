import { Chip, type ChipProps } from "@mui/material";
import { useAuth } from "@/hooks/useAuth";

/******************************************
 *
 * UserChip
 * - Shows the current user or guest label in a chip.
 *
 ******************************************/

export const UserChip = function (props: ChipProps) {
  const { username } = useAuth();
  return (
    <Chip
      variant="outlined"
      size={props.size || "small"}
      color={props.color || "primary"}
      label={username}
      {...props}
    />
  );
};
