const STAR_POINTS = "50% 0%, 61% 35%, 100% 50%, 61% 65%, 50% 100%, 39% 65%, 0% 50%, 39% 35%";

/**
 * Sello de lacre vino + estrella dorada, para favicon/apple-icon/opengraph-image (next/og).
 * La estrella se dibuja con clip-path (no con el carácter "✦") para que estas rutas no
 * necesiten cargar ninguna fuente.
 */
export function OgSealMark({ size = 96, starSize }: { size?: number; starSize?: number }) {
  const star = starSize ?? Math.round(size * 0.55);
  const spark = Math.round(star * 0.6);

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: "50%",
          display: "flex",
          backgroundImage: "radial-gradient(circle at 35% 30%, #9B3248, #751F32 55%, #4E1220)",
        }}
      />
      <div
        style={{
          position: "relative",
          width: star,
          height: star,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundImage: "radial-gradient(circle at 35% 30%, #EDD39A, #C9A45C 55%, #8C6A2E)",
        }}
      >
        <div
          style={{
            width: spark,
            height: spark,
            display: "flex",
            backgroundColor: "#4E1220",
            clipPath: `polygon(${STAR_POINTS})`,
          }}
        />
      </div>
    </div>
  );
}
