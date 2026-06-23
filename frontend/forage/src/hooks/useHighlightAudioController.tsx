"use client";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { HighlightAudioController } from "@/controllers/HighlightAudioController";

type HighlightAudioControllerControls = Pick<
  HighlightAudioController,
  "play" | "pause" | "mute" | "unmute" | "setCurrentTime" | "attachIframe" | "detachIframe"
>;

/**************************************************************
 *
 * useHighlightAudioController
 * - Hook to render and sync controller state
 *
 ***************************************************************/

export function useHighlightAudioController(highlightId: string) {
  if (typeof highlightId !== "string")
    throw new Error("Called useHighlightAudioController without highlightId");

  const controller = useMemo(
    () => new HighlightAudioController({ highlightId, preload: false }),
    [highlightId],
  );

  useEffect(() => {
    return () => {
      controller.detachIframe();
    };
  }, [controller]);

  const state = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot,
  );

  return {
    ...state,
    ...getHighlightAudioControllerControls(controller),
  };
}

export function getHighlightAudioControllerControls(
  controller: HighlightAudioController,
): HighlightAudioControllerControls {
  return {
    play: controller.play,
    pause: controller.pause,
    mute: controller.mute,
    unmute: controller.unmute,
    setCurrentTime: controller.setCurrentTime,
    attachIframe: controller.attachIframe,
    detachIframe: controller.detachIframe,
  };
}
