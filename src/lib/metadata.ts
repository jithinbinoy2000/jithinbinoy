import type { Metadata } from "next";
import { profile } from "@/data/profile";

type PageMetadata = {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  article?: boolean;
};

export function createPageMetadata({
  title,
  description,
  path,
  image = "/opengraph-image",
  imageAlt = `${profile.name} — ${profile.role}`,
  article = false,
}: PageMetadata): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: article ? "article" : "website",
      locale: "en_IN",
      siteName: `${profile.name} — Portfolio`,
      title,
      description,
      url: path,
      images: [{ url: image, width: 1200, height: 630, alt: imageAlt }],
      ...(article ? { authors: [profile.name] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image, alt: imageAlt }],
    },
  };
}
