import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { FONT_STACKS } from "@/lib/fontStacks";
import {
  I_DOT_PATH,
  MAIN_WORD_PATH,
  POONIA_I_DOT_PATH,
  POONIA_WORD_PATH,
} from "./components/signaturePaths";

export const alt =
  "Sahil Poonia's handwritten signature above his name, role, location, and email over his monochrome hero artwork.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/jpeg";

const heroImage = await readFile(
  join(process.cwd(), "public/hero-image-og.jpeg"),
  "base64",
);
const heroSource = `data:image/jpeg;base64,${heroImage}`;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#030303",
          color: "#ffffff",
          fontFamily: FONT_STACKS.sans,
        }}
      >
        <img
          src={heroSource}
          alt=""
          width={1200}
          height={630}
          style={{
            position: "absolute",
            left: "25%",
            top: 0,
            width: 1200,
            height: 630,
            objectFit: "cover",
          }}
        />

        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1200,
            height: 630,
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.64) 0%, rgba(0,0,0,0.48) 48%, rgba(0,0,0,0.78) 100%)",
          }}
        />

        <div
          style={{
            position: "absolute",
            left: 24,
            top: 24,
            width: 1152,
            height: 582,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 54,
            top: 54,
            width: 1092,
            height: 522,
          }}
        />

        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 840 180"
          width={284}
          height={58}
          style={{
            position: "absolute",
            left: 68,
            top: 62,
            overflow: "visible",
          }}
        >
          <path
            d={MAIN_WORD_PATH}
            fill="none"
            stroke="#ffffff"
            strokeWidth="7.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={MAIN_WORD_PATH}
            transform="translate(1.1 1.3)"
            fill="none"
            stroke="#dddddd"
            strokeOpacity="0.35"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={I_DOT_PATH}
            fill="none"
            stroke="#ffffff"
            strokeWidth="7.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform="translate(400 24) scale(0.9)">
            <path
              d={POONIA_WORD_PATH}
              fill="none"
              stroke="#ffffff"
              strokeWidth="7.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={POONIA_WORD_PATH}
              transform="translate(1.1 1.3)"
              fill="none"
              stroke="#dddddd"
              strokeOpacity="0.35"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={POONIA_I_DOT_PATH}
              fill="none"
              stroke="#ffffff"
              strokeWidth="7.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>

        <div
          style={{
            position: "absolute",
            left: 68,
            top: 171,
            width: 540,
            height: 320,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              color: "#e1e1e1",
              fontSize: 13,
              letterSpacing: "0.14em",
            }}
          >
            <span>RAJASTHAN, INDIA</span>
            <span style={{ color: "#777777" }}>—</span>
            <span>SOFTWARE &amp; AI ENGINEER</span>
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 33,
              color: "#ffffff",
              fontSize: 84,
              fontWeight: 700,
              letterSpacing: "-0.065em",
              lineHeight: 1,
            }}
          >
            Sahil Poonia
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 13,
              marginTop: 28,
              color: "#f0f0f0",
              fontSize: 18,
              letterSpacing: "0.1em",
            }}
          >
            <span>contact@sahilpoonia.dev</span>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1200,
            height: 630,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "flex-start",
            paddingBottom: 38,
            paddingLeft: 68,
            color: "#dadada",
            fontSize: 12,
            letterSpacing: "0.28em",
          }}
        >
          INTERFACES / SYSTEMS / SOFTWARE
        </div>
      </div>
    ),
    size,
  );
}
