import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneBackdrop } from "../components/SceneBackdrop";
import { Eyebrow } from "../components/Eyebrow";
import { KineticTitle } from "../components/KineticTitle";
import { BodyCopy } from "../components/BodyCopy";
import { Caption } from "../components/Caption";
import { dark, font, gradient, weight } from "../brand/tokens";
import { SPRING_ENTER, sceneFade, stagger } from "../brand/motion";
import type { SceneProps } from "./scene-types";

/**
 * Outcome uses verified product facts rather than invented performance
 * metrics: three connected channels, one shared workspace, one customer view.
 */
const FACTS = [
  { value: "3", label: "connected channels", note: "WhatsApp · Instagram · Facebook" },
  { value: "1", label: "shared inbox", note: "for the whole team" },
  { value: "1", label: "customer view", note: "history, owner and next step" },
] as const;

export const OutcomeScene: React.FC<SceneProps> = ({
  copy,
  layout,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = layout.scale;
  const fade = sceneFade({ frame, fps, durationInFrames });
  const stacked = layout.stacked;

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <SceneBackdrop layout={layout} variant="gradient" />

      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: `${layout.gutterY}px ${layout.gutterX}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <Eyebrow text={copy.eyebrow ?? ""} layout={layout} delay={Math.round(0.05 * fps)} />
        <div style={{ height: Math.round(24 * s) }} />
        <div style={{ display: "flex", justifyContent: "center" }}>
          <KineticTitle
            text={copy.title}
            accentText={copy.accent}
            layout={layout}
            fontSize={stacked ? 86 : 104}
            delay={Math.round(0.15 * fps)}
          />
        </div>
        {copy.body ? (
          <div style={{ marginTop: Math.round(26 * s) }}>
            <BodyCopy
              text={copy.body}
              layout={layout}
              fontSize={stacked ? 25 : 27}
              delay={Math.round(0.65 * fps)}
              maxWidth={900}
            />
          </div>
        ) : null}

        <div
          style={{
            width: "100%",
            maxWidth: Math.round(1260 * s),
            marginTop: Math.round(54 * s),
            display: "grid",
            gridTemplateColumns: stacked ? "1fr" : "repeat(3, 1fr)",
            border: `1px solid ${dark.border}`,
            borderRadius: Math.round(26 * s),
            background: "rgba(255,255,255,0.035)",
            overflow: "hidden",
          }}
        >
          {FACTS.map((fact, i) => {
            const p = spring({
              frame: frame - Math.round(1.05 * fps) - stagger(i, fps, 0.16),
              fps,
              config: SPRING_ENTER,
              durationInFrames: Math.round(0.65 * fps),
            });
            return (
              <div
                key={fact.label}
                style={{
                  padding: `${Math.round(28 * s)}px ${Math.round(34 * s)}px`,
                  borderRight:
                    !stacked && i < FACTS.length - 1 ? `1px solid ${dark.border}` : "none",
                  borderBottom:
                    stacked && i < FACTS.length - 1 ? `1px solid ${dark.border}` : "none",
                  opacity: interpolate(p, [0, 0.6], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                  transform: `translateY(${interpolate(p, [0, 1], [20 * s, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: font.display,
                    fontWeight: weight.extrabold,
                    fontSize: Math.round(58 * s),
                    lineHeight: 1,
                    letterSpacing: "-0.05em",
                    background: gradient.headlineOnDark,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  {fact.value}
                </div>
                <div
                  style={{
                    marginTop: Math.round(10 * s),
                    fontFamily: font.body,
                    fontWeight: weight.bold,
                    fontSize: Math.round(18 * s),
                    color: dark.text,
                  }}
                >
                  {fact.label}
                </div>
                <div
                  style={{
                    marginTop: Math.round(5 * s),
                    fontFamily: font.body,
                    fontSize: Math.round(14 * s),
                    color: dark.textMuted,
                  }}
                >
                  {fact.note}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Caption text={copy.caption} layout={layout} exitAt={durationInFrames} />
    </AbsoluteFill>
  );
};
