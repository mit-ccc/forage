import { Container } from "@mui/material";
import Grid from "@mui/material/Grid";
import { useDisclosure, useHotkeys } from "@mantine/hooks";

/******************************************
 *
 * GridPreview
 * - Grid preview of media items.
 * - Not currently used
 *
 ******************************************/

const GridPreview = function () {
  const [opened, handlers] = useDisclosure(false);
  useHotkeys([["shift+G", handlers.toggle]]);

  return (
    <Container
      maxWidth="xl"
      sx={{
        position: "fixed",
        top: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "100vw",
        height: "100vh",
        zIndex: 100,
        pointerEvents: "none",
        display: opened ? "block" : "none",
      }}
    >
      <Grid
        sx={{
          width: "100%",
          height: "100%",
        }}
        container
      >
        {Array.from(Array(12), (e, i) => {
          return <Grid key={i} size={1} sx={{ background: "rgba(255,0,0,0.1)", height: "100%" }} />;
        })}
      </Grid>
    </Container>
  );
};

export { GridPreview };
