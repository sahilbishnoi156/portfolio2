"use client";

import Image from "next/image";
import { useState } from "react";
import { ErrorBoundary } from "../ui/ErrorBoundary";

function AmazonFallback() {
  return <span className="font-semibold text-[#FF9900]">Amazon</span>;
}

function AmazonLogoImage() {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <AmazonFallback />;
  }

  return (
    <Image
      src="/amazon-logo.png"
      alt="Amazon"
      width={112}
      height={63}
      sizes="64px"
      priority
      onError={() => setFailed(true)}
      className="inline-block h-[1.95em] w-auto translate-y-[0.17em] align-middle invert hue-rotate-180"
    />
  );
}

/**
 * Renders the Amazon logo inline via Next/Image with dark-background contrast
 * adaptation, load-error fallback, and a React ErrorBoundary.
 */
export function AmazonLogo() {
  return (
    <ErrorBoundary fallback={<AmazonFallback />}>
      <AmazonLogoImage />
    </ErrorBoundary>
  );
}
