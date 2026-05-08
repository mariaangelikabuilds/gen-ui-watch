import { ImageResponse } from "@vercel/og";

export const runtime = "edge";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          background: "oklch(0.18 0.012 260)",
          color: "oklch(0.92 0.005 260)",
          padding: "64px",
          fontFamily: "Geist, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: "Geist Mono, monospace",
            fontSize: 14,
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: "oklch(0.55 0.01 260)",
          }}
        >
          <span>gen ui watch</span>
          <span>2026</span>
        </div>

        <div
          style={{
            marginTop: "auto",
            fontSize: 96,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            fontWeight: 500,
          }}
        >
          The interface
          <br />
          is the output.
        </div>

        <div
          style={{
            marginTop: 32,
            display: "flex",
            gap: 14,
            fontFamily: "Geist Mono, monospace",
            fontSize: 14,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "oklch(0.55 0.01 260)",
          }}
        >
          <span>one textarea</span>
          <span>·</span>
          <span>six components</span>
          <span>·</span>
          <span>react 19 view transitions</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
