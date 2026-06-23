import { Button, Link, Stack, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { SimpleDialog } from "@/components/SimpleDialog";
import { useAuth } from "@/hooks/useAuth";
import { useUserLocalStorage } from "@/hooks/useLocalStorage";
import { localStorageKey } from "@/constants";
import { EmailCaptureForm } from "./EmailCaptureForm";

/******************************************
 *
 * EmailCaptureDialog
 * - Modal dialog to capture email signups.
 *
 * TODO:
 * - A duplicate email returns a 500 error. Talk to Ali
 * - Consolidate local storage logic to single consistent hook and key
 *
 ******************************************/

const EmailCaptureDialog = function () {
  const { user, username, loading } = useAuth();
  const isAuthenticated = !!user;
  const [showEmailCaptureDialog, setShowEmailCaptureDialog] = useState<boolean>(false);
  const [emailCaptureDismissed, setEmailCaptureDismissed] = useUserLocalStorage<boolean>(
    username,
    localStorageKey("email-capture-dismissed"),
    false,
  );
  const showDialog = !emailCaptureDismissed && showEmailCaptureDialog;
  const handleDialogClose = () => setEmailCaptureDismissed(true);
  const { setShowLoginDialog } = useAuth();

  /**
   *
   */
  useEffect(() => {
    if (isAuthenticated || loading) return;
    setShowEmailCaptureDialog(true);
  }, [isAuthenticated, loading]);

  return (
    <SimpleDialog
      id="email-capture-dialog"
      open={showDialog}
      onClose={handleDialogClose}
      title={"Register"}
      withConfirm={true}
      confirmText="Submit"
      slotOverrides={{
        actions: (
          <Stack direction={"row"} spacing={2} sx={{ alignItems: "center" }}>
            <Typography variant="body2" mt={2}>
              Already have a{" "}
              <Link href="https://accounts.cortico.ai/" target="_blank" rel="noopener noreferrer">
                Cortico
              </Link>{" "}
              account?
            </Typography>
            <Button
              variant="outlined"
              onClick={() => {
                setShowLoginDialog(true);
                handleDialogClose();
              }}
            >
              Login
            </Button>
          </Stack>
        ),
      }}
    >
      <>
        <Typography variant="body1" gutterBottom>
          Please enter your email to use Forage
        </Typography>
        <EmailCaptureForm
          name="email-capture"
          id="dialog-email-capture"
          aria-labelledby="dialog-email-capture-title"
          aria-describedby="dialog-email-capture-description"
          onSuccess={handleDialogClose}
        />
      </>
    </SimpleDialog>
  );
};

export { EmailCaptureDialog };
