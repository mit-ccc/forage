import { type Player as PlayerjsPlayer } from "player.js";
import type { CommandMap } from "./CommandQueueController";
import { CommandQueueController } from "./CommandQueueController";
import type { RefObject } from "react";
import type { CorticoIframeEmbed } from "@/types/cortico";
import { encodeLvnEmbedUrl } from "@/utils/cortico";
import playerjs from "@/utils/customPlayerjs";

/**************************************************************
 *
 * HighlightAudioController:
 * Wraps Cortico Iframe player. Allows react-based control of Iframe player
 *
 * Notes:
 * - playerjs unable to report errors. Currently errors are caught when attempting to get duration
 *
 * Known Bugs:
 * - There is a known memory leak with the Cortico side implementation of playerjs spec. Repeated messages to iframe cause
 *   inifinitely scaling responses. This is currently being investigated by Cortico team as of 10/01/25
 * - There is an issue where the iframe embed sends a 'ready' event before it is ready to play. Calling play then does nothing.
 *  Has not been communicated to Cortico yet as may be an internal issue.
 *
 * Enhancement:
 * - Debounce events to prevent fast clicking
 *
 ***************************************************************/

export interface HighlightAudioControllerOpts {
  readonly highlightId: string;
  preload: boolean;
}

export interface HighlightAudioControllerState {
  isReady: boolean;
  isPlaying: boolean;
  awaitingPlayOrPause: boolean;
  isMuted: boolean;
  isLoop: boolean;
  currentTime: number;
  seekingTime: number | null;
  duration: number;
  progress: number;
  volume: number;
  hasPlayed: boolean;
  hasEnded: boolean;
  error: Error | null;
}

const initialState: HighlightAudioControllerState = {
  isReady: false,
  isPlaying: false,
  awaitingPlayOrPause: false,
  isMuted: false,
  isLoop: false,
  seekingTime: null,
  currentTime: 0,
  duration: 0,
  progress: 0,
  volume: 100,
  hasPlayed: false,
  hasEnded: false,
  error: null,
};

interface QueueableCommands extends CommandMap {
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  setCurrentTime: (time: number) => void;
  mute: () => void;
  unmute: () => void;
  setVolume: (volume: number) => void;
  setLoop: (isLoop: boolean) => void;
}

export class HighlightAudioController {
  readonly highlightId: string;
  private iframe: HTMLIFrameElement | null = null;
  player: PlayerjsPlayer | null = null;
  private state: HighlightAudioControllerState = initialState;
  private onPlayCallbacks: (() => void)[] = [];
  private onPauseCallbacks: (() => void)[] = [];
  private onEndedCallbacks: (() => void)[] = [];
  private onTimeupdateCallbacks: ((opts: { seconds: number; duration: number }) => void)[] = [];
  private onProgressCallbacks: ((p: number) => void)[] = [];
  private onErrorCallbacks: ((e: ReturnType<typeof Error>) => void)[] = [];
  private uid: string;
  private subscribers = new Set<() => void>();
  private getAudioDurationPromise: Promise<number> | undefined;
  private commandQueue: CommandQueueController<QueueableCommands>;

  /**
   * Preload
   */
  constructor(opts: HighlightAudioControllerOpts) {
    const { highlightId } = opts;
    if (typeof highlightId !== "string")
      throw new Error("Tried to instantiate audio controller without highlight id");
    this.uid = Date.now() + "";
    this.highlightId = highlightId;
    this.commandQueue = new CommandQueueController({
      commands: {
        play: this.play,
        pause: this.pause,
        togglePlay: this.togglePlay,
        setCurrentTime: this.setCurrentTime,
        mute: this.mute,
        unmute: this.unmute,
        setVolume: this.setVolume,
        setLoop: this.setLoop,
      },
      commandsNegateDuplicates: [
        "play",
        "pause",
        "setCurrentTime",
        "mute",
        "unmute",
        "setLoop",
        "setVolume",
      ],
      commandsNegateSequence: [
        ["pause", "play"],
        ["togglePlay", "togglePlay"],
        ["mute", "unmute"],
        ["unmute", "mute"],
      ],
    });
  }

  setOnPlay = (cb: () => void) => this.onPlayCallbacks.push(cb);
  setOnPause = (cb: () => void) => this.onPauseCallbacks.push(cb);
  setOnEnded = (cb: () => void) => this.onEndedCallbacks.push(cb);
  setOnTimeupdate = (cb: (opts: { seconds: number; duration: number }) => void) =>
    this.onTimeupdateCallbacks.push(cb);
  setOnProgress = (cb: (p: number) => void) => this.onProgressCallbacks.push(cb);
  setOnError = (cb: (e: ReturnType<typeof Error>) => void) => this.onErrorCallbacks.push(cb);
  clearOnPlay = () => (this.onPlayCallbacks = []);
  clearOnPause = () => (this.onPauseCallbacks = []);
  clearOnEnded = () => (this.onEndedCallbacks = []);
  clearOnTimeupdate = () => (this.onTimeupdateCallbacks = []);
  clearOnProgress = () => (this.onProgressCallbacks = []);
  clearOnError = () => (this.onErrorCallbacks = []);

