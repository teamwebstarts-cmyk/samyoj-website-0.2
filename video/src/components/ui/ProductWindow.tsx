import React from "react";
import { font, neutral, radius, weight, support } from "../../brand/tokens";
import type { CanvasLayout } from "../../layout";

type Props = {
  layout: CanvasLayout;
  title: string;
  statusLabel?: string;
  children: React.ReactNode;
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
};

/**
 * Browser-style chrome around a product screen.
 *
 * The Samyoj app is a light product (see SAMYOJ_WHATSAPP_CRM_UI_SKILL.md:
 * white primary surfaces, no dark enterprise dashboards). So the UI inside
 * this window is light, even though the film's canvas is dark. That contrast
 * is what makes the product read as real rather than as a motion graphic.
 */
export const ProductWindow: React.FC<Props> = ({
  layout,
  title,
  statusLabel,
  children,
  width = "100%",
  height = "auto",
  style,
}) => {
  const s = layout.scale;
  const barHeight = Math.round(56 * s);
  const dot = Math.round(11 * s);

  return (
    <div
      style={{
        width,
        height,
        borderRadius: Math.round(radius.lg * s),
        overflow: "hidden",
        background: neutral.surface,
        border: `1px solid ${neutral.border}`,
        boxShadow: "0 48px 110px rgba(5, 7, 20, 0.55)",
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      {/* Window bar */}
      <div
        style={{
          height: barHeight,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          gap: Math.round(8 * s),
          padding: `0 ${Math.round(20 * s)}px`,
          background: neutral.surfaceMuted,
          borderBottom: `1px solid ${neutral.border}`,
        }}
      >
        {["#E2E8F0", "#E2E8F0", "#E2E8F0"].map((c, i) => (
          <span
            key={i}
            style={{
              width: dot,
              height: dot,
              borderRadius: "50%",
              background: c,
              display: "block",
            }}
          />
        ))}
        <span
          style={{
            marginLeft: Math.round(14 * s),
            fontFamily: font.display,
            fontWeight: weight.semibold,
            fontSize: Math.round(14 * s),
            color: neutral.textMuted,
          }}
        >
          {title}
        </span>

        {statusLabel ? (
          <span
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: Math.round(8 * s),
              fontFamily: font.body,
              fontWeight: weight.bold,
              fontSize: Math.round(13 * s),
              color: support.success,
            }}
          >
            <span
              style={{
                width: Math.round(7 * s),
                height: Math.round(7 * s),
                borderRadius: "50%",
                background: support.success,
                display: "block",
              }}
            />
            {statusLabel}
          </span>
        ) : null}
      </div>

      {/* Body */}
      <div style={{ flex: 1, minHeight: 0, display: "flex" }}>{children}</div>
    </div>
  );
};
