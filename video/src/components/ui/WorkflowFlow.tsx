import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  brand,
  font,
  neutral,
  radius,
  support,
  weight,
} from "../../brand/tokens";
import { EASE_IN_OUT, SPRING_ENTER, stagger } from "../../brand/motion";
import type { CanvasLayout } from "../../layout";
import { StatusPill } from "./StatusPill";

const STEPS = [
  {
    number: "01",
    title: "New enquiry",
    body: "Conversation and contact details arrive together.",
    meta: "CAPTURED",
    tone: "brand" as const,
  },
  {
    number: "02",
    title: "Clear ownership",
    body: "The right teammate sees the context and chat history.",
    meta: "ASSIGNED",
    tone: "info" as const,
  },
  {
    number: "03",
    title: "Visible follow-up",
    body: "The next action stays clear to the whole team.",
    meta: "PLANNED",
    tone: "success" as const,
  },
] as const;

type Props = {
  layout: CanvasLayout;
  startFrame?: number;
};

export const WorkflowFlow: React.FC<Props> = ({
  layout,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = layout.scale;
  const local = frame - startFrame;
  const stacked = layout.stacked;

  const cardStyle = (index: number): React.CSSProperties => {
    const p = spring({
      frame: local - stagger(index, fps, 0.4),
      fps,
      config: SPRING_ENTER,
      durationInFrames: Math.round(0.7 * fps),
    });
    return {
      opacity: interpolate(p, [0, 0.6], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
      transform: `translateY(${interpolate(p, [0, 1], [34 * s, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}px)`,
    };
  };

  const connectorProgress = (index: number) =>
    interpolate(
      local,
      [Math.round((1.4 + index * 0.8) * fps), Math.round((2.2 + index * 0.8) * fps)],
      [0, 1],
      {
        easing: EASE_IN_OUT,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }
    );

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: stacked ? "1fr" : "1fr 82px 1fr 82px 1fr",
        gridTemplateRows: stacked ? "1fr 46px 1fr 46px 1fr" : "1fr",
        alignItems: "stretch",
        width: "100%",
        gap: 0,
      }}
    >
      {STEPS.map((step, i) => (
        <React.Fragment key={step.number}>
          <div
            style={{
              ...cardStyle(i),
              position: "relative",
              minHeight: Math.round((stacked ? 170 : 280) * s),
              padding: Math.round(26 * s),
              borderRadius: Math.round(radius.lg * s),
              border: `1px solid ${neutral.border}`,
              background: neutral.surface,
              boxShadow: "0 22px 60px rgba(8,11,26,0.25)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                width: Math.round(40 * s),
                height: Math.round(40 * s),
                borderRadius: Math.round(12 * s),
                background: "rgba(75,46,235,0.09)",
                border: "1px solid rgba(75,46,235,0.22)",
                color: brand.indigo,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: font.display,
                fontWeight: weight.bold,
                fontSize: Math.round(14 * s),
                marginBottom: Math.round(20 * s),
              }}
            >
              {step.number}
            </div>

            <div
              style={{
                fontFamily: font.display,
                fontWeight: weight.bold,
                fontSize: Math.round(26 * s),
                letterSpacing: "-0.02em",
                color: neutral.textPrimary,
                marginBottom: Math.round(10 * s),
              }}
            >
              {step.title}
            </div>

            <div
              style={{
                fontFamily: font.body,
                fontSize: Math.round(15 * s),
                lineHeight: 1.5,
                color: neutral.textMuted,
              }}
            >
              {step.body}
            </div>

            <div style={{ marginTop: "auto", paddingTop: Math.round(18 * s) }}>
              <StatusPill label={step.meta} tone={step.tone} scale={s} />
            </div>
          </div>

          {i < STEPS.length - 1 ? (
            <div
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: stacked ? "50%" : 0,
                  right: stacked ? undefined : 0,
                  top: stacked ? 0 : "50%",
                  bottom: stacked ? 0 : undefined,
                  width: stacked ? Math.round(2 * s) : undefined,
                  height: stacked ? undefined : Math.round(2 * s),
                  background: "rgba(75,46,235,0.17)",
                  transform: stacked ? "translateX(-50%)" : "translateY(-50%)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: stacked ? "50%" : 0,
                  top: stacked ? 0 : "50%",
                  width: stacked ? Math.round(4 * s) : `${connectorProgress(i) * 100}%`,
                  height: stacked ? `${connectorProgress(i) * 100}%` : Math.round(4 * s),
                  maxHeight: stacked ? "100%" : undefined,
                  background: `linear-gradient(${stacked ? "180deg" : "90deg"}, ${brand.indigo}, ${brand.purple})`,
                  transform: stacked ? "translateX(-50%)" : "translateY(-50%)",
                  borderRadius: 10,
                }}
              />
              <span
                style={{
                  zIndex: 2,
                  width: Math.round(25 * s),
                  height: Math.round(25 * s),
                  borderRadius: "50%",
                  background: brand.indigo,
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: Math.round(14 * s),
                  fontWeight: weight.bold,
                  opacity: connectorProgress(i),
                  boxShadow: "0 0 18px rgba(75,46,235,0.42)",
                }}
              >
                {stacked ? "↓" : "→"}
              </span>
            </div>
          ) : null}
        </React.Fragment>
      ))}
    </div>
  );
};
