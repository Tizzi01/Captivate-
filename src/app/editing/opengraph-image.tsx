import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { person } from "@/data/site";

/* ============================================================================
 *  opengraph-image.tsx — the card drawn when /editing is shared.
 *
 *  Without this file /editing inherits the homepage card, which says "Creative
 *  Director". Shared as an editing portfolio it should say what it is, so this
 *  is the same card with "Video Editor" under the name. Layout, type and
 *  palette are copied from src/app/opengraph-image.tsx; see the notes there for
 *  why the numbers are what they are.
 * ========================================================================= */

const ROLE = "Video Editor";

export const alt = `${person.name}, ${ROLE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const [regular, bold] = await Promise.all([
  readFile(join(process.cwd(), "assets/Lexend-Regular.ttf")),
  readFile(join(process.cwd(), "assets/Lexend-Bold.ttf")),
]);

const BG = "#fcfcfc";
const INK = "#1b1b1b";
const MUTED = "#8a8a85";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: BG,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Lexend",
        }}
      >
        <div
          style={{
            fontSize: 83,
            fontWeight: 700,
            color: INK,
            marginTop: 25,
            lineHeight: 1,
          }}
        >
          {person.name}
        </div>

        <div
          style={{
            fontSize: 26,
            fontWeight: 400,
            color: MUTED,
            lineHeight: 1,
            marginTop: 22,
          }}
        >
          {ROLE}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Lexend", data: regular, style: "normal", weight: 400 },
        { name: "Lexend", data: bold, style: "normal", weight: 700 },
      ],
    },
  );
}
