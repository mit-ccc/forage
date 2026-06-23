import {
  Box,
  Divider,
  Link,
  List,
  ListItem,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import { Description } from "@mui/icons-material";
import { GenericPageLayout } from "@/layouts/GenericPage";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import titleImage from "@/assets/images/title.gif";
import { SimpleAccordion } from "@/components/SimpleAccordion";

/******************************************
 *
 * About
 * - About page with Forage overview and research details.
 *
 ******************************************/

/**
 *
 */
const AboutPage = function () {
  return (
    <GenericPageLayout
      title={
        <>
          <Typography variant="h1" mb={2}>
            About Forage
          </Typography>
          <ResponsiveImage
            src={titleImage}
            sx={{ aspectRatio: 2 }}
            style={{ objectFit: "cover" }}
            alt="Forage - Fora Retrieval-Augmented Generation search engine logo"
            fill
          />
        </>
      }
    >
      <>
        <Box component="section" mb={8}>
          <Typography component="h2" variant="h2" mb={4}>
            Making a search engine for listening.
          </Typography>
          <Typography variant="body1" mb={2}>
            Forage is a research prototype developed at the MIT Center for Constructive
            Communication led by Doug Beeferman. Forage uses RAG-search to let you ask deeper
            questions about conversation data than you can with keyword search.
          </Typography>
          <Typography variant="body1" mb={2}>
            Your search query can be in natural language and can be concrete{" "}
            <code>&ldquo;jobs involving animals&rdquo;</code> or more abstract{" "}
            <code>&ldquo;themes of gentrification&rdquo;</code>.
          </Typography>
          <Typography variant="body1" mb={2}>
            In addition to a list of relevant snippets of conversations, an &ldquo;analysis&rdquo;
            (chatbot output with citations) will interpret the search results relative to your
            objective.
          </Typography>
        </Box>
        <Typography variant="h2" sx={{ mb: 2 }}>
          How does it work?
        </Typography>
        <Typography variant="body1" sx={{ mb: 4 }}>
          The system combines semantic search with large language models to help you explore Cortico
          conversations in more depth. Forage goes through four main stages when you ask a question:
        </Typography>
        <SimpleAccordion
          sx={{ mb: 4 }}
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
        <Typography variant="h2" sx={{ mb: 2 }}>
          What can it not do?
        </Typography>
        <Typography variant="body1" sx={{ mb: 4 }}>
          Queries involving mood, intent, affect, or other aspects that are implied by but not
          expressed directly in the text will not work well; for example,{" "}
          <code>&ldquo;examples of people sounding jealous&rdquo;</code> will mostly pull up people
          talking about jealousy or saying that they&apos;re jealous, but not necessarily people who
          are jealous.
        </Typography>
        <Divider sx={{ my: 6 }} />
        <Box component="section" pb={6}>
          <Typography variant="h2" gutterBottom>
            Research
          </Typography>
          <Typography variant="body1">
            Forage is an active research prototype. By using the tool, you agree to some terms of
            use for your data. You can find more information on this and who to contact if you have
            questions{" "}
            <Link
              href="https://docs.google.com/document/d/1A7ZjyVL39JTE0c3HbW6xixT76I79kqh-G6PsQeI6JAs/edit?tab=t.0"
              rel="noopener"
              target="_blank"
            >
              here.
            </Link>{" "}
            You can read about the research team’s findings in CHI ‘25 and ‘26.
          </Typography>
          <List>
            <ListItemButton
              href="https://dl.acm.org/doi/full/10.1145/3706599.3719756"
              rel="noopener noreferrer"
              target="_blank"
              alignItems="flex-start"
            >
              <ListItemAvatar>
                <Description />
              </ListItemAvatar>
              <ListItemText
                primary="Understanding RAG-based Sensemaking for Community Conversations"
                secondary={
                  <>
                    <Typography
                      component="span"
                      variant="body2"
                      sx={{ color: "text.primary", display: "inline" }}
                    >
                      Paper
                    </Typography>
                    {" — 12/10/26"}
                  </>
                }
              />
            </ListItemButton>
            <ListItem alignItems="flex-start">
              <ListItemAvatar>
                <Description />
              </ListItemAvatar>
              <ListItemText
                primary="2026 Paper"
                secondary={
                  <>
                    <Typography
                      component="span"
                      variant="body2"
                      sx={{ color: "text.primary", display: "inline" }}
                    >
                      Coming Soon
                    </Typography>
                  </>
                }
              />
            </ListItem>
          </List>
        </Box>
      </>
    </GenericPageLayout>
  );
};

export default AboutPage;
