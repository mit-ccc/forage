import type React from "react";
import { useState } from "react";
import { Box, TextField, Button, Typography, Alert } from "@mui/material";
import { useMutation } from "@tanstack/react-query";

/******************************************
 *
 * ContactForm
 * - Contact form for user inquiries.
 *
 * TODO:
 * - Wire up to backend
 *
 ******************************************/

interface FormData {
  fullName: string;
  email: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormData, string>>;

/**
 * TODO: Replace with api call
 */
async function submitContactForm(data: FormData): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  console.log("Form submitted:", data);
}

/**
 *
 */
export const ContactForm = function () {
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    message: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const mutation = useMutation({
    mutationFn: submitContactForm,
    onSuccess: () => {
      setSubmitted(true);
      setErrors({});
      setFormData({
        fullName: "",
        email: "",
        message: "",
      });
    },
  });

  const validate = (): FormErrors => {
    const newErrors: FormErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full Name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    }

    return newErrors;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    mutation.mutate(formData);
  };

  return (
    <Box>
      <Typography variant="h3" gutterBottom>
        Contact Us
      </Typography>

      {submitted && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Your message has been sent successfully!
        </Alert>
      )}

      {mutation.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to submit the form. Please try again.
        </Alert>
      )}

      <Box component="form" noValidate onSubmit={handleSubmit}>
        <TextField
          fullWidth
          label="Full Name"
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          margin="normal"
          error={!!errors.fullName}
          helperText={errors.fullName}
        />

        <TextField
          fullWidth
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          margin="normal"
          error={!!errors.email}
          helperText={errors.email}
        />

        <TextField
          fullWidth
          label="Message"
          name="message"
          multiline
          rows={4}
          value={formData.message}
          onChange={handleChange}
          margin="normal"
          error={!!errors.message}
          helperText={errors.message}
        />

        <Button
          type="submit"
          variant="contained"
          fullWidth
          sx={{ mt: 2 }}
          disabled={mutation.isPending}
        >
          {mutation.isPending ? "Submitting..." : "Submit"}
        </Button>
      </Box>
    </Box>
  );
};