  /**
   * Required to load. Must attach iframe to component.
   */
  attachIframe = async (
    iframeContainerRef: RefObject<HTMLDivElement | null>,
    iframeEmbedOptions: CorticoIframeEmbed.Options,
  ) => {
    // console.log("-------------------------------------------------------");
    // console.log("attach iframe ", this.highlightId, this.commandQueue);

    if (!iframeContainerRef.current) {
      console.warn("Failed to run usePlayerjsWrapper Hook. Missing container element");
      return;
    }
    if (this.iframe) {
      console.warn("Duplicate iframes");
      return;
    }

    // Set a new UID each time we render
    this.uid = Date.now() + "";

    // Cleanup old iframe if re-rendered
    iframeContainerRef.current.innerHTML = "";

    // Manually append iframe to prevent race condition with load event
    const iframeEl = document.createElement("iframe");
    this.iframe = iframeEl;
    iframeEl.allow = "autoplay";
    iframeEl.src = encodeLvnEmbedUrl(this.highlightId, iframeEmbedOptions, this.uid);
    console.log("Attach Iframe Src", this.highlightId);

    // // Async load audio duration
    // this.getAudioDuration(this.highlightId);

    try {
      this.player = new playerjs.Player(iframeEl) as unknown as PlayerjsPlayer;

      // Catch iframe errors
      iframeEl.onerror = (e: Event | string) => console.log("ERROR", e);
      iframeEl.addEventListener("error", (e: Event) => console.log("ERROR", e));

      // Handle bug with iframe load race condition
      let resolveIframeLoadPromise: (value: void | PromiseLike<void>) => void;
      const iframeLoadPromise = new Promise<void>((resolve, _reject) => {
        resolveIframeLoadPromise = resolve;
        iframeEl.onload = () => {
          resolve();
        };
      });

      // Append iframe to body
      iframeContainerRef.current.append(iframeEl);

      this.player.on("play", () => {
        if (resolveIframeLoadPromise) {
          resolveIframeLoadPromise();
        }
        this.updateState({ isPlaying: true, hasEnded: false, awaitingPlayOrPause: false });
        if (!this.state.hasPlayed) this.updateState({ hasPlayed: true });
        this.onPlayCallbacks.forEach((cb) => cb());
      });
      this.player.on("pause", () => {
        this.updateState({ isPlaying: false, awaitingPlayOrPause: false });
        this.onPauseCallbacks.forEach((cb) => cb());
      });
      this.player.on("ended", () => {
        this.onEndedCallbacks.forEach((cb) => cb());
        this.updateState({ hasEnded: true, isPlaying: false });
      });
      this.player.on(
        "timeupdate",
        ({ seconds, duration }: { seconds: number; duration: number }) => {
          if (this.state.seekingTime) {
            if (!this.state.isPlaying) this.play();
            this.updateState({ seekingTime: null });
          }
          this.onTimeupdateCallbacks.forEach((cb) => cb({ seconds, duration }));
          this.updateState({ currentTime: seconds });
        },
      );
      this.player.on("progress", ({ percent }: { percent: number }) => {
        this.onProgressCallbacks.forEach((cb) => cb(percent));
        this.updateState({ progress: percent });
      });
      this.player.on("error", (err: unknown) => {
        console.log("error ", err);
        this.setError(typeof err === "string" ? err : "Unknown error", err);
      });

      const playerReadyPromise = new Promise((resolve, _reject) => {
        this?.player?.on("ready", resolve);
      });

      await Promise.all([iframeLoadPromise, playerReadyPromise]).then(() => {
        this.updateState({ isReady: true });
        this.player?.getMuted((muted) => this.updateState({ isMuted: muted }));
        this.player?.getLoop((l) => this.updateState({ isLoop: l }));
        this.player?.getVolume((v) => this.updateState({ volume: v }));
        this.commandQueue.execute();
      });
    } catch (err) {
      console.error("This iframe is not compatible with playerjs");
      this.setError(typeof err === "string" ? err : "Unknown error", err);
    }
  };

  /**
   *
   */
  detachIframe = () => {
    // console.log("detach iframe ", this.highlightId, this.commandQueue);
    this?.player?.off("ready");
    this.iframe = null;
    this.player = null;
    this.resetState();
  };

  /**
   *
   */
  private updateState(updates: Partial<HighlightAudioControllerState>) {
    this.state = { ...this.state, ...updates };
    if (updates.error) console.log(updates.error);
    this.emit();
  }

  private resetState() {
    this.commandQueue.clear();
    const { duration: _duration, ...otherInitialState } = initialState;
    this.updateState(otherInitialState);
  }

  /**
   * Used for React useSyncExternalStore
   */
  subscribe = (cb: () => void) => {
    this.subscribers.add(cb);
    return () => this.subscribers.delete(cb);
  };

