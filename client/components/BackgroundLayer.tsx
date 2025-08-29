"use client"

import DarkVeil from "@/components/DarkVeil/DarkVeil";

export default function BackgroundLayer() {
  return (
    <div
      style={{
        width: "100%",
        height: "100vh",
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: -1000,
      }}
      aria-hidden
    >
      <DarkVeil
        hueShift={280}
        noiseIntensity={0.02}
        scanlineIntensity={0.1}
        speed={0.3}
        scanlineFrequency={0.5}
        warpAmount={0.02}
      />
    </div>
  );
}


