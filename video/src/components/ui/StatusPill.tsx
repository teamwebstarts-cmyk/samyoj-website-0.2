import React from "react";
import { font, radius, weight, support, brand, neutral } from "../../brand/tokens";

export type PillTone = "neutral" | "success" | "warning" | "brand" | "info";

type Props = {
  label: string;
  tone?: PillTone;
  scale: number;
  icon?: React.ReactNode;
};

const TONES: Record<PillTone, { fg: string; bg: string; border: string }> = {
  neutral: {
    fg: neutral.textMuted,
    bg: "rgba(100, 116, 139, 0.10)",
    border: "rgba(100, 116, 139, 0.20)",
  },
  success: {
    fg: support.success,
    bg: "rgba(16, 185, 129, 0.11)",
    border: "rgba(16, 185, 129, 0.24)",
  },
  warning: {
    fg: "#B45309",
    bg: "rgba(245, 158, 11, 0.13)",
    border: "rgba(245, 158, 11, 0.28)",
  },
  brand: {
    fg: brand.indigo,
    bg: "rgba(75, 46, 235, 0.09)",
    border: "rgba(75, 46, 235, 0.22)",
  },
  info: {
    fg: support.info,
    bg: "rgba(59, 130, 246, 0.11)",
    border: "rgba(59, 130, 246, 0.24)",
  },
};

/**
 * Status chip. Status is always text plus colour, never colour alone,
 * per the Samyoj UI accessibility rule.
 */
export const StatusPill: React.FC<Props> = ({
  label,
  tone = "neutral",
  scale,
  icon,
}) => {
  const t = TONES[tone];

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: Math.round(6 * scale),
        padding: `${Math.round(5 * scale)}px ${Math.round(11 * scale)}px`,
        borderRadius: radius.pill,
        background: t.bg,
        border: `1px solid ${t.border}`,
        color: t.fg,
        fontFamily: font.body,
        fontWeight: weight.bold,
        fontSize: Math.round(12 * scale),
        lineHeight: 1,
        whiteSpace: "nowrap",
      }}
    >
      {icon}
      {label}
    </span>
  );
};
