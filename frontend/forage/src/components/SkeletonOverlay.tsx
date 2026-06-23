import { Skeleton } from "@mui/material";
import { useLayoutEffect, useState } from "react";

/******************************************
 *
 * SkeletonOverlay
 * - Loading skeleton overlay.
 *
 ******************************************/

export const SkeletonOverlay = function ({ animationKey }: { animationKey: string }) {
  const [flash, setFlash] = useState<boolean>(false);

  // Animate
  useLayoutEffect(() => {
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 333);
    return () => clearTimeout(t);
  }, [animationKey]);

  return (
    <Skeleton
      variant="rectangular"
      animation="wave"
      sx={{
        position: "absolute",
        height: "100%",
        inset: 0,
        pointerEvents: "none",
        bgcolor: "background.paper",
        opacity: flash ? 0.8 : 0,
        transition: "opacity 333ms ease",
        zIndex: 111,
      }}
    />
  );
};
