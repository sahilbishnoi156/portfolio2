import { ImageResponse } from "next/og";

export const alt = "Sahil Poonia — Full-Stack Developer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#000000",
          color: "#ffffff",
          padding: "72px 80px",
          fontFamily: "Arial, Helvetica, sans-serif",
          border: "1px solid rgba(255,255,255,0.16)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 18,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: "#aaaaaa",
          }}
        >
          <span>Sahil Poonia</span>
          <span>Based in Rajasthan, India</span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div
            style={{
              fontSize: 78,
              fontWeight: 700,
              lineHeight: 0.94,
              letterSpacing: "-0.05em",
              textTransform: "uppercase",
              color: "#ffffff",
              maxWidth: "88%",
            }}
          >
            Full-Stack Developer.
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: "#aaaaaa",
              maxWidth: "78%",
            }}
          >
            JavaScript · TypeScript · React · Next.js · Node.js
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: 28,
            fontSize: 18,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#888888",
          }}
        >
          <span>Portfolio</span>
          <span>sahilpooniacorp@gmail.com</span>
        </div>
      </div>
    ),
    size,
  );
}
