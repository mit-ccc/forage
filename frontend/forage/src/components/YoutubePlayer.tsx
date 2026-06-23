import { useDocumentVisibility } from "@mantine/hooks";
import { useEffect, useRef } from "react";
import ReactPlayer from "react-player";
import type { Config, ReactPlayerProps } from "react-player/types";

/**
 * Wrapper around react-youtube
 */
const YoutubePlayer = function ({
  style,
  config,
  ...otherProps
}: Omit<ReactPlayerProps, "config"> & { config?: Config["youtube"] }) {
  const playerRef = useRef<HTMLVideoElement>(null);
  const documentState = useDocumentVisibility();
  const propsWithDefaults: ReactPlayerProps = {
    autoPlay: true,
    playsInline: true,
    controls: true,
    ...otherProps,
    style: {
      width: "100%",
      height: "100%",
      ...style,
    },
    config: {
      youtube: { cc_load_policy: 1, fs: 0, ...config },
    },
  };

  useEffect(() => {
    if (documentState === "hidden") {
      playerRef?.current?.pause();
    }
  }, [documentState]);

  return <ReactPlayer ref={playerRef} {...propsWithDefaults} />;
};

export default YoutubePlayer;
