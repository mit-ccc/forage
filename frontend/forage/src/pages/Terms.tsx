import { Link, Typography } from "@mui/material";
import { GenericPageLayout } from "@/layouts/GenericPage";

/******************************************
 *
 * Terms
 * - Terms of use page.
 *
 ******************************************/

/**
 *
 */
const TermsPage = function () {
  return (
    <GenericPageLayout title="Terms & Conditions">
      <>
        <Typography variant="h3" mb={4}>
          To whom it may concern
        </Typography>
        <Typography variant="body1" mb={2}>
          By creating an account on Forage and using the service, you agree to some terms of use for
          your data. In order to improve the product, individual queries and actions taken on the
          platform are associated with your username and are logged and stored in our system. Guest
          queries will be logged for research purposes and product improvement, but not associated
          with an identity. Cortico and MIT’s Center for Constructive Communication may use your
          queries and related results for further academic research, which may be published.
          Identifiable aspects of your identity will not be associated with any published data sets
          or published academic work.
        </Typography>
        <Typography variant="body1" mb={2}>
          As the tool is a research prototype, the tool’s features and performance may change
          without notice.
        </Typography>
        <Typography variant="body1" mb={2}>
          This tool sends queries and data through third party LLMs, such as GPT-4, which is hosted
          by OpenAI. Do not share personal information with the tool that you would not feel
          comfortable sharing with OpenAI. We use models that will not give your queries to OpenAI
          for training.
        </Typography>
        <Typography variant="body1" mb={2}>
          For any concerns regarding Cortico partnerships, please contact Ethan Walker at Cortico.
        </Typography>
        <Typography variant="body1">
          For questions about the prototype or to collaborate, reach out to{" "}
          <Link href="mailto:dougb5@mit.edu" target="_blank" rel="noopener noreferrer">
            Doug Beeferman (dougb5@mit.edu)
          </Link>{" "}
          or{" "}
          <Link href="mailto:hopes@mit.edu" target="_blank" rel="noopener noreferrer">
            Hope Schroeder (hopes@mit.edu)
          </Link>
        </Typography>
      </>
    </GenericPageLayout>
  );
};

export default TermsPage;
