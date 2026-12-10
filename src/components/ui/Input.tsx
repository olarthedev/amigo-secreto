import { InputHTMLAttributes, forwardRef } from "react";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { error?: boolean }>(
  function Input({ error, className = "", ...props }, ref) {
    return (
      <input
        ref={ref}
        className={`h-[54px] rounded-xl bg-[#0E1512] px-4 text-[16px] text-marfil outline-none border transition-colors focus:border-dorado focus:ring-2 focus:ring-dorado/20 ${
          error ? "border-[#C25A6E]" : "border-dorado/20"
        } ${className}`}
        {...props}
      />
    );
  },
);
