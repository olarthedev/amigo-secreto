import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "min-h-[54px] inline-flex items-center justify-center gap-2 rounded-full px-7 text-base font-bold transition disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dorado focus-visible:ring-offset-2 focus-visible:ring-offset-negro";

const variants: Record<Variant, string> = {
  primary:
    "border-none bg-gradient-to-b from-[#DDBC76] to-[#B8924A] text-[#1A120A] shadow-[0_10px_30px_rgba(201,164,92,.28)] hover:-translate-y-0.5",
  secondary:
    "bg-transparent border border-dorado/50 text-marfil hover:bg-dorado/10",
  ghost: "bg-transparent border border-dorado/45 text-marfil hover:bg-dorado/10",
};

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }
>(function Button({ variant = "primary", className = "", ...props }, ref) {
  return (
    <button
      ref={ref}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    />
  );
});
