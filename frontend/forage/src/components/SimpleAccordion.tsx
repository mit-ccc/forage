import type { BoxProps } from "@mui/material";
import { Accordion, AccordionSummary, AccordionDetails, Typography, Box } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { ReactElement } from "react";

/******************************************
 *
 * SimpleAccordion
 * - Reusable accordion for FAQs and sections.
 *
 ******************************************/

type SimpleAccordionProps = {
  items: {
    question: string | ReactElement;
    answer: string | ReactElement;
  }[];
  defaultExpandedIndex?: number | number[];
} & BoxProps;

/**
 *
 */
const SimpleAccordion = function ({
  items,
  defaultExpandedIndex,
  ...boxProps
}: SimpleAccordionProps) {
  return (
    <Box {...boxProps}>
      {items.map((item, index) => (
        <Accordion
          key={index}
          defaultExpanded={
            defaultExpandedIndex === index ||
            (Array.isArray(defaultExpandedIndex) && defaultExpandedIndex.includes(index))
          }
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="h6" component="p" fontWeight={600}>
              {item.question}
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="body2">{item.answer}</Typography>
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
};

export { SimpleAccordion };
