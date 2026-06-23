import type { DialogProps } from "@mui/material";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  IconButton,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import type { ReactNode } from "react";

interface SimpleDialogProps extends DialogProps {
  id: string;
  open: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  title?: string;
  descriptionId?: string;
  slotOverrides?: {
    title?: ReactNode;
    actions?: ReactNode;
  };
  confirmText?: string;
  cancelText?: string;
  withConfirm?: boolean;
  withCancel?: boolean;
  withCloseIcon?: boolean;
}

/**
 *
 */
const SimpleDialog = function ({
  open,
  onClose,
  onConfirm,
  title,
  descriptionId,
  confirmText = "Confirm",
  cancelText = "Cancel",
  withCancel,
  withConfirm,
  withCloseIcon = true,
  slotOverrides,
  children,
  ...otherProps
}: SimpleDialogProps) {
  const handleClose = () => {
    onClose();
  };

  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    handleClose();
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        aria-describedby={descriptionId}
        {...otherProps}
        sx={{ maxWidth: "100%" }}
        fullWidth
      >
        {
          <DialogTitle
            component={"div"}
            sx={(theme) => ({
              display: "flex",
              direction: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: { xs: theme.spacing(1), sm: theme.spacing(2) },
            })}
          >
            {slotOverrides?.title}
            {!slotOverrides?.title && title && (
              <Typography variant="h2" mb={0}>
                {title}
              </Typography>
            )}
            {withCloseIcon && (
              <IconButton
                sx={{
                  border: 1,
                  borderColor: "divider",
                }}
                aria-label="Close"
                onClick={handleClose}
              >
                <CloseIcon />
              </IconButton>
            )}
          </DialogTitle>
        }
        {children && (
          <DialogContent dividers>
            {typeof children === "string" ? (
              <Typography variant="body2" id={descriptionId}>
                {children}
              </Typography>
            ) : (
              children
            )}
          </DialogContent>
        )}
        {slotOverrides?.actions ? (
          <DialogActions sx={{ mx: { xs: 1, sm: 2 }, my: 1 }}>
            {slotOverrides.actions}
          </DialogActions>
        ) : (
          (withCancel || withConfirm) && (
            <DialogActions sx={{ mx: { xs: 1, sm: 2 }, my: 1 }}>
              {withCancel && <Button onClick={handleClose}>{cancelText}</Button>}
              {withConfirm && (
                <Button variant="contained" onClick={handleConfirm}>
                  {confirmText}
                </Button>
              )}
            </DialogActions>
          )
        )}
      </Dialog>
    </>
  );
};

export { SimpleDialog };
