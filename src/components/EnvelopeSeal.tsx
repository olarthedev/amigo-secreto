/** Sobre cerrado con sello de cera, puramente decorativo (sin interacción ni JS). */
export function EnvelopeSeal() {
  return (
    <div className="relative aspect-[360/236] w-full max-w-[220px]">
      <div className="absolute inset-0 rounded-lg bg-gradient-to-b from-[#4E1220] to-[#5E1828] shadow-[0_30px_60px_rgba(0,0,0,.5)]" />
      <div
        className="absolute inset-0 z-[3] rounded-lg bg-gradient-to-b from-[#86283D] to-[#6A1B2D]"
        style={{ clipPath: "polygon(0 0, 50% 56%, 100% 0, 100% 100%, 0 100%)" }}
      />
      <div
        className="absolute inset-x-0 top-0 z-[4] h-[60%] origin-top bg-gradient-to-b from-[#93304A] to-vino"
        style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
      />
      <div className="absolute left-1/2 top-[60%] z-[6] flex h-[52px] w-[52px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#EDD39A,#C9A45C_55%,#8C6A2E)] text-xl text-[#4E1220] shadow-[0_6px_16px_rgba(0,0,0,.4)]">
        ✦
      </div>
    </div>
  );
}
