import { readFileSync } from "fs";
import { join } from "path";
import { ImageResponse } from "next/og";

export const size = { width: 192, height: 192 };
export const contentType = "image/png";

function logoDataUri() {
  const buffer = readFileSync(join(process.cwd(), "public", "jwala-trimmed.png"));
  return `data:image/png;base64,${buffer.toString("base64")}`;
}

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f5efe0",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoDataUri()} width={160} height={160} style={{ objectFit: "contain" }} alt="" />
      </div>
    ),
    { ...size }
  );
}
