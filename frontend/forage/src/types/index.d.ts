/// <reference types="vite/client" />

declare module "*.svg?react" {
  import type * as React from "react";
  const ReactComponent: React.FC<React.SVGProps<SVGSVGElement>>;
  export default ReactComponent;
}

// Image Tools Preset
// https://github.com/JonasKruckenberg/imagetools/issues/160
declare module "*?" {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const image: Record<string, any>;
  export default image;
}

declare module "*?responsive" {
  const image: {
    img: {
      w: number;
      h: number;
      src: string;
    };
    sources: {
      avif: string;
      webp: string;
    };
  };
  export default image;
}
