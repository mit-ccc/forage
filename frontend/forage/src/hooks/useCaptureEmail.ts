import { captureEmailAPI } from "@/api";
import { MUTATION_KEY } from "@/api/client";
import { useMutation } from "@tanstack/react-query";

/******************************************
 *
 * useCaptureEmail
 * - Mutation hook for capturing email signups.
 *
 ******************************************/

/**
 * Capture email
 */
export const useCaptureEmailMutation = () => {
  return useMutation({
    mutationKey: [MUTATION_KEY["email_capture"]],
    mutationFn: captureEmailAPI,
  });
};
