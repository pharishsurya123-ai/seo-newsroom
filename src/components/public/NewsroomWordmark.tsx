import React, { useId } from "react";

interface NewsroomWordmarkProps {
  /** "navbar" matches exact header size & interactive black->red hover/click effect; "footer" uses white SEO for dark footer; "lg" for auth pages */
  size?: "navbar" | "footer" | "lg";
}

export function NewsroomWordmark({ size = "navbar" }: NewsroomWordmarkProps) {
  const maskId = `o-ring-cut-${useId().replace(/:/g, "")}`;
  const isFooter = size === "footer";
  const textSize =
    size === "lg"
      ? "text-3xl sm:text-4xl"
      : size === "footer"
      ? "text-2xl sm:text-3xl"
      : "text-2xl sm:text-3xl";

  return (
    <span className="inline-flex items-baseline gap-1.5 select-none">
      {/* "SE" + Custom Growth-Chart "O" matched to Newsreader cap-height & serif weight */}
      <span
        className={`inline-flex items-baseline font-serif font-black ${textSize} tracking-tight transition-colors duration-200 ${
          isFooter
            ? "text-white group-hover:text-red-500 group-active:text-red-500"
            : "text-foreground group-hover:text-accent group-active:text-accent group-focus-visible:text-accent"
        }`}
      >
        <span>SE</span>
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="inline-block w-[0.94em] h-[0.90em] ml-[0.02em] mr-[0.02em] translate-y-[0.145em] shrink-0 overflow-visible"
        >
          <defs>
            <mask id={maskId}>
              <rect x="0" y="0" width="100" height="100" fill="white" />
              {/* Inner cavity of serif O: thick sides (16 units), refined top/bottom (10.5 units) */}
              <ellipse cx="48" cy="46" rx="25.5" ry="31.5" fill="black" />
              {/* Clean diagonal notch at bottom-right so the red swoosh separates sharply */}
              <path
                d="M 10 88 Q 81 94 94 42 L 100 54 L 84 99 L 10 95 Z"
                fill="black"
              />
            </mask>
          </defs>

          {/* Outer serif-weight O ring aligned to S & E cap height (y=4..88) */}
          <ellipse
            cx="48"
            cy="46"
            rx="41.5"
            ry="42"
            fill="currentColor"
            mask={`url(#${maskId})`}
          />

          {/* Red Swoosh hugging bottom-right curve of O */}
          <path
            d="M 10 88.5 Q 84 106 96 42 Q 79 86 10 88.5 Z"
            className={isFooter ? "fill-red-500" : "fill-accent"}
          />

          {/* 3 Ascending Growth Bars cleanly framed inside O */}
          <g className={isFooter ? "fill-red-500" : "fill-accent"}>
            <rect x="31" y="54" width="7.2" height="15" rx="1" />
            <rect x="41.5" y="47" width="7.2" height="22" rx="1" />
            <rect x="52" y="39" width="7.2" height="30" rx="1" />
          </g>

          {/* Rising Trend Zig-Zag Arrow cleanly inside upper O cavity */}
          <path
            d="M 30.5 47 L 41 37 L 47 40.5 L 60.5 27.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={isFooter ? "text-red-500" : "text-accent"}
          />
          <polygon
            points="64,24 54.5,26 62,33.5"
            className={isFooter ? "fill-red-500" : "fill-accent"}
          />
        </svg>
      </span>

      {/* "Newsroom" + red dot (exact original scale effect) */}
      <span
        className={`font-serif font-black ${textSize} tracking-tight transition-transform duration-200 group-hover:scale-105 group-active:scale-105 ${
          isFooter ? "text-red-500" : "text-accent"
        }`}
      >
        Newsroom
      </span>
      <span
        className={`w-1.5 h-1.5 rounded-full mb-1 ml-0.5 ${
          isFooter ? "bg-red-500" : "bg-accent"
        }`}
      />
    </span>
  );
}
