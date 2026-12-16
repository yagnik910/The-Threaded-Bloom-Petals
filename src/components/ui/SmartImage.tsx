"use client";

import React from "react";
import { getOptimisedImageUrl } from "@/lib/cloudinary";
import { cn } from "@/lib/utils";

interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  widthHint?: number;
  heightHint?: number;
}

export function SmartImage({
  src,
  alt,
  widthHint,
  heightHint,
  className,
  ...rest
}: SmartImageProps) {
  const resolved = getOptimisedImageUrl(src, {
    width: widthHint,
    height: heightHint,
  });

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolved}
      alt={alt}
      loading={rest.loading || "lazy"}
      decoding="async"
      className={cn("object-cover", className)}
      {...rest}
    />
  );
}
