import React from "react";

/**
 * SynapForge Brand Logo Component (Brand Kit v2.0)
 * - Official SF monogram traced directly from synapforge-icon-orange.png
 * - Official Palette: #F9510D (Forge Orange) & #0B1221 (Deep Navy Black)
 */
export default function SynapForgeLogo({
  className = "w-8 h-8",
  variant = "mark",
  showSubtext = true,
}) {
  const LogoMark = (
    <svg
      viewBox="0 0 320 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M80 10 L309 11 L298 32 L290 42 L290 45 L278 60 L103 59 L82 60 L72 66 L68 74 L68 88 L74 97 L82 101 L113 102 L131 108 L147 122 L152 130 L156 144 L158 151 L158 166 L152 185 L146 195 L134 207 L126 212 L109 218 L95 220 L10 219 L10 215 L33 172 L102 172 L106 170 L112 162 L112 148 L78 148 L65 145 L46 135 L32 122 L20 99 L18 70 L24 50 L32 37 L48 22 L55 18 Z M133 81 L309 82 L307 89 L280 132 L207 133 L207 220 L206 270 L131 269 L131 231 L148 220 L165 200 L174 180 L176 170 L176 146 L170 124 L154 102 L140 92 L125 86 L125 82 Z"
        fill="#F9510D"
      />
    </svg>
  );

  if (variant === "full") {
    return (
      <div className="flex items-center gap-3 select-none group">
        <div className="flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
          {LogoMark}
        </div>
        <div className="flex flex-col justify-center">
          <div className="flex items-baseline">
            <span className="text-2xl font-black tracking-[-0.03em] leading-none text-[#0B1221]">
              Synap<span className="text-[#F9510D]">forge</span>
            </span>
          </div>
          {showSubtext && (
            <span className="text-[11px] font-mono tracking-[0.22em] font-extrabold text-[#524336] mt-1 uppercase">
              ARCHITECT. CODE. FORGE. SCALE.
            </span>
          )}
        </div>
      </div>
    );
  }

  return LogoMark;
}
