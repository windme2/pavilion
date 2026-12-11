import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Same mark as icon.svg, drawn full-bleed because iOS rounds the corners itself.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#121212" }}>
        <svg width="112" height="101" viewBox="0 0 20 18">
          <path transform="translate(0 -1)" fill="#fff" d="M0 19L0 7.5L5.6 3.86L5.6 19ZM7.2 19L7.2 2.82L10 1L12.8 2.82L12.8 19ZM14.4 19L14.4 3.86L20 7.5L20 19Z" />
        </svg>
      </div>
    ),
    size,
  );
}
