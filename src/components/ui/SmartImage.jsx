"use client";

import { useEffect, useState } from "react";

const FALLBACK = "/images/placeholder.svg";

/** Plain <img> with a graceful placeholder if the source is missing or fails to load. */
export default function SmartImage({ src, alt = "", className = "h-full w-full object-cover", fallback = FALLBACK, ...rest }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const resolved = !src || failed ? fallback : src;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolved}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (!failed) setFailed(true);
      }}
      {...rest}
    />
  );
}
