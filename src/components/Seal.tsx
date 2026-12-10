const sizes = {
  sm: "w-9 h-9 text-base",
  md: "w-14 h-14 text-2xl",
  lg: "w-[76px] h-[76px] text-3xl",
};

export function Seal({ size = "sm" }: { size?: keyof typeof sizes }) {
  return (
    <div
      className={`${sizes[size]} shrink-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#9B3248,#751F32_55%,#4E1220)] text-[#E3C88C] shadow-[0_10px_30px_rgba(117,31,50,.5),inset_0_0_0_5px_rgba(0,0,0,.12)] flex items-center justify-center`}
    >
      ✦
    </div>
  );
}

export function GoldSeal({ size = "sm" }: { size?: keyof typeof sizes }) {
  return (
    <div
      className={`${sizes[size]} shrink-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#E7CB8C,#B38B43_60%,#8C6A2E)] text-[#3A1019] shadow-[0_2px_10px_rgba(201,164,92,.35)] flex items-center justify-center`}
    >
      ✦
    </div>
  );
}
