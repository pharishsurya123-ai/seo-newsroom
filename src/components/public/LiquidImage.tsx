"use client";

import React, { useState, useEffect } from "react";
import Image, { ImageProps } from "next/image";

interface LiquidImageProps extends ImageProps {
  containerClassName?: string;
  enableRipple?: boolean;
}

/**
 * Standard clean image container with subtle smooth hover zoom & async decoding.
 */
export function LiquidImage({
  containerClassName = "",
  className = "",
  alt,
  src,
  ...props
}: LiquidImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <div className={`relative overflow-hidden bg-muted/40 ${containerClassName}`}>
      <Image
        src={failed ? "/opengraph-image" : src}
        alt={alt}
        decoding="async"
        onError={() => setFailed(true)}
        className={`object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${className}`}
        {...props}
      />
    </div>
  );
}
