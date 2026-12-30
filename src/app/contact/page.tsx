import { Intro } from "@/components/intro";
import { ContactForm } from "@/components/contact-form";
import { ContactChannels } from "@/components/contact-channels";

export default function ContactPage() {
  return (
    <>
      <Intro
        title="Contact Me"
        description="Have a project in mind? I'd be happy to hear about it. Choose a way to get in touch."
        actions={<ContactChannels />}
      />
      <ContactForm />
    </>
  );
}
