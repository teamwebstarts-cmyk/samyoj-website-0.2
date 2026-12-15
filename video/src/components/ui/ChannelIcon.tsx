import React from "react";
import { channel } from "../../brand/tokens";

export type ChannelName = "whatsapp" | "instagram" | "facebook" | "ads";

type Props = {
  name: ChannelName;
  size: number;
};

/**
 * Channel glyphs.
 *
 * Deliberately simplified line icons, not the official brand logos. The
 * film identifies which channel a conversation came from without
 * reproducing Meta trademarks or implying endorsement.
 */
export const ChannelIcon: React.FC<Props> = ({ name, size }) => {
  const stroke = {
    whatsapp: channel.whatsapp,
    instagram: channel.instagramPink,
    facebook: channel.facebook,
    ads: channel.metaAds,
  }[name];

  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke,
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    style: { display: "block", flexShrink: 0 },
  };

  if (name === "whatsapp") {
    return (
      <svg {...common}>
        <path d="M20.5 11.6a8 8 0 0 1-11.9 7L4 20l1.5-4.4A8 8 0 1 1 20.5 11.6Z" />
        <path d="M9 10.2c.3 1.6 1.9 3.5 3.6 4.1l1-1.1 1.6.7" />
      </svg>
    );
  }

  if (name === "instagram") {
    return (
      <svg {...common}>
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="3.8" />
        <circle cx="17.2" cy="6.8" r="0.9" fill={stroke} stroke="none" />
      </svg>
    );
  }

  if (name === "facebook") {
    return (
      <svg {...common}>
        <path d="M20.5 11.4A8.5 8.5 0 0 1 8.4 19L3.5 20.6l1.7-4.6A8.5 8.5 0 1 1 20.5 11.4Z" />
        <path d="m7.8 13.6 3.1-3.9 2.8 2 3-2.6" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <path d="M4 19V5" />
      <path d="M4 19h16" />
      <path d="m8 15 3.2-4.4 3 2L19.5 6" />
    </svg>
  );
};
