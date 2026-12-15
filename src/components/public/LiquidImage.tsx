"use client";

import React from "react";
import Image, { ImageProps } from "next/image";

interface LiquidImageProps extends ImageProps {
  containerClassName?: string;
  enableRipple?: boolean;
}

/**
 * Standard clean image container with subtle smooth hover zoom.
 * All liquid animations, SVG distortions, and ripple overlays removed.
 */
export function LiquidImage({
  containerClassName = "",
  className = "",
  alt,
  ...props
}: LiquidImageProps) {
  return (
    <div className={`relative overflow-hidden ${containerClassName}`}>
      <Image
        alt={alt}
        className={`object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${className}`}
        {...props}
      />
    </div>
  );
}
