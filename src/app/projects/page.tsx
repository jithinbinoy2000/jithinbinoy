import { profile } from "@/data/profile";
import { Intro } from "@/components/intro";
import { Projects } from "@/components/projects";
export default function ProjectsPage() {
  return (
    <>
      <Intro title="Projects" description={profile.projectIntro} />
      <Projects all />
    </>
  );
}
