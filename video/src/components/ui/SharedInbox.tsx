import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  brand,
  channel,
  font,
  neutral,
  radius,
  support,
  weight,
} from "../../brand/tokens";
import { SPRING_ENTER, stagger } from "../../brand/motion";
import type { CanvasLayout } from "../../layout";
import { Avatar, AVATAR_GRADIENTS } from "./Avatar";
import { ChannelIcon, type ChannelName } from "./ChannelIcon";
import { StatusPill } from "./StatusPill";

type Conversation = {
  initials: string;
  name: string;
  preview: string;
  time: string;
  channel: ChannelName;
  unread?: number;
  active?: boolean;
};

/**
 * Fictional demo data. Matches the convention used on samyoj.com/features:
 * "Samyoj product screen - fictional demo data".
 */
const CONVERSATIONS: Conversation[] = [
  {
    initials: "NS",
    name: "Nirbhay Sharma",
    preview: "Could you share the CRM details?",
    time: "now",
    channel: "whatsapp",
    unread: 2,
    active: true,
  },
  {
    initials: "PK",
    name: "Priya Kapoor",
    preview: "Monthly plan ka price kya hai?",
    time: "2m",
    channel: "instagram",
    unread: 1,
  },
  {
    initials: "RS",
    name: "Rohan Shah",
    preview: "Is onboarding support included?",
    time: "8m",
    channel: "facebook",
  },
  {
    initials: "AM",
    name: "Ananya Mehta",
    preview: "Demo book karni thi is week.",
    time: "14m",
    channel: "whatsapp",
  },
  {
    initials: "VG",
    name: "Vikram Gupta",
    preview: "Thanks, details mil gaye.",
    time: "31m",
    channel: "instagram",
  },
];

const NAV_ITEMS = [
  { label: "Inbox", badge: "14", active: true },
  { label: "Contacts" },
  { label: "Campaigns" },
  { label: "Automations" },
  { label: "Reports" },
];

type Props = {
  layout: CanvasLayout;
  /** Frame at which the inbox content starts animating in. */
  startFrame?: number;
  /** Hide sidebar on narrow canvases. */
  compact?: boolean;
};

