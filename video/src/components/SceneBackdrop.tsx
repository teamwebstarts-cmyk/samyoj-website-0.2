import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { dark } from "../brand/tokens";
import { drift } from "../brand/motion";
import type { CanvasLayout } from "../layout";

type Variant = "dark" | "light" | "gradient" | "dark-vibrant";

type Props = {
  layout: CanvasLayout;
  variant?: Variant;
};

/**
 * Full-frame backdrop with deterministic ambient blobs.
 *
 * AbsoluteFill background is set from frame 0 and never animated, per
 * the Remotion rule. The blobs drift using a sine wave of the frame counter
 * so they are identical on every render.
 */
export const SceneBackdrop: React.FC<Props> = ({
  layout,
  variant = "dark",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const blobA = drift({ frame, fps, amplitude: 42, periodInSeconds: 14, phase: 0 });
  const blobB = drift({ frame, fps, amplitude: 36, periodInSeconds: 18, phase: Math.PI });
  const blobC = drift({ frame, fps, amplitude: 28, periodInSeconds: 11, phase: Math.PI * 0.6 });

  type BlobDef = {
    top: string;
    left: string;
    width: string;
    height: string;
    color: string;
    dx: number;
    dy: number;
    blur: number;
    opacity: number;
  };

  const blobs: BlobDef[] = [];

  if (variant === "dark" || variant === "dark-vibrant") {
    blobs.push(
      {
        top: "-14%",
        left: "-8%",
        width: "55%",
        height: "72%",
        color: "#4B2EEB",
        dx: blobA.x,
        dy: blobA.y,
        blur: 90,
        opacity: variant === "dark-vibrant" ? 0.26 : 0.18,
      },
      {
        top: "58%",
        left: "62%",
        width: "50%",
        height: "60%",
        color: "#7A3BFF",
        dx: blobB.x,
        dy: blobB.y,
        blur: 80,
        opacity: variant === "dark-vibrant" ? 0.22 : 0.14,
      },
      {
        top: "32%",
        left: "40%",
        width: "35%",
        height: "45%",
        color: "#FF3D8E",
        dx: blobC.x,
        dy: blobC.y,
        blur: 100,
        opacity: variant === "dark-vibrant" ? 0.14 : 0.08,
      }
    );
  } else if (variant === "light") {
    blobs.push(
      {
        top: "-10%",
        left: "-5%",
        width: "45%",
        height: "55%",
        color: "#C8BCFF",
        dx: blobA.x * 0.4,
        dy: blobA.y * 0.4,
        blur: 60,
        opacity: 0.5,
      },
      {
        top: "55%",
        left: "60%",
        width: "42%",
        height: "52%",
        color: "#FFB8D6",
        dx: blobB.x * 0.3,
        dy: blobB.y * 0.3,
        blur: 50,
        opacity: 0.35,
      }
    );
  } else {
    // gradient
    blobs.push(
      {
        top: "-20%",
        left: "10%",
        width: "80%",
        height: "70%",
        color: "#4B2EEB",
        dx: blobA.x,
        dy: blobA.y,
        blur: 80,
        opacity: 0.35,
      },
      {
        top: "50%",
        left: "-10%",
        width: "60%",
        height: "60%",
        color: "#FF3D8E",
        dx: blobB.x,
        dy: blobB.y,
        blur: 90,
        opacity: 0.22,
      }
    );
  }

  const bgColors: Record<Variant, string> = {
    dark: dark.canvas,
    "dark-vibrant": "#070B1A",
    light: "#F4F2FF",
    gradient: "#09071A",
  };

  const gridOpacity: Record<Variant, number> = {
    dark: 0.028,
    "dark-vibrant": 0.03,
    light: 0.07,
    gradient: 0.025,
  };

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        backgroundColor: bgColors[variant],
      }}
    >
      {/* Ambient blobs */}
      {blobs.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: b.top,
            left: b.left,
            width: b.width,
            height: b.height,
            borderRadius: "50%",
            background: b.color,
            filter: `blur(${b.blur}px)`,
            opacity: b.opacity,
            transform: `translate(${b.dx}px, ${b.dy}px)`,
            willChange: "transform",
          }}
        />
      ))}

      {/* Subtle grid overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: gridOpacity[variant],
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), " +
            "linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
          backgroundSize: `${Math.round(64 * layout.scale)}px ${Math.round(
            64 * layout.scale
          )}px`,
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 88%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 88%)",
        }}
      />

      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          boxShadow: "inset 0 0 160px rgba(0,0,0,0.5)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
