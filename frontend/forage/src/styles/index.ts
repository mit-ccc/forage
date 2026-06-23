import { keyframes } from "@emotion/react";

/**
 *
 */
export const CSS_VARS = {
  primaryNavHeight: "--primary-nav-height",
} as const;

/**
 *
 */
export const slideRight = keyframes`
  0% {
    opacity: 0;
    left: 0%;
    transform: translateX(0);
  }
  10% {
    opacity: 1;
    left: 0%;
    transform: translateX(0);
  }
  90% {
    opacity: 1;
    left: 100%;
    transform: translateX(-100%);
  }
  100% {
    left: 100%;
    transform: translateX(-100%);
    opacity: 0;
  }
`;
