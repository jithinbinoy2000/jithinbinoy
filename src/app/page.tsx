import { Intro } from "@/components/intro";
import { RoleBadge } from "@/components/role-badge";
import { Projects } from "@/components/projects";
import { Articles } from "@/components/articles";
import { Experience } from "@/components/experience";
import { Skills } from "@/components/skills";
import { Testimonials } from "@/components/testimonials";
import { profile } from "@/data/profile";
import { ContactForm } from "@/components/contact-form";

export default function Home() {
  return (
    <>
      <Intro title={profile.name} description={profile.intro}>
        <RoleBadge />
      </Intro>
      <Projects />
      <Experience />
      <Skills />
      <Articles />
      <Testimonials />
      <ContactForm compact />
    </>
  );
}
