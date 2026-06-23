import { Box, Button, Container, Grid, Link, Paper, Stack, Typography } from "@mui/material";
import { ROUTES } from "@/routes";
import { NavLink, useLocation } from "react-router";
import CCCLogo from "@/assets/svgs/ccc-logo.svg?react";
import ForageLogo from "@/assets/svgs/forage-logo.svg?react";
import {
  Instagram as InstagramIcon,
  LinkedIn as LinkedInIcon,
  X as XIcon,
  YouTube as YouTubeIcon,
} from "@mui/icons-material";
import { SITE_DATA } from "@/constants";
import { SimpleDialog } from "@/components/SimpleDialog";
import { useDisclosure } from "@mantine/hooks";
import { EmailCaptureForm } from "@/components/EmailCaptureForm";

/******************************************
 *
 * Footer
 * - Site footer with navigation links and contact/bug report.
 *
 * TODO:
 * - Unspecified
 *
 ******************************************/

/**
 * Footer component that displays links to terms of service and feedback form.
 *
 * @returns {JSX.Element} The footer with external links
 */
const Footer = function () {
  const [showBugModal, setBugModalState] = useDisclosure();
  const location = useLocation();
  return (
    <Paper
      component="footer"
      sx={{
        borderTop: 1,
        borderColor: "divider",
        overflow: "hidden",
        pt: { xs: 14, md: 16 },
        pb: 4,
      }}
      elevation={0}
      square
    >
      <Container maxWidth="xl">
        <Grid container>
          <Grid size={{ xs: 12, sm: 6, md: 3 }} sx={{ mb: 1 }}>
            <Link
              component={NavLink}
              to="/"
              aria-label="Back to Search"
              sx={{ display: "inline-block", width: { xs: 140, md: 160 }, mb: 1 }}
              onClick={() => {
                if (location.pathname === "/") {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
            >
              <ForageLogo style={{ width: "100%", height: "unset" }} />
            </Link>
          </Grid>
          <Grid
            size={{ xs: 12, sm: 6, md: 4 }}
            sx={{
              pb: { xs: 6 },
              mb: { xs: 6 },
              borderBottom: { xs: 1, sm: 0 },
              borderColor: { xs: "divider" },
            }}
          >
            <Stack
              spacing={{ xs: 2, sm: 1 }}
              component={"nav"}
              direction={{ xs: "row", md: "column" }}
              flexWrap={"wrap"}
              useFlexGap
              sx={{
                alignItems: "flex-start",
              }}
            >
              <Button to={ROUTES.about.path} component={NavLink} prefetch="intent">
                {ROUTES.about.name}
              </Button>
              <Button to={ROUTES.contact.path} component={NavLink} prefetch="intent">
                {ROUTES.contact.name}
              </Button>
              <Button to={ROUTES.terms.path} component={NavLink} prefetch="intent">
                {ROUTES.terms.name}
              </Button>
              <Button onClick={setBugModalState.open}>Report a Bug</Button>
              <SimpleDialog
                id="bug-report-dialog"
                open={showBugModal}
                onClose={setBugModalState.close}
                title="Report a Bug"
                maxWidth="sm"
              >
                To report a bug please send a message with your device type{" "}
                <code>(eg. Macbook Air)</code>, your browser <code>(eg. Chrome, Safari)</code> and
                what action caused the bug to{" "}
                <Link href="mailto:help@cortico.ai?subject=Forage%20Bug%20Report">
                  help@cortico.ai
                </Link>
              </SimpleDialog>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 5, xl: 4 }}>
            <Typography variant="h5" gutterBottom>
              Keep up to date with Forage improvements
            </Typography>
            <Typography variant="body2" sx={{ mb: { xs: 1, md: 2 } }}>
              Sign up for our newsletter
            </Typography>
            <EmailCaptureForm
              name="email-capture"
              id="footer-email-capture"
              aria-labelledby="footer-email-capture-title"
              aria-describedby="footer-email-capture-description"
            />
          </Grid>
        </Grid>
      </Container>
      <Container color="text.secondary" maxWidth="xl">
        <Grid
          sx={{
            pb: 2,
            pt: { xs: 6, sm: 4 },
          }}
          container
        >
          <Grid
            size={{ md: 7 }}
            sx={{
              flexDirection: { xs: "column", sm: "row" },
              display: "flex",
              gap: 1,
              mb: { xs: 4, sm: 0 },
            }}
          >
            <Box sx={{ flexShrink: 0, width: 80, mr: 2, mt: 0.5, mb: { xs: 0.5, sm: 0 } }}>
              <ForageLogo width="100%" />
            </Box>
            <Typography variant="caption" maxWidth="sm">
              <Link href="mailto:TODO">Contact us</Link> with questions and ideas.
            </Typography>
          </Grid>
          <Grid
            size={{ xs: 12, md: 4 }}
            offset={{ lg: 0 }}
            sx={{
              display: "flex",
              gap: 2,
              alignItems: { xs: "flex-end", md: "flex-start" },
            }}
          >
            <Link
              href={SITE_DATA.ccc_website}
              sx={{
                mt: -0.5,
                color: "inherit",
                flexShrink: 0,
                width: 160,
                display: "flex",
              }}
            >
              <CCCLogo width="100%" />
            </Link>
            <Link
              color="inherit"
              aria-label="Instagram"
              href={SITE_DATA.instagram}
              rel="noopener"
              display={"flex"}
            >
              <InstagramIcon />
            </Link>
            <Link
              color="inherit"
              aria-label="Twitter"
              href={SITE_DATA.twitter}
              rel="noopener"
              display={"flex"}
            >
              <XIcon />
            </Link>
            <Link
              color="inherit"
              aria-label="YouTube"
              href={SITE_DATA.youtube}
              rel="noopener"
              display={"flex"}
            >
              <YouTubeIcon />
            </Link>
            <Link
              color="inherit"
              aria-label="LinkedIn"
              href={SITE_DATA.linkedin}
              rel="noopener"
              display={"flex"}
            >
              <LinkedInIcon />
            </Link>
          </Grid>
        </Grid>
      </Container>
    </Paper>
  );
};

export { Footer };
