import type * as React from "react";
import Button from "@mui/material/Button";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Dialog from "@mui/material/Dialog";

/******************************************
 *
 * ConfirmationDialog
 * - Reusable confirmation dialog.
 *
 ******************************************/

export interface ConfirmationDialogProps {
  title: string;
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  children: React.ReactNode;
}

/**
 *
 */
export const ConfirmationDialog = function (props: ConfirmationDialogProps) {
  const { title, onCancel, onConfirm, open, children, ...other } = props;

  return (
    <Dialog sx={{ "& .MuiDialog-paper": { width: "80%" } }} maxWidth="xs" open={open} {...other}>
      <DialogTitle variant="subtitle2">{title}</DialogTitle>
      <DialogContent>{children}</DialogContent>
      <DialogActions>
        <Button autoFocus onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={onConfirm}>Confirm</Button>
      </DialogActions>
    </Dialog>
  );
};
