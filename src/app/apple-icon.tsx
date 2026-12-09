import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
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
          backgroundColor: "#0D0D0D",
          borderBottom: "10px solid #4260E6",
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 78 61"
          width={116}
          height={91}
        >
          <path
            fill="#FFFFFF"
            d="M77.11,57.37V39.78S73.54,23.51,59.66,23.51H28.8A1.79,1.79,0,0,0,27,25.29V35.61a1.79,1.79,0,0,0,1.79,1.78H57.37a2,2,0,0,1,2,2h0a2,2,0,0,1-2,2H26.56A11.13,11.13,0,0,1,17.91,30c0-9.67,9.1-10.81,9.1-10.81H75.33a1.78,1.78,0,0,0,1.78-1.78V3.23a1.78,1.78,0,0,0-1.78-1.78H26.1S0,2.63,0,30.3,25.76,59.15,25.76,59.15H75.33A1.77,1.77,0,0,0,77.11,57.37Z"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
