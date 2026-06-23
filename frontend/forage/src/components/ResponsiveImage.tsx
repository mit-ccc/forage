import { useImageLoad } from "@/hooks/useImage";
import { muiImageSizes, type MuiBreakpointSizesMap } from "@/utils/image";
import type { SxProps } from "@mui/material";
import { Box } from "@mui/material";
import type { ImgHTMLAttributes } from "react";

/******************************************
 *
 * ResponsiveImage
 * - Responsive image wrapper with sizing support.
 *
 ******************************************/

export type ResponsiveImageProps = {
  src: string;
  sources?: {
    avif: string;
    webp: string;
  };
  alt: string;
  width?: number;
  height?: number;
  sizes?: HTMLImageElement["sizes"] | MuiBreakpointSizesMap;
  loading?: HTMLImageElement["loading"];
  fill?: boolean;
  fadeIn?: boolean;
  sx?: SxProps;
} & Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "sizes" | "loading">;

/**
 *
 */
export const ResponsiveImage = function ({
  src,
  alt,
  width,
  height,
  sources,
  sizes = "80vw",
  loading = "lazy",
  fill = false,
  fadeIn = true,
  style,
  className,
  sx,
  ...otherProps
}: ResponsiveImageProps) {
  const computedSizes = typeof sizes === "string" ? sizes : muiImageSizes(sizes);
  const { imageRef, isLoaded, isErrored } = useImageLoad();
  const classNames: string = [
    className,
    fadeIn ? "--fade-in" : undefined,
    isLoaded ? "--loaded" : undefined,
    isErrored ? "--errored" : undefined,
  ].join(" ");
  return (
    <Box
      sx={[
        {
          bgcolor: "text.secondary",
          aspectRatio: fill || !(height && width) ? undefined : height / width,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <picture>
        {sources && sources.webp && <source srcSet={sources.webp} type={"image/webp"} />}
        {sources && sources.avif && <source srcSet={sources.avif} type={"image/avif"} />}
        <img
          ref={imageRef}
          className={classNames}
          src={src}
          alt={alt}
          width={!fill ? width : undefined}
          height={!fill ? height : undefined}
          sizes={computedSizes}
          loading={loading}
          style={{
            width: fill ? "100%" : "100%",
            height: fill ? "100%" : "auto",
            objectFit: fill ? "cover" : "contain",
            display: fill ? "block" : undefined,
            ...style,
          }}
          {...otherProps}
        />
      </picture>
    </Box>
  );
};
