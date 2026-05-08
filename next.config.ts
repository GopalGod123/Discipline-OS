import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

/**
 * `output: "export"` with `next dev` can break the dev client (SegmentViewNode / RSC manifest).
 * Enable static export only during the production build so `next dev` stays in normal app mode.
 */
export default function nextConfig(phase: string): NextConfig {
  const config: NextConfig = {
    images: {
      unoptimized: true,
    },
  };

  if (phase === PHASE_PRODUCTION_BUILD) {
    config.output = "export";
    config.trailingSlash = true;
  }

  return config;
}
