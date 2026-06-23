import { CSS_VARS } from "@/styles";
import { ArrowBack as ArrowBackIcon } from "@mui/icons-material";
import { Box, Button, Container, Typography } from "@mui/material";
import { NavLink } from "react-router";

/******************************************
 *
 * NotFound
 * - 404 page for unknown routes.
 *
 ******************************************/

const NotFoundPage = function () {
  return (
    <Container maxWidth="sm" sx={{ m: "auto", pb: `var(${CSS_VARS.primaryNavHeight})` }}>
      <Box sx={{ textAlign: "center" }}>
        <Typography variant="h1">Page Not Found</Typography>
        <Typography variant="body1" color="text.secondary" mb={4}>
          {"The page you're looking for doesn't exist."}
        </Typography>
        <Button
          component={NavLink}
          to="/"
          variant="contained"
          color="primary"
          startIcon={<ArrowBackIcon />}
        >
          Back to Search
        </Button>
      </Box>
    </Container>
  );
};

export default NotFoundPage;
