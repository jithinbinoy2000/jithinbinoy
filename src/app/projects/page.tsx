import { createPageMetadata } from "@/lib/metadata";
import { profile } from "@/data/profile";
import { Intro } from "@/components/intro";
import { Projects } from "@/components/projects";
export const metadata = createPageMetadata({
  title: "Projects — Jithin Binoy",
  description: profile.projectIntro,
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <>
      <Intro title="Projects" description={profile.projectIntro} />
      <Projects all />
    </>
  );
}
