import { useEffect, useRef, useState } from "react";

/******************************************
 *
 * useImage
 * - Image loading helpers for responsive assets.
 *
 ******************************************/

export function useImageLoad() {
  const ref = useRef<HTMLImageElement>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [isErrored, setIsErrored] = useState<boolean>(false);
  const startedWatching = useRef<boolean>(false);

  function setLoad() {
    setIsLoaded(true);
  }
  function setError() {
    setIsErrored(true);
  }

  useEffect(() => {
    const watchLoading = (img: HTMLImageElement) => {
      if (img.complete) {
        if (img.naturalWidth > 0) {
          setLoad();
        } else {
          setError();
        }
      }
      img?.addEventListener("load", setLoad, {
        once: true,
      });
      img?.addEventListener("error", setError, {
        once: true,
      });
      return () => {
        img?.removeEventListener("load", setLoad);
        img?.removeEventListener("error", setError);
      };
    };

    if (ref && ref.current && !startedWatching.current) {
      watchLoading(ref.current);
    }
  }, [ref, startedWatching]);

  return { imageRef: ref, isLoaded, isErrored };
}
