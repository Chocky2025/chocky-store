"use client";

import React from "react";

interface HoodieVisualProps {
  variant?: "backstage" | "starlight" | "tour";
  imageUrl?: string;
  alt: string;
}

export function HoodieVisual({
  variant = "backstage",
  imageUrl,
  alt,
}: HoodieVisualProps) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    );
  }

  const palette =
    variant === "starlight"
      ? {
          bgTop: "#1a0e18",
          bgBottom: "#0b0b0f",
          hoodieFill: "#1c1922",
          hoodieStroke: "#ff2a85",
          accent: "#ff2a85",
          pocketStroke: "#3a2b3d",
        }
      : variant === "tour"
      ? {
          bgTop: "#1a160c",
          bgBottom: "#0b0b0e",
          hoodieFill: "#151519",
          hoodieStroke: "#ffd500",
          accent: "#ffd500",
          pocketStroke: "#332c18",
        }
      : {
          bgTop: "#16161e",
          bgBottom: "#0a0a0d",
          hoodieFill: "#121216",
          hoodieStroke: "#e4e4e7",
          accent: "#ff2a85",
          pocketStroke: "#27272a",
        };

  return (
    <div
      className="flex h-full w-full items-center justify-center p-4"
      style={{
        background: `linear-gradient(180deg, ${palette.bgTop} 0%, ${palette.bgBottom} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 240 220"
        className="h-full w-auto max-h-56 transition-transform duration-500 group-hover:scale-105"
        role="img"
        aria-label={alt}
      >
        <path
          d="M84 44 C84 22, 156 22, 156 44 C166 54, 168 68, 158 76 L82 76 C72 68, 74 54, 84 44 Z"
          fill={palette.hoodieFill}
          stroke={palette.hoodieStroke}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M96 58 Q120 74 144 58"
          fill="none"
          stroke={palette.accent}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="106"
          y1="66"
          x2="106"
          y2="104"
          stroke={palette.accent}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="134"
          y1="66"
          x2="134"
          y2="104"
          stroke={palette.accent}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M82 74 L32 104 L48 148 L76 134 L76 196 L164 196 L164 134 L192 148 L208 104 L158 74 L144 82 Q120 96 96 82 Z"
          fill={palette.hoodieFill}
          stroke={palette.hoodieStroke}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <line
          x1="44"
          y1="138"
          x2="54"
          y2="152"
          stroke={palette.accent}
          strokeWidth="3"
        />
        <line
          x1="196"
          y1="138"
          x2="186"
          y2="152"
          stroke={palette.accent}
          strokeWidth="3"
        />
        <line
          x1="76"
          y1="184"
          x2="164"
          y2="184"
          stroke={palette.accent}
          strokeWidth="3"
        />
        <path
          d="M88 146 L152 146 L158 178 L82 178 Z"
          fill="none"
          stroke={palette.pocketStroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <polygon
          points="120,104 123.5,112 132,113 125.8,119 127.4,127.5 120,123.4 112.6,127.5 114.2,119 108,113 116.5,112"
          fill={palette.accent}
        />
      </svg>
    </div>
  );
}