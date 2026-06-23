import { Container, Grid, Typography } from "@mui/material";
import placeholder from "@/assets/placeholder.jpg";
import type { PropsWithChildren, ReactElement } from "react";
import { CSS_VARS } from "@/styles";

/******************************************
 *
 * GenericPage
 * - Generic page layout with title and optional imagery.
 *
 ******************************************/

interface GenericPageLayoutProps extends PropsWithChildren {
  title?: string | ReactElement;
  img?: { src?: string };
}

/**
 *
 */
export const GenericPageLayout = function ({ title, img, children }: GenericPageLayoutProps) {
  const titleContent =
    typeof title === "string" ? (
      <>
        <Typography variant="h1" gutterBottom>
          {title}
        </Typography>
        {img?.src && <img width="100%" src={img?.src ?? placeholder} />}
      </>
    ) : (
      title
    );

  return (
    <Container
      sx={{ pt: { xs: 6, sm: 8, md: 10, lg: 14 }, pb: { xs: 12, sm: 14, md: 16, lg: 18 } }}
      maxWidth="xl"
    >
      <Grid
        spacing={{ xs: 4, xl: 2 }}
        sx={{ alignItems: "flex-start", justifyContent: "center" }}
        container
      >
        <Grid
          size={{ lg: 5, xl: 5 }}
          sx={(theme) => ({
            position: { lg: "sticky" },
            top: `calc(var(${CSS_VARS.primaryNavHeight}) + ${theme.spacing(4)})`,
          })}
          maxWidth={"md"}
        >
          {titleContent}
        </Grid>
        <Grid size={{ lg: 6, xl: 6 }} offset={{ lg: 1, xl: 1 }} mt={{ md: 2 }} maxWidth={"md"}>
          {children}
        </Grid>
      </Grid>
    </Container>
  );
};
