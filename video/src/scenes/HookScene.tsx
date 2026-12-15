import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneBackdrop } from "../components/SceneBackdrop";
import { Eyebrow } from "../components/Eyebrow";
import { KineticTitle } from "../components/KineticTitle";
import { BodyCopy } from "../components/BodyCopy";
import { Caption } from "../components/Caption";
import { ChannelIcon, type ChannelName } from "../components/ui/ChannelIcon";
import { dark, font, neutral, radius, weight } from "../brand/tokens";
import { EASE_IN_OUT, SPRING_CHIP, sceneFade } from "../brand/motion";
import type { SceneProps } from "./scene-types";

const NOTIFICATIONS: Array<{
  channel: ChannelName;
  title: string;
  message: string;
  unread: string;
  x: number;
  y: number;
}> = [
  {
    channel: "whatsapp",
    title: "WhatsApp",
    message: "Product available hai?",
    unread: "4",
    x: -58,
    y: -190,
  },
  {
    channel: "instagram",
    title: "Instagram",
    message: "Can I get a demo?",
    unread: "7",
    x: 96,
    y: -45,
  },
  {
    channel: "facebook",
    title: "Facebook",
    message: "Still waiting for details…",
    unread: "3",
    x: -8,
    y: 118,
  },
];

/**
 * 0–5 s: recognisable problem, no fake statistic.
 *
 * Copy lands before frame 60 (2 seconds at 30 fps). The Samyoj HUD already
 * holds the brand bug. Three notifications arrive from real supported
 * channels, then visually tighten into one stack to set up the reveal.
 */
