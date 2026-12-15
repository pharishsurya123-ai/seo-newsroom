"use client";

import React from "react";

/**
 * Global SVG Liquid Filters for realistic water refraction & fluid wave distortion
 * Used by LiquidImage, article cards, hero images, and blog featured banners.
 */
export function LiquidFilterDefs() {
  return (
    <svg
      className="absolute w-0 h-0 overflow-hidden pointer-events-none"
      aria-hidden="true"
      style={{ position: "absolute", width: 0, height: 0, border: 0 }}
    >
      <defs>
        {/* Subtle, smooth liquid water surface refraction filter */}
        <filter id="liquid-image-filter" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.02 0.04"
            numOctaves="2"
            result="noise"
          >
            <animate
              attributeName="baseFrequency"
              dur="7s"
              values="0.015 0.03; 0.025 0.055; 0.018 0.035; 0.015 0.03"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="7"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Liquid Crimson Refraction for accent items */}
        <filter id="liquid-crimson-filter" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="turbulence"
            baseFrequency="0.03 0.05"
            numOctaves="3"
            result="crimsonNoise"
          >
            <animate
              attributeName="baseFrequency"
              dur="6s"
              values="0.02 0.04; 0.035 0.07; 0.02 0.04"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap
            in="SourceGraphic"
            in2="crimsonNoise"
            scale="9"
            xChannelSelector="R"
            yChannelSelector="B"
          />
        </filter>
      </defs>
    </svg>
  );
}
