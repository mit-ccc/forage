import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Container,
  Grid,
  Link,
  Typography,
} from "@mui/material";
import { SimpleAccordion } from "@/components/SimpleAccordion";
import type { ReactElement } from "react";
import type { ResponsiveImageProps } from "@/components/ResponsiveImage";
import cambridgeCityManagerImage from "@/assets/images/cambridge-city-manager.jpeg?responsive";
import maineEdImage from "@/assets/images/maine-ed.jpg?responsive";
import nycCommunityVoicesImage from "@/assets/images/nyc-community-voices.jpeg?responsive";
import { ResponsiveImage } from "@/components/ResponsiveImage";

/******************************************
 *
 * ExploreMedia
 * - Explore Media page for browsing datasets.
 *
 * TODO:
 * - Unspecified
 *
 ******************************************/

const exploreFAQs: {
  question: ReactElement;
  answer: ReactElement;
}[] = [
  {
    question: <>How are listening channels selected?</>,
    answer: (
      <>
        These channels come from the Fora Corpus, an experimental dataset put together by Hope
        Schroeder, Jad Kabbara, and Deb Roy for their 2024 ACL paper,{" "}
        <Link href="https://aclanthology.org/2024.acl-long.754/" rel="noopeneer" target="_blank">
          “Fora: A corpus and framework for the study of facilitated dialogue.”
        </Link>{" "}
        The conversation participants consented to contributing their voices to a public dataset for
        dialogue research.
      </>
    ),
  },
  {
    question: <>Are other listening channels available?</>,
    answer: (
      <>You can login with your Cortico account to see your own projects as listening channels.</>
    ),
  },
];

const listeningChannels: {
  id: string;
  image: ResponsiveImageProps;
  name: string | ReactElement;
  subtitle: string | ReactElement;
  description: ReactElement;
}[] = [
  {
    id: "1",
    image: {
      src: maineEdImage.img.src,
      width: maineEdImage.img.w,
      height: maineEdImage.img.h,
      sources: maineEdImage.sources,
      alt: "TODO",
    },
    name: (
      <>
        Maine ED 2050
        <br />
        <wbr />
      </>
    ),
    subtitle: "76 Conversations",
    description: (
      <>
        What skills and capacities do youth need from their education to thrive in the Maine of
        2050? The Maine ED 2050 project engages students, parents, educators, community members, and
        industry leaders to imagine the Maine of the future — what is coming toward us now and what
        we value and want to strive for. It asks Mainers to consider what it means to thrive
        personally, civically, and economically in their community now and how that might change in
        the future. It also asks Mainers to consider what those visions might mean for schooling in
        particular.
      </>
    ),
  },
  {
    id: "2",
    image: {
      src: cambridgeCityManagerImage.img.src,
      width: cambridgeCityManagerImage.img.w,
      height: cambridgeCityManagerImage.img.h,
      sources: cambridgeCityManagerImage.sources,
      alt: "TODO",
    },
    name: (
      <>
        Cambridge City Manager
        <br /> Selection Project
      </>
    ),
    subtitle: "18 Conversations",
    description: (
      <>
        Cambridge is a rapidly growing city characterized by academic prowess and a highly diverse
        populace, and all eyes were on the selection process for a new City Manager. These
        conversations were designed to elicit deep, issue-based, feedback from residents and
        stakeholders on what the next City Manager should bring to the job and to reveal current
        challenges and opportunities for progress. Guided by the leadership profile created using
        Cortico, the City Council made their final decision on June 6 with a vote to make an offer
        of employment to Yi-An Huang. Huang was officially sworn in the following September.
      </>
    ),
  },
  {
    id: "3",
    image: {
      src: nycCommunityVoicesImage.img.src,
      width: nycCommunityVoicesImage.img.w,
      height: nycCommunityVoicesImage.img.h,
      sources: nycCommunityVoicesImage.sources,
      alt: "TODO",
    },
    name: (
      <>
        NYC Community Voices:
        <br />
        COVID-19 & Beyond
      </>
    ),
    subtitle: "22 Conversations",
    description: (
      <>
        100+ people from across 35 historically underserved NYC neighborhoods joined recorded small
        group conversations. The purpose of this project was to develop tools and organize
        culturally and linguistically appropriate story collection processes to document the
        individual COVID-19 stories of community resilience and resourcing, stories of vaccine
        experiences and decisions, and visions for the future of our collective health.
      </>
    ),
  },
];

/**
 *
 */
const ExploreMediaPage = function () {
  return (
    <Box sx={{ width: "100%" }}>
      <Container component="section" maxWidth="xl">
        <Grid spacing={2} sx={{ py: { xs: 6, sm: 8, md: 10, lg: 14 } }} container>
          <Grid size={{ md: 6, xl: 5 }}>
            <Typography variant="h1" gutterBottom>
              Explore Source Media
            </Typography>
            <Typography variant="body1">
              Forage searches conversation transcripts. These conversation transcripts come from
              listening projects that ran in neighborhoods, schools, and workplaces in partnership
              with Cortico, non-profit tech that amplifies underheard voices. Each project is a
              collection of small group conversations with people sharing their experiences, asking
              questions, and imagining futures with one another. Topics range from life in NYC in
              the early days of COVID, to the present and future of education in Maine.
            </Typography>
          </Grid>
          <Grid size={{ md: 5, xl: 5 }} offset={{ md: 1, xl: 2 }}>
            <SimpleAccordion items={exploreFAQs} />
          </Grid>
        </Grid>
      </Container>
      <Box component="section" sx={{ bgcolor: "primary.dark", width: "100%" }} py={12} mt={10}>
        <Container maxWidth="xl">
          <Typography variant="h2" color="primary.contrastText" sx={{ mb: 4 }}>
            Listening Channels
          </Typography>
          <Grid spacing={{ xs: 4, md: 3 }} container>
            {listeningChannels.map((channel) => (
              <Grid size={{ md: 6, xl: 4 }} sx={{ height: "100%" }} key={channel.id}>
                <Card elevation={2}>
                  <CardMedia
                    component={ResponsiveImage}
                    {...channel.image}
                    sizes={{
                      xs: "80vw",
                      md: "40vw",
                      lg: "300px",
                    }}
                    sx={{
                      aspectRatio: 2,
                      position: "relative",
                    }}
                    fill
                  />
                  <CardContent>
                    <Typography gutterBottom variant="h3" component="div">
                      {channel.name}
                    </Typography>
                    <Typography variant="h5" gutterBottom>
                      {channel.subtitle}
                    </Typography>
                    <Typography variant="body2" sx={{ color: "text.secondary", mt: 2 }}>
                      {channel.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default ExploreMediaPage;
