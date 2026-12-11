import { ImageResponse } from "next/og";
import { OgSealMark } from "@/lib/ogMark";

// runtime edge: el bundle de next/og para Node intenta leer su fuente por defecto con
// una ruta que falla al compilar en Windows; el bundle de edge no tiene ese problema.
export const runtime = "edge";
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
          backgroundColor: "#102B24",
        }}
      >
        <OgSealMark size={140} />
      </div>
    ),
    { ...size },
  );
}
