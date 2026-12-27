import React from "react";
import { font, weight } from "../../brand/tokens";

type Props = {
  initials: string;
  size: number;
  gradient: string;
  radiusPx?: number;
};

export const Avatar: React.FC<Props> = ({
  initials,
  size,
  gradient,
  radiusPx,
}) => (
  <div
    style={{
      width: size,
      height: size,
      flexShrink: 0,
      borderRadius: radiusPx ?? Math.round(size * 0.32),
      background: gradient,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: font.display,
      fontWeight: weight.bold,
      fontSize: Math.round(size * 0.36),
      color: "#FFFFFF",
      letterSpacing: "0.01em",
    }}
  >
    {initials}
  </div>
);

/** Deterministic avatar gradients derived from the brand palette. */
export const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #4B2EEB, #7A3BFF)",
  "linear-gradient(135deg, #0F9D73, #34D399)",
  "linear-gradient(135deg, #E0576B, #FF8A3D)",
  "linear-gradient(135deg, #2563EB, #38BDF8)",
  "linear-gradient(135deg, #7A3BFF, #FF3D8E)",
] as const;
