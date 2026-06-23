import { useState, type FormHTMLAttributes } from "react";
import { useCaptureEmailMutation } from "@/hooks/useCaptureEmail";
import { hasEmailValidationError } from "@/utils";
import { Button, Stack, TextField, Typography } from "@mui/material";

/******************************************
 *
 * EmailCaptureForm
 * - Inline form to capture email signups.
 *
 ******************************************/

export const EmailCaptureForm = function (
  props: FormHTMLAttributes<HTMLFormElement> & {
    onSuccess?: () => void;
  },
) {
  const { onSuccess, ...otherProps } = props;
  const [email, setEmail] = useState<string>("");
  const mutation = useCaptureEmailMutation();
  const isEmailValid = !hasEmailValidationError(email);

  const handleSubmit = async (e) => {
    e.preventDefault();
    mutation.mutate(
      { email },
      {
        onSuccess,
      },
    );
  };

  return (
    <form {...otherProps} onSubmit={handleSubmit}>
      <Stack direction={{ sm: "row" }} spacing={1} sx={{ alignItems: "flex-start", mb: 1 }}>
        <TextField
          required
          margin="normal"
          label="Email Address"
          type="email"
          autoComplete="email"
          fullWidth
          variant="outlined"
          value={email}
          error={mutation.isError}
          disabled={mutation.isSuccess || mutation.isPending}
          onChange={(e) => {
            setEmail(e.target.value);
            if (mutation.error) mutation.reset();
          }}
          helperText={mutation.error?.message}
          slotProps={{
            inputLabel: {
              required: false,
            },
          }}
        />
        <Button
          color="primary"
          loading={mutation.isPending}
          onClick={() => mutation.mutate({ email })}
          variant={isEmailValid || mutation.isSuccess ? "contained" : "outlined"}
          disabled={mutation.isPending || mutation.isError}
          sx={{
            pointerEvents: mutation.isSuccess ? "none" : "auto",
            opacity: mutation.isSuccess ? 0.8 : 1,
          }}
          disableElevation
        >
          {mutation.isSuccess ? "Success" : "Submit"}
        </Button>
      </Stack>
      <Typography variant="body2" color="primary">
        {mutation.isSuccess ? (
          "Success. We've recieved your email."
        ) : (
          <>
            <wbr />
          </>
        )}
      </Typography>
    </form>
  );
};
