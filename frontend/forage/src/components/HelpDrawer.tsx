import { Drawer, Box, Typography, IconButton, Link, Container } from "@mui/material";
import KeyboardTabIcon from "@mui/icons-material/KeyboardTab";
import { UIContextAction, useUI } from "@/contexts/UIContext";
import { SimpleAccordion } from "@/components/SimpleAccordion";

/******************************************
 *
 * HelpDrawer
 * - Slide-out help drawer with onboarding content.
 *
 * TODO:
 * - IconButton on-dark variant
 *
 ******************************************/

const HelpDrawer = function () {
  const { state, dispatch } = useUI();

  const handleClose = () => {
    dispatch({ type: UIContextAction.CLOSE_HELP });
  };

  return (
    <Drawer
      anchor="left"
      open={state.isHelpOpen}
      onClose={handleClose}
      slotProps={{
        paper: {
          sx: {
            maxWidth: "lg",
            width: "100%",
            "&.MuiPaper-root": {
              position: "relative",
            },
          },
        },
      }}
      transitionDuration={{
        enter: 444,
        exit: 333,
      }}
    >
      <img
        height={300}
        src={`${import.meta.env.BASE_URL}assets/title.gif`}
        alt="Forage - Fora Retrieval-Augmented Generation search engine logo"
        className="title-image"
      />
      {/* TODO: IconButton on-dark variant */}
      <IconButton
        color="inherit"
        onClick={handleClose}
        sx={(theme) => ({
          position: "fixed",
          top: theme.spacing(4),
          right: theme.spacing(4),
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "white",
        })}
      >
        <KeyboardTabIcon sx={{ transform: "scaleX(-1)" }} />
      </IconButton>
      {/* Header */}
      <Box
        sx={{
          color: "text.opposite",
          bgcolor: "primary.dark",
          py: 10,
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h1" mb={1} color="text.opposite">
            What is Forage?
          </Typography>
          <Typography variant="subtitle2" gutterBottom mb={8}>
            (Fora Retrieval Augmented Generation)
          </Typography>
          <Typography variant="h3" mb={4} color="text.opposite">
            {" "}
            Forage is a search engine that lets you ask deeper questions of{" "}
            <Link
              color="background.paper"
              href="https://cortico.ai/"
              target="_blank"
              rel="noopener"
            >
              Cortico
            </Link>{" "}
            conversations than you ordinarily would with keyword search.{" "}
          </Typography>
        </Container>
      </Box>
      <Container
        maxWidth="md"
        sx={{
          mx: "auto",
          py: 10,
          pb: 30,
        }}
      >
        <Typography variant="h2" sx={{ mb: 2 }}>
          How does it work?
        </Typography>
        <Typography variant="body1" sx={{ mb: 4 }}>
          The system combines semantic search with large language models to help you explore Cortico
          conversations in more depth. Forage goes through four main stages when you ask a question:
        </Typography>
        <SimpleAccordion
          defaultExpandedIndex={[0, 1, 2, 3]}
          items={[
            {
              question: "1. Retrieval",
              answer: `When you submit a question, the system searches across your Cortico conversations to
            find those that are semantically similar to your question. This goes beyond keyword
            matching: the system looks for turns that are about the same ideas, even if they
            don't use the same words.`,
            },
            {
              question: "2. Selection",
              answer: `The most relevant conversation excerpts are listed on the left, ranked by relevance.
            From these, the top set is selected to serve as input to the analysis stage.`,
            },
            {
              question: "3. LLM-generated analysis",
              answer: `The selected conversation excerpts are then passed to a large language model, along with
            your original question and instructions on how to use the sources. The model generates
            an analysis that synthesizes information across multiple conversations and cites the
            specific conversation excerpts it relies on.`,
            },
            {
              question: "4. Re-ranking and presentation",
              answer: `Finally, the system uses the analysis itself to refine how results are presented.
            Conversation excerpts that are cited more often in the analysis are given greater
            prominence, helping surface the conversations that are most useful for answering your
            question—especially for broader or more abstract questions.`,
            },
          ]}
        />
      </Container>
    </Drawer>
  );
};

export { HelpDrawer };
