export const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(
  /\/$/,
  "",
);

export function metadataOrigin() {
  return new URL(
    configuredSiteUrl ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "http://localhost:3000"),
  );
}

export const shareCopy = {
  title: "Meet Jithin Binoy — Full-stack Developer",
  description:
    "Thoughtful interfaces. Reliable systems. Explore Jithin's SaaS projects, healthcare workflows and real-time applications.",
  message:
    "Hey, I found an interesting developer — Jithin Binoy. He builds SaaS tools, healthcare workflows and real-time apps with a real eye for how people use them. Take a look:",
};

export function profileShareUrl() {
  if (configuredSiteUrl) return `${configuredSiteUrl}/`;
  return typeof window === "undefined" ? "" : `${window.location.origin}/`;
}
