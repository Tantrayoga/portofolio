import { ImageResponse } from "next/og";
import { person } from "@/lib/content";

export const alt = `${person.name} — Software & Data`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/*
  Share card. Built from the same tokens as the site so a link preview looks
  like the page it opens, rather than a generic card.
*/
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f6f7f9",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: "#1f4fd8",
              color: "#f6f7f9",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
            }}
          >
            A
          </div>
          <div style={{ fontSize: 22, color: "#565e6e", letterSpacing: 2 }}>
            SOFTWARE &amp; DATA
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              fontSize: 76,
              color: "#10141c",
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              maxWidth: 900,
            }}
          >
            {person.name}
          </div>
          <div style={{ display: "flex", width: 68, height: 3, background: "#1f4fd8" }} />
          <div style={{ fontSize: 30, color: "#565e6e", maxWidth: 860, lineHeight: 1.35 }}>
            {person.identity}
          </div>
        </div>

        <div style={{ display: "flex", gap: 28, fontSize: 22, color: "#565e6e" }}>
          <div>Projects</div>
          <div>Skills</div>
          <div>About</div>
        </div>
      </div>
    ),
    size,
  );
}