export const SharedInbox: React.FC<Props> = ({
  layout,
  startFrame = 0,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = layout.scale;
  const local = frame - startFrame;

  const rowStyle = (index: number): React.CSSProperties => {
    const progress = spring({
      frame: local - stagger(index, fps, 0.1),
      fps,
      config: SPRING_ENTER,
      durationInFrames: Math.round(0.6 * fps),
    });

    return {
      opacity: interpolate(progress, [0, 0.6], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
      transform: `translateX(${interpolate(progress, [0, 1], [-26 * s, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}px)`,
    };
  };

  return (
    <div style={{ display: "flex", width: "100%", minHeight: 0 }}>
      {/* Sidebar */}
      {!compact ? (
        <aside
          style={{
            width: Math.round(214 * s),
            flexShrink: 0,
            padding: `${Math.round(22 * s)}px ${Math.round(16 * s)}px`,
            borderRight: `1px solid ${neutral.border}`,
            background: neutral.bg,
          }}
        >
          <div
            style={{
              fontFamily: font.body,
              fontSize: Math.round(11 * s),
              fontWeight: weight.extrabold,
              letterSpacing: "0.12em",
              color: "#94A3B8",
              margin: `0 ${Math.round(10 * s)}px ${Math.round(12 * s)}px`,
            }}
          >
            WORKSPACE
          </div>

          {NAV_ITEMS.map((item, i) => {
            const style = rowStyle(i);
            return (
              <div
                key={item.label}
                style={{
                  ...style,
                  display: "flex",
                  alignItems: "center",
                  gap: Math.round(10 * s),
                  padding: `${Math.round(11 * s)}px ${Math.round(12 * s)}px`,
                  borderRadius: Math.round(radius.sm * s),
                  background: item.active ? "rgba(75,46,235,0.09)" : "transparent",
                  color: item.active ? brand.indigo : neutral.textMuted,
                  fontFamily: font.body,
                  fontWeight: item.active ? weight.bold : weight.medium,
                  fontSize: Math.round(14 * s),
                  marginBottom: Math.round(3 * s),
                }}
              >
                <span
                  style={{
                    width: Math.round(7 * s),
                    height: Math.round(7 * s),
                    borderRadius: 3,
                    background: item.active ? brand.indigo : "#CBD5E1",
                    display: "block",
                    flexShrink: 0,
                  }}
                />
                {item.label}
                {item.badge ? (
                  <span
                    style={{
                      marginLeft: "auto",
                      padding: `${Math.round(2 * s)}px ${Math.round(7 * s)}px`,
                      borderRadius: radius.pill,
                      background: "rgba(75,46,235,0.14)",
                      color: brand.indigo,
                      fontSize: Math.round(11 * s),
                      fontWeight: weight.bold,
                    }}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </div>
            );
          })}

          <div
            style={{
              fontFamily: font.body,
              fontSize: Math.round(11 * s),
              fontWeight: weight.extrabold,
              letterSpacing: "0.12em",
              color: "#94A3B8",
              margin: `${Math.round(26 * s)}px ${Math.round(10 * s)}px ${Math.round(
                12 * s
              )}px`,
            }}
          >
            CHANNELS
          </div>

          {(
            [
              ["whatsapp", "WhatsApp", channel.whatsapp],
              ["instagram", "Instagram", channel.instagramPink],
              ["facebook", "Facebook", channel.facebook],
            ] as const
          ).map(([key, label, color], i) => {
            const style = rowStyle(NAV_ITEMS.length + i);
            return (
              <div
                key={key}
                style={{
                  ...style,
                  display: "flex",
                  alignItems: "center",
                  gap: Math.round(9 * s),
                  padding: `${Math.round(8 * s)}px ${Math.round(12 * s)}px`,
                  fontFamily: font.body,
                  fontSize: Math.round(13 * s),
                  color: neutral.textMuted,
                }}
              >
                <span
                  style={{
                    width: Math.round(8 * s),
                    height: Math.round(8 * s),
                    borderRadius: "50%",
                    background: color,
                    display: "block",
                  }}
                />
                {label}
              </div>
            );
          })}
        </aside>
      ) : null}

      {/* Conversation list */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          background: neutral.surface,
        }}
      >
        {/* Search */}
        <div
          style={{
            margin: Math.round(18 * s),
            height: Math.round(40 * s),
            display: "flex",
            alignItems: "center",
            gap: Math.round(10 * s),
            padding: `0 ${Math.round(14 * s)}px`,
            border: `1px solid ${neutral.border}`,
            borderRadius: Math.round(radius.sm * s),
            background: neutral.bg,
            fontFamily: font.body,
            fontSize: Math.round(13 * s),
            color: "#94A3B8",
          }}
        >
          <svg
            width={Math.round(15 * s)}
            height={Math.round(15 * s)}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          Search conversations
        </div>

        {/* Rows */}
        {CONVERSATIONS.map((c, i) => {
          const style = rowStyle(i + 2);
          return (
            <div
              key={c.name}
              style={{
                ...style,
                display: "grid",
                gridTemplateColumns: "auto 1fr auto",
                gap: Math.round(12 * s),
                alignItems: "center",
                padding: `${Math.round(15 * s)}px ${Math.round(18 * s)}px`,
                borderTop: `1px solid ${neutral.surfaceMuted}`,
                background: c.active
                  ? "linear-gradient(90deg, rgba(75,46,235,0.07), transparent)"
                  : "transparent",
                boxShadow: c.active
                  ? `inset ${Math.round(3 * s)}px 0 0 ${brand.indigo}`
                  : undefined,
              }}
            >
              <div style={{ position: "relative" }}>
                <Avatar
                  initials={c.initials}
                  size={Math.round(42 * s)}
                  gradient={AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length]!}
                />
                <span
                  style={{
                    position: "absolute",
                    right: Math.round(-3 * s),
                    bottom: Math.round(-3 * s),
                    width: Math.round(18 * s),
                    height: Math.round(18 * s),
                    borderRadius: "50%",
                    background: neutral.surface,
                    border: `1.5px solid ${neutral.border}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ChannelIcon name={c.channel} size={Math.round(11 * s)} />
                </span>
              </div>

              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontFamily: font.body,
                    fontWeight: weight.bold,
                    fontSize: Math.round(14 * s),
                    color: neutral.textPrimary,
                    marginBottom: Math.round(4 * s),
                  }}
                >
                  {c.name}
                </div>
                <div
                  style={{
                    fontFamily: font.body,
                    fontSize: Math.round(12.5 * s),
                    color: neutral.textMuted,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {c.preview}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: Math.round(6 * s),
                }}
              >
                <span
                  style={{
                    fontFamily: font.body,
                    fontSize: Math.round(11 * s),
                    color: "#94A3B8",
                  }}
                >
                  {c.time}
                </span>
                {c.unread ? (
                  <span
                    style={{
                      minWidth: Math.round(19 * s),
                      height: Math.round(19 * s),
                      padding: `0 ${Math.round(5 * s)}px`,
                      borderRadius: radius.pill,
                      background: support.success,
                      color: "#FFFFFF",
                      fontFamily: font.body,
                      fontWeight: weight.bold,
                      fontSize: Math.round(11 * s),
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {c.unread}
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
