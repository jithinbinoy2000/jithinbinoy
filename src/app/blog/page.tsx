import { createPageMetadata } from "@/lib/metadata";
import { profile } from "@/data/profile";
import { Intro } from "@/components/intro";
import { Articles } from "@/components/articles";
export const metadata = createPageMetadata({
  title: "Blog — Jithin Binoy",
  description: profile.blogIntro,
  path: "/blog",
});

export default function BlogPage() {
  return (
    <>
      <Intro title="All blogs" description={profile.blogIntro} />
      <Articles all />
    </>
  );
}
