"use client";

import NextTopLoader from "nextjs-toploader";

export function NavigationTopLoader() {
  return (
    <NextTopLoader
      color="hsl(var(--primary))"
      height={3}
      showSpinner={false}
      crawlSpeed={120}
      easing="ease"
      speed={180}
      shadow="0 0 8px hsl(var(--primary) / 0.45)"
      zIndex={9999}
    />
  );
}
