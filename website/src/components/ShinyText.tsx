import React from "react";

interface ShinyTextProps {
  text: string;
  disabled?: boolean;
  speed?: number;
  className?: string;
}

export default function ShinyText({
  text,
  disabled = false,
  speed = 4,
  className = "",
}: ShinyTextProps) {
  return (
    <span
      className={`inline-block bg-clip-text text-transparent ${disabled ? "text-slate-900" : ""} ${className}`}
      style={{
        backgroundImage:
          "linear-gradient(110deg, #0f172a 40%, #64748b 50%, #0f172a 60%)",
        backgroundSize: "200% 100%",
        animation: disabled ? "none" : `shine ${speed}s linear infinite`,
      }}
    >
      {text}
    </span>
  );
}
