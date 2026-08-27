import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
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
        <div style={{ position: "relative", width: 100, height: 100, display: "flex" }}>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 100,
              height: 100,
              border: "7px solid #1c4a80",
              transform: "rotate(0deg)",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 100,
              height: 100,
              border: "7px solid #241d13",
              transform: "rotate(45deg)",
              display: "flex",
            }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
