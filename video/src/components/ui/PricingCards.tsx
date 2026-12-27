import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  brand,
  font,
  gradient,
  neutral,
  radius,
  support,
  weight,
} from "../../brand/tokens";
import { SPRING_ENTER, SPRING_POP, stagger } from "../../brand/motion";
import type { CanvasLayout } from "../../layout";

const PLANS = [
  {
    name: "Launch",
    tag: "14-DAY TRIAL",
    price: "₹0",
    period: "/14 days",
    sub: "Then choose WhatsApp or Multi-channel",
    features: ["1 WhatsApp number", "1 teammate", "100 contacts"],
  },
  {
    name: "WhatsApp",
    tag: "MOST POPULAR",
    price: "₹799",
    period: "/month",
    sub: "Billed monthly",
    features: ["1 WhatsApp number", "5 teammates", "10,000 contacts"],
    featured: true,
  },
  {
    name: "Multi-channel",
    tag: "ALL CHANNELS",
    price: "₹1,499",
    period: "/month",
    sub: "WhatsApp + Instagram + Facebook",
    features: ["3 connected channels", "5 teammates", "10,000 contacts"],
  },
] as const;

type Props = {
  layout: CanvasLayout;
  startFrame?: number;
};

export const PricingCards: React.FC<Props> = ({
  layout,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = layout.scale;
  const local = frame - startFrame;
  const stacked = layout.stacked;

  return (
    <div
      style={{
        width: "100%",
        display: "grid",
        gridTemplateColumns: stacked ? "1fr" : "repeat(3, 1fr)",
        gap: Math.round(20 * s),
      }}
    >
      {PLANS.map((plan, i) => {
        const config = plan.featured ? SPRING_POP : SPRING_ENTER;
        const p = spring({
          frame: local - stagger(i, fps, 0.16),
          fps,
          config,
          durationInFrames: Math.round(0.75 * fps),
        });
        const scale = plan.featured
          ? interpolate(p, [0, 1], [0.86, 1], {
              extrapolateLeft: "clamp",
            })
          : 1;

        return (
          <div
            key={plan.name}
            style={{
              minHeight: Math.round((stacked ? 220 : 390) * s),
              padding: Math.round(28 * s),
              borderRadius: Math.round(radius.lg * s),
              border: plan.featured
                ? `1.5px solid ${brand.indigo}`
                : `1px solid ${neutral.border}`,
              background: plan.featured
                ? "linear-gradient(145deg, #FFFFFF, #F5F2FF)"
                : neutral.surface,
              boxShadow: plan.featured
                ? "0 34px 86px rgba(75,46,235,0.26)"
                : "0 20px 50px rgba(8,11,26,0.18)",
              opacity: interpolate(p, [0, 0.5], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translateY(${interpolate(p, [0, 1], [34 * s, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}px) scale(${scale})`,
              display: "flex",
              flexDirection: "column",
              position: "relative",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: Math.round(10 * s),
              }}
            >
              <span
                style={{
                  fontFamily: font.display,
                  fontWeight: weight.bold,
                  fontSize: Math.round(18 * s),
                  color: neutral.textPrimary,
                }}
              >
                {plan.name}
              </span>
              <span
                style={{
                  padding: `${Math.round(6 * s)}px ${Math.round(10 * s)}px`,
                  borderRadius: radius.pill,
                  background: plan.featured ? gradient.button : neutral.surfaceMuted,
                  color: plan.featured ? "#FFFFFF" : neutral.textMuted,
                  fontFamily: font.body,
                  fontWeight: weight.extrabold,
                  fontSize: Math.round(10 * s),
                  letterSpacing: "0.05em",
                  whiteSpace: "nowrap",
                }}
              >
                {plan.tag}
              </span>
            </div>

            <div
              style={{
                marginTop: Math.round(28 * s),
                display: "flex",
                alignItems: "baseline",
                gap: Math.round(7 * s),
              }}
            >
              <span
                style={{
                  fontFamily: font.display,
                  fontWeight: weight.extrabold,
                  fontSize: Math.round(50 * s),
                  lineHeight: 1,
                  letterSpacing: "-0.04em",
                  color: plan.featured ? brand.indigo : neutral.textPrimary,
                }}
              >
                {plan.price}
              </span>
              <span
                style={{
                  fontFamily: font.body,
                  fontWeight: weight.semibold,
                  fontSize: Math.round(14 * s),
                  color: neutral.textMuted,
                }}
              >
                {plan.period}
              </span>
            </div>

            <div
              style={{
                marginTop: Math.round(8 * s),
                minHeight: Math.round(40 * s),
                fontFamily: font.body,
                fontSize: Math.round(13 * s),
                lineHeight: 1.4,
                color: neutral.textMuted,
              }}
            >
              {plan.sub}
            </div>

            <div
              style={{
                height: 1,
                background: neutral.border,
                margin: `${Math.round(20 * s)}px 0`,
              }}
            />

            {plan.features.map((feature) => (
              <div
                key={feature}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: Math.round(9 * s),
                  marginBottom: Math.round(12 * s),
                  fontFamily: font.body,
                  fontWeight: weight.medium,
                  fontSize: Math.round(13 * s),
                  color: neutral.textPrimary,
                }}
              >
                <span
                  style={{
                    width: Math.round(19 * s),
                    height: Math.round(19 * s),
                    borderRadius: "50%",
                    background: "rgba(16,185,129,0.10)",
                    color: support.success,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: weight.bold,
                    fontSize: Math.round(11 * s),
                    flexShrink: 0,
                  }}
                >
                  ✓
                </span>
                {feature}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};
