import { ImageResponse } from "next/og";
import { OgSealMark } from "@/lib/ogMark";

// runtime edge: el bundle de next/og para Node intenta leer su fuente por defecto con
// una ruta que falla al compilar en Windows; el bundle de edge no tiene ese problema,
// pero por eso la fuente propia se carga con fetch (fs no existe en edge).
export const runtime = "edge";
export const alt = "El Misterio del Amigo Secreto";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function pseudoRandom(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const FLAKES = Array.from({ length: 34 }, (_, i) => ({
  key: i,
  top: Math.round(pseudoRandom(i) * size.height),
  left: Math.round(pseudoRandom(i + 1) * size.width),
  s: 2 + Math.round(pseudoRandom(i + 2) * 4),
  o: 0.1 + pseudoRandom(i + 3) * 0.3,
}));

export default async function Image() {
  const titleFont = await fetch(new URL("../assets/fonts/CormorantGaramond-SemiBold.ttf", import.meta.url)).then(
    (res) => res.arrayBuffer(),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#102B24",
        }}
      >
        {FLAKES.map((f) => (
          <div
            key={f.key}
            style={{
              position: "absolute",
              top: f.top,
              left: f.left,
              width: f.s,
              height: f.s,
              borderRadius: "50%",
              display: "flex",
              backgroundColor: "#F5F0E6",
              opacity: f.o,
            }}
          />
        ))}

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 240,
              height: 160,
              borderRadius: 16,
              backgroundColor: "#F5F0E6",
            }}
          >
            <OgSealMark size={100} />
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 58,
              fontWeight: 600,
              color: "#C9A45C",
              fontFamily: "Cormorant Garamond",
              textAlign: "center",
            }}
          >
            El Misterio del Amigo Secreto
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Cormorant Garamond", data: titleFont, weight: 600, style: "normal" }],
    },
  );
}
