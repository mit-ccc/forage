import { ContactForm } from "@/components/ContactForm";
import { GenericPageLayout } from "@/layouts/GenericPage";

/******************************************
 *
 * Contact
 * - Contact page with the contact form and instructions.
 *
 ******************************************/

/**
 *
 */
const ContactPage = function () {
  return (
    <GenericPageLayout title="Contact">
      <ContactForm />
    </GenericPageLayout>
  );
};

export default ContactPage;