export const HookScene: React.FC<SceneProps> = ({
  copy,
  layout,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = sceneFade({ frame, fps, durationInFrames });
  const stacked = layout.stacked;
  const s = layout.scale;

  const converge = interpolate(
    frame,
    [Math.round(2.7 * fps), Math.round(4.2 * fps)],
    [0, 1],
    {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <SceneBackdrop layout={layout} variant="dark-vibrant" />

      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: `${layout.gutterY}px ${layout.gutterX}px`,
          display: "grid",
          gridTemplateColumns: stacked ? "1fr" : "1.02fr 0.98fr",
          gridTemplateRows: stacked ? "auto 1fr" : "1fr",
          gap: stacked ? Math.round(56 * s) : Math.round(100 * s),
          alignItems: "center",
        }}
      >
        {/* Copy */}
        <div style={{ position: "relative", zIndex: 4 }}>
          <Eyebrow text={copy.eyebrow ?? ""} layout={layout} delay={Math.round(0.1 * fps)} />
          <div style={{ height: Math.round(25 * s) }} />
          <KineticTitle
            text={copy.title}
            accentText={copy.accent}
            layout={layout}
            fontSize={stacked ? 82 : 74}
            delay={Math.round(0.25 * fps)}
          />
          {copy.body ? (
            <>
              <div style={{ height: Math.round(28 * s) }} />
              <BodyCopy
                text={copy.body}
                layout={layout}
                fontSize={stacked ? 26 : 26}
                delay={Math.round(0.75 * fps)}
                maxWidth={720}
              />
            </>
          ) : null}
        </div>

        {/* Notification storm */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: stacked ? Math.round(640 * s) : Math.round(650 * s),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Phone slabs create a realistic source for the floating alerts. */}
          {[0, 1].map((i) => {
            const entrance = spring({
              frame: frame - Math.round((0.3 + i * 0.15) * fps),
              fps,
              config: { damping: 180, stiffness: 110, mass: 1 },
              durationInFrames: Math.round(0.8 * fps),
            });
            const side = i === 0 ? -110 : 80;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: Math.round(310 * s),
                  height: Math.round(560 * s),
                  borderRadius: Math.round(44 * s),
                  background: i === 0 ? "#0D1327" : "#11172E",
                  border: `${Math.round(6 * s)}px solid ${dark.surfaceRaised}`,
                  boxShadow: "0 42px 90px rgba(0,0,0,0.48)",
                  opacity: interpolate(entrance, [0, 0.5], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                  transform: `translate(calc(-50% + ${side * s}px), -50%) rotate(${
                    i === 0 ? -8 : 8
                  }deg) scale(${interpolate(entrance, [0, 1], [0.88, 1], {
                    extrapolateLeft: "clamp",
                  })})`,
                }}
              >
                {/* speaker notch */}
                <div
                  style={{
                    width: Math.round(110 * s),
                    height: Math.round(24 * s),
                    margin: "0 auto",
                    borderRadius: `0 0 ${Math.round(18 * s)}px ${Math.round(18 * s)}px`,
                    background: dark.surfaceRaised,
                  }}
                />
                <div style={{ padding: Math.round(24 * s) }}>
                  {[0, 1, 2, 3].map((r) => (
                    <div
                      key={r}
                      style={{
                        width: r % 2 === 0 ? "72%" : "52%",
                        height: Math.round(11 * s),
                        marginBottom: Math.round(14 * s),
                        borderRadius: 12,
                        background: "rgba(148,163,196,0.16)",
                      }}
                    />
                  ))}
                  {[0, 1, 2].map((r) => (
                    <div
                      key={`b-${r}`}
                      style={{
                        width: r === 1 ? "62%" : "78%",
                        height: Math.round(55 * s),
                        marginTop: Math.round(18 * s),
                        marginLeft: r === 1 ? "auto" : 0,
                        borderRadius: Math.round(radius.md * s),
                        background:
                          r === 1 ? "rgba(75,46,235,0.22)" : "rgba(255,255,255,0.06)",
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {/* Notifications */}
          {NOTIFICATIONS.map((n, i) => {
            const p = spring({
              frame: frame - Math.round((0.95 + i * 0.34) * fps),
              fps,
              config: SPRING_CHIP,
            });
            const initialX = n.x * s;
            const initialY = n.y * s;
            const x = interpolate(converge, [0, 1], [initialX, (i - 1) * 18 * s], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const y = interpolate(converge, [0, 1], [initialY, (i - 1) * 24 * s], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            return (
              <div
                key={n.title}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: Math.round(300 * s),
                  padding: `${Math.round(15 * s)}px ${Math.round(17 * s)}px`,
                  borderRadius: Math.round(16 * s),
                  background: "rgba(24,32,60,0.95)",
                  border: "1px solid rgba(255,255,255,0.10)",
                  boxShadow: "0 20px 50px rgba(0,0,0,0.36)",
                  display: "grid",
                  gridTemplateColumns: "auto 1fr auto",
                  gap: Math.round(11 * s),
                  alignItems: "center",
                  opacity: interpolate(p, [0, 0.35], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                  transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${interpolate(
                    p,
                    [0, 1],
                    [0.74, 1],
                    { extrapolateLeft: "clamp" }
                  )})`,
                  zIndex: 10 + i,
                }}
              >
                <ChannelIcon name={n.channel} size={Math.round(26 * s)} />
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontFamily: font.body,
                      fontWeight: weight.bold,
                      fontSize: Math.round(14 * s),
                      color: "#FFFFFF",
                      marginBottom: Math.round(3 * s),
                    }}
                  >
                    {n.title}
                  </div>
                  <div
                    style={{
                      fontFamily: font.body,
                      fontSize: Math.round(12 * s),
                      color: dark.textMuted,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {n.message}
                  </div>
                </div>
                <span
                  style={{
                    width: Math.round(25 * s),
                    height: Math.round(25 * s),
                    borderRadius: "50%",
                    background: "#EF4444",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: font.body,
                    fontWeight: weight.bold,
                    fontSize: Math.round(11 * s),
                  }}
                >
                  {n.unread}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <Caption text={copy.caption} layout={layout} exitAt={durationInFrames} />
    </AbsoluteFill>
  );
};
