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
import { SPRING_ENTER, stagger } from "../../brand/motion";
import type { CanvasLayout } from "../../layout";
import { Avatar, AVATAR_GRADIENTS } from "./Avatar";
import { StatusPill } from "./StatusPill";

type Props = {
  layout: CanvasLayout;
  startFrame?: number;
};

const INFO = [
  ["LEAD SOURCE", "WhatsApp enquiry"],
  ["OWNER", "Riya · Sales"],
  ["INTEREST", "WhatsApp CRM"],
  ["NEXT ACTION", "Product demo"],
] as const;

const ACTIVITY = [
  ["Customer requested a demo", "Conversation saved with the contact", "Now"],
  ["Follow-up planned", "Tomorrow · 3:00 PM", "1m"],
  ["Internal note added", "Interested in the WhatsApp plan", "2m"],
] as const;

export const LeadContextCard: React.FC<Props> = ({
  layout,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = layout.scale;
  const local = frame - startFrame;

  const animated = (index: number): React.CSSProperties => {
    const p = spring({
      frame: local - stagger(index, fps, 0.11),
      fps,
      config: SPRING_ENTER,
      durationInFrames: Math.round(0.6 * fps),
    });
    return {
      opacity: interpolate(p, [0, 0.6], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
      transform: `translateY(${interpolate(p, [0, 1], [16 * s, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}px)`,
    };
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        padding: Math.round(25 * s),
        background: neutral.surface,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Profile */}
      <div
        style={{
          ...animated(0),
          display: "flex",
          alignItems: "center",
          gap: Math.round(14 * s),
          paddingBottom: Math.round(18 * s),
          borderBottom: `1px solid ${neutral.border}`,
        }}
      >
        <Avatar
          initials="NS"
          size={Math.round(56 * s)}
          gradient={AVATAR_GRADIENTS[0]}
        />
        <div>
          <div
            style={{
              fontFamily: font.display,
              fontWeight: weight.bold,
              fontSize: Math.round(19 * s),
              color: neutral.textPrimary,
            }}
          >
            Nirbhay Sharma
          </div>
          <div
            style={{
              marginTop: Math.round(4 * s),
              fontFamily: font.body,
              fontSize: Math.round(12 * s),
              color: neutral.textMuted,
            }}
          >
            +91 98••• ••821 · Sales enquiry
          </div>
        </div>
        <div style={{ marginLeft: "auto" }}>
          <StatusPill label="FOLLOW-UP DUE" tone="warning" scale={s} />
        </div>
      </div>

      {/* Info tiles */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: Math.round(12 * s),
          margin: `${Math.round(20 * s)}px 0`,
        }}
      >
        {INFO.map(([label, value], i) => (
          <div
            key={label}
            style={{
              ...animated(i + 1),
              minHeight: Math.round(82 * s),
              padding: Math.round(14 * s),
              border: `1px solid ${neutral.border}`,
              borderRadius: Math.round(radius.md * s),
              background: neutral.bg,
            }}
          >
            <div
              style={{
                fontFamily: font.body,
                fontWeight: weight.bold,
                fontSize: Math.round(10 * s),
                letterSpacing: "0.09em",
                color: "#94A3B8",
                marginBottom: Math.round(7 * s),
              }}
            >
              {label}
            </div>
            <div
              style={{
                fontFamily: font.body,
                fontWeight: weight.semibold,
                fontSize: Math.round(14 * s),
                color: neutral.textPrimary,
              }}
            >
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Activity */}
      <div
        style={{
          fontFamily: font.body,
          fontWeight: weight.bold,
          fontSize: Math.round(10 * s),
          letterSpacing: "0.1em",
          color: "#94A3B8",
          marginBottom: Math.round(7 * s),
        }}
      >
        RECENT ACTIVITY
      </div>

      {ACTIVITY.map(([title, detail, time], i) => (
        <div
          key={title}
          style={{
            ...animated(i + 5),
            display: "grid",
            gridTemplateColumns: "auto 1fr auto",
            gap: Math.round(11 * s),
            alignItems: "start",
            padding: `${Math.round(10 * s)}px 0`,
          }}
        >
          <div
            style={{
              width: Math.round(29 * s),
              height: Math.round(29 * s),
              borderRadius: Math.round(9 * s),
              background: "rgba(75,46,235,0.09)",
              color: brand.indigo,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: font.body,
              fontWeight: weight.bold,
              fontSize: Math.round(13 * s),
            }}
          >
            {i === 0 ? "↗" : i === 1 ? "◷" : "≡"}
          </div>
          <div>
            <div
              style={{
                fontFamily: font.body,
                fontWeight: weight.semibold,
                fontSize: Math.round(13 * s),
                color: neutral.textPrimary,
                marginBottom: Math.round(3 * s),
              }}
            >
              {title}
            </div>
            <div
              style={{
                fontFamily: font.body,
                fontSize: Math.round(11 * s),
                color: neutral.textMuted,
              }}
            >
              {detail}
            </div>
          </div>
          <div
            style={{
              fontFamily: font.body,
              fontSize: Math.round(10 * s),
              color: "#94A3B8",
            }}
          >
            {time}
          </div>
        </div>
      ))}

      {/* Highlight */}
      <div
        style={{
          ...animated(9),
          marginTop: "auto",
          padding: `${Math.round(13 * s)}px ${Math.round(15 * s)}px`,
          borderRadius: Math.round(radius.md * s),
          background: "linear-gradient(135deg, rgba(75,46,235,0.09), rgba(122,59,255,0.06))",
          border: "1px solid rgba(75,46,235,0.18)",
          display: "flex",
          alignItems: "center",
          gap: Math.round(10 * s),
        }}
      >
        <span
          style={{
            width: Math.round(8 * s),
            height: Math.round(8 * s),
            borderRadius: "50%",
            background: support.success,
            display: "block",
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontFamily: font.body,
            fontWeight: weight.semibold,
            fontSize: Math.round(13 * s),
            color: brand.indigo,
          }}
        >
          Next action: Demo tomorrow at 3:00 PM
        </span>
      </div>
    </div>
  );
};
