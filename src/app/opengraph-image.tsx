import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { profile } from "@/data/profile";

export const alt = "Meet Jithin Binoy — Full-stack Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const [font, photo] = await Promise.all([
    readFile(join(process.cwd(), "public/fonts/inter-semibold.ttf")),
    readFile(join(process.cwd(), "public/images/jithin-binoy-share.jpg")),
  ]);

  // ImageResponse uses its own image layout engine; these styles do not ship as page CSS.
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#171717",
        color: "#e5e5e5",
        fontFamily: "Inter",
        padding: "62px 76px",
        flexDirection: "column",
        justifyContent: "space-between",
        borderLeft: "16px solid #262626",
        borderRight: "16px solid #262626",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <img
          src={`data:image/jpeg;base64,${photo.toString("base64")}`}
          width={92}
          height={92}
          alt=""
          style={{
            borderRadius: "50%",
            objectFit: "cover",
            objectPosition: "50% 25%",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ fontSize: 27 }}>{profile.name}</span>
          <span style={{ fontSize: 20, color: "#a3a3a3" }}>
            {profile.role} · Kerala, India
          </span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <span style={{ fontSize: 24, color: "#a3a3a3" }}>
          A developer worth a look.
        </span>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 60,
            letterSpacing: "-2px",
            lineHeight: 1.12,
          }}
        >
          <span>Thoughtful interfaces.</span>
          <span>Reliable systems.</span>
        </div>
        <div
          style={{
            display: "flex",
            maxWidth: 900,
            fontSize: 23,
            color: "#a3a3a3",
            lineHeight: 1.5,
          }}
        >
          SaaS products, healthcare workflows and real-time applications that
          make everyday work easier.
        </div>
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        {["React", "Next.js", "Node.js", "PostgreSQL"].map((tag) => (
          <span
            key={tag}
            style={{
              display: "flex",
              padding: "10px 18px",
              border: "1px solid #404040",
              borderRadius: 24,
              color: "#d4d4d4",
              fontSize: 17,
            }}
          >
            {tag}
          </span>
        ))}
      </div>
    </div>,
    {
      ...size,
      fonts: [{ name: "Inter", data: font, weight: 600, style: "normal" }],
    },
  );
}