  /**
   * Used for React useSyncExternalStore
   */
  private emit() {
    this.subscribers.forEach((cb) => cb());
  }

  /**
   * Used for React useSyncExternalStore
   */
  getSnapshot = () => this.state;

  /**
   *
   */
  play: QueueableCommands["play"] = () => {
    if (this.state.isReady) {
      try {
        // console.log("try play ready ", this.highlightId, this.commandQueue);
        // Adding a delay to try and resolve play-pause timeout issues
        setTimeout(() => {
          this.player?.play();
          this.updateState({ awaitingPlayOrPause: true });
          // console.log(this.player);
        }, 600);
      } catch (e) {
        console.warn(e);
      }
    } else {
      // console.log("try play queue ", this.highlightId, this.commandQueue);
      this.commandQueue.queue("play");
    }
  };

  /**
   *
   */
  pause: QueueableCommands["pause"] = () => {
    if (this.state.isReady) {
      try {
        // if (this.state.awaitingPlayOrPause) return;
        this.player?.pause();
        this.updateState({ awaitingPlayOrPause: true });
      } catch (e) {
        console.warn(e);
      }
    } else this.commandQueue.queue("pause");
  };

  /**
   *
   */
  togglePlay: QueueableCommands["togglePlay"] = () => {
    if (this.state.isReady) {
      try {
        if (this.state.awaitingPlayOrPause) return;
        if (this.state.isPlaying) this.player?.pause();
        else this.player?.play();
        this.updateState({ awaitingPlayOrPause: true });
      } catch (e) {
        console.warn(e);
      }
    } else this.commandQueue.queue("togglePlay");
  };

  /**
   *
   */
  mute: QueueableCommands["mute"] = () => {
    if (this.state.isReady) {
      try {
        if (!this.state.isMuted) {
          this.player?.mute();
          this.updateState({ isMuted: true });
        }
      } catch (e) {
        console.warn(e);
      }
    } else this.commandQueue.queue("mute");
  };

  /**
   *
   */
  unmute: QueueableCommands["unmute"] = () => {
    if (this.state.isReady) {
      try {
        if (this.state.isMuted) {
          this.player?.unmute();
          this.updateState({ isMuted: false });
        }
      } catch (e) {
        console.warn(e);
      }
    } else this.commandQueue.queue("unmute");
  };

  /**
   *
   */
  setCurrentTime: QueueableCommands["setCurrentTime"] = (time: number) => {
    if (this.state.seekingTime) return;
    if (!this.state.hasPlayed) {
      // Set current time won't fire until the player has been played once.
      this.play();
    }
    if (this.state.isReady) {
      try {
        this.updateState({ seekingTime: time });
        this.player?.setCurrentTime(time);
      } catch (e) {
        console.warn(e);
      }
    } else this.commandQueue.queue("setCurrentTime", time);
  };

  /**
   *
   */
  setVolume: QueueableCommands["setVolume"] = (volume: number) => {
    if (this.state.isReady) {
      try {
        this.player?.setVolume(volume);
        this.updateState({ volume });
      } catch (e) {
        console.warn(e);
      }
    } else this.commandQueue.queue("setVolume", volume);
  };

  /**
   *
   */
  setLoop: QueueableCommands["setLoop"] = (loop: boolean) => {
    if (this.state.isReady) {
      try {
        this.player?.setLoop(loop);
        this.updateState({ isLoop: loop });
      } catch (e) {
        console.warn(e);
      }
    } else this.commandQueue.queue("setLoop", loop);
  };

  /**
   *
   */
  private setError(message: string, _rawError?: Error | unknown | null) {
    const customError = new Error(message);
    this.onErrorCallbacks.forEach((cb) => cb(customError));
    this.updateState({ error: customError });
  }

  /**
   * If missing audio duration, manually fetch audio duration.
   * Iframe Embed get duration doesn't work until after the audio has started playing.
   */
  // private getAudioDuration = (highlightId: string) => {
  //   if (this.getAudioDurationPromise) return this.getAudioDurationPromise;
  //   if (typeof this.state.duration === "number" && this.state.duration > 0) return;
  //   if (typeof window === "undefined" || !window.Audio) return;
  //   const audio = new Audio(`https://embed.lvn.org/highlight/${highlightId}/play`);
  //   audio.preload = "auto";
  //   audio.volume = 0;
  //   this.getAudioDurationPromise = new Promise((resolve, reject) => {
  //     audio.addEventListener(
  //       "loadedmetadata",
  //       async () => {
  //         this.updateState({
  //           duration: audio.duration,
  //         });
  //         resolve(audio.duration);
  //       },
  //       { once: true },
  //     );
  //     audio.addEventListener("error", (e) => {
  //       reject(e);
  //     });
  //   });
  //   return this.getAudioDurationPromise.catch((e) => {
  //     console.warn("Audio: load error", e, this.highlightId);
  //     this.setError("Audio load error", e);
  //   });
  // };
}
