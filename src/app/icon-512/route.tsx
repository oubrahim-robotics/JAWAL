import { ImageResponse } from "next/og";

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
          background: "#f3ecdb",
        }}
      >
        <div style={{ position: "relative", width: 260, height: 260, display: "flex" }}>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 260,
              height: 260,
              border: "16px solid #1c4a80",
              transform: "rotate(0deg)",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 260,
              height: 260,
              border: "16px solid #241d13",
              transform: "rotate(45deg)",
              display: "flex",
            }}
          />
        </div>
      </div>
    ),
    { width: 512, height: 512 }
  );
}
