import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  brand,
  channel,
  font,
  neutral,
  radius,
  weight,
} from "../../brand/tokens";
import { SPRING_ENTER, stagger } from "../../brand/motion";
import type { CanvasLayout } from "../../layout";
import { Avatar, AVATAR_GRADIENTS } from "./Avatar";
import { StatusPill } from "./StatusPill";

type Bubble = {
  side: "customer" | "samyoj";
  text: string;
  meta?: string;
};

const BUBBLES: Bubble[] = [
  {
    side: "customer",
    text: "Hi! Mujhe CRM chahiye. Team mein 5 log hain aur WhatsApp inquiries zyada aati hain.",
    meta: "10:24 AM",
  },
  {
    side: "samyoj",
    text: "Samajh gaya. Aap shared inbox, contact history aur follow-ups ek workspace mein manage kar sakte hain.",
    meta: "AI-assisted · 10:25 AM",
  },
  {
    side: "customer",
    text: "Price aur demo dono share kar dijiye.",
    meta: "10:25 AM",
  },
  {
    side: "samyoj",
    text: "WhatsApp plan ₹799/month se start hota hai. Main demo request sales team ko assign kar raha hoon.",
    meta: "AI-assisted · 10:26 AM",
  },
];

type Props = {
  layout: CanvasLayout;
  startFrame?: number;
};

export const ConversationPanel: React.FC<Props> = ({
  layout,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = layout.scale;
  const local = frame - startFrame;

  return (
    <div
      style={{
        width: "100%",
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        background: neutral.bg,
        padding: Math.round(22 * s),
      }}
    >
      {/* Contact header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: Math.round(13 * s),
          paddingBottom: Math.round(16 * s),
          borderBottom: `1px solid ${neutral.border}`,
        }}
      >
        <Avatar
          initials="NS"
          size={Math.round(44 * s)}
          gradient={AVATAR_GRADIENTS[0]}
        />
        <div>
          <div
            style={{
              fontFamily: font.body,
              fontWeight: weight.bold,
              fontSize: Math.round(15 * s),
              color: neutral.textPrimary,
            }}
          >
            Nirbhay Sharma
          </div>
          <div
            style={{
              marginTop: Math.round(3 * s),
              fontFamily: font.body,
              fontSize: Math.round(12 * s),
              color: neutral.textMuted,
            }}
          >
            New lead · Sales enquiry
          </div>
        </div>
        <div style={{ marginLeft: "auto" }}>
          <StatusPill
            label="WhatsApp"
            tone="success"
            scale={s}
            icon={
              <span
                style={{
                  width: Math.round(7 * s),
                  height: Math.round(7 * s),
                  borderRadius: "50%",
                  background: channel.whatsapp,
                  display: "block",
                }}
              />
            }
          />
        </div>
      </div>

      {/* Thread */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          paddingTop: Math.round(8 * s),
          overflow: "hidden",
        }}
      >
        {BUBBLES.map((bubble, i) => {
          const p = spring({
            frame: local - stagger(i, fps, 0.42),
            fps,
            config: SPRING_ENTER,
            durationInFrames: Math.round(0.65 * fps),
          });
          const isReply = bubble.side === "samyoj";
          return (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: isReply ? "flex-end" : "flex-start",
                opacity: interpolate(p, [0, 0.6], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                transform: `translateY(${interpolate(p, [0, 1], [16 * s, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}px)`,
              }}
            >
              <div
                style={{
                  maxWidth: "74%",
                  marginTop: Math.round(13 * s),
                  padding: `${Math.round(12 * s)}px ${Math.round(14 * s)}px`,
                  borderRadius: isReply
                    ? `${Math.round(16 * s)}px ${Math.round(16 * s)}px ${Math.round(
                        5 * s
                      )}px ${Math.round(16 * s)}px`
                    : `${Math.round(16 * s)}px ${Math.round(16 * s)}px ${Math.round(
                        16 * s
                      )}px ${Math.round(5 * s)}px`,
                  background: isReply
                    ? `linear-gradient(135deg, ${brand.indigo}, ${brand.purple})`
                    : neutral.surface,
                  border: isReply ? "none" : `1px solid ${neutral.border}`,
                  boxShadow: isReply
                    ? "0 8px 20px rgba(75,46,235,0.18)"
                    : "0 4px 12px rgba(15,23,42,0.05)",
                }}
              >
                <div
                  style={{
                    fontFamily: font.body,
                    fontWeight: weight.regular,
                    fontSize: Math.round(13 * s),
                    lineHeight: 1.48,
                    color: isReply ? "#FFFFFF" : neutral.textPrimary,
                  }}
                >
                  {bubble.text}
                </div>
                <div
                  style={{
                    marginTop: Math.round(5 * s),
                    fontFamily: font.body,
                    fontWeight: weight.medium,
                    fontSize: Math.round(10 * s),
                    color: isReply ? "rgba(255,255,255,0.68)" : "#94A3B8",
                    textAlign: isReply ? "right" : "left",
                  }}
                >
                  {bubble.meta}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Composer */}
      <div
        style={{
          height: Math.round(50 * s),
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          padding: `0 ${Math.round(14 * s)}px`,
          border: `1px solid ${neutral.border}`,
          borderRadius: Math.round(radius.sm * s),
          background: neutral.surface,
          fontFamily: font.body,
          fontSize: Math.round(12 * s),
          color: "#94A3B8",
        }}
      >
        Type a reply…
        <span
          style={{
            marginLeft: "auto",
            width: Math.round(34 * s),
            height: Math.round(34 * s),
            borderRadius: Math.round(9 * s),
            background: brand.indigo,
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width={Math.round(17 * s)}
            height={Math.round(17 * s)}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m22 2-7 20-4-9-9-4 20-7Z" />
            <path d="M22 2 11 13" />
          </svg>
        </span>
      </div>
    </div>
  );
};
