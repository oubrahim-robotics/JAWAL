import { readFileSync } from "fs";
import { join } from "path";
import { ImageResponse } from "next/og";

function logoDataUri() {
  const buffer = readFileSync(join(process.cwd(), "public", "jwala-trimmed.png"));
  return `data:image/png;base64,${buffer.toString("base64")}`;
}

export async function GET() {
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
        <img src={logoDataUri()} width={380} height={380} style={{ objectFit: "contain" }} alt="" />
      </div>
    ),
    { width: 512, height: 512 }
  );
}
