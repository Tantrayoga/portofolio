import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/*
  Generated rather than a static .ico, so the mark stays in step with the
  palette: cobalt ground, paper-coloured A.
*/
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
          background: "#1f4fd8",
          color: "#f6f7f9",
          fontSize: 44,
          fontWeight: 500,
          letterSpacing: "-0.04em",
          borderRadius: 14,
        }}
      >
        A
      </div>
    ),
    size,
  );
}
