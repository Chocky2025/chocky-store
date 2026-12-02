"use client";

import React from "react";

interface EstrellaProps {
  size?: number;
  className?: string;
}

export function EstrellaNeon({ size = 240, className = "" }: EstrellaProps) {
  return (
    <div className={`estrella-wrap ${className}`}>
      <svg
        className="estrella-svg estrella-neon"
        viewBox="0 0 240 240"
        width={size}
        height={size}
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Estrella neón"
      >
        <defs>
          <filter id="glow-rosa" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Capa exterior rosa con brillo */}
        <g className="capa-externa" filter="url(#glow-rosa)">
          <polygon
            points="120,14 151,82 225,91 171,142 185,216 120,180 55,216 69,142 15,91 89,82"
            fill="none"
            stroke="#ff2a85"
            strokeWidth="14"
            strokeLinejoin="miter"
          />
        </g>

        {/* Capa intermedia oscura */}
        <g className="capa-media">
          <polygon
            points="120,38 142,88 196,95 156,133 166,187 120,161 74,187 84,133 44,95 98,88"
            fill="none"
            stroke="#0b0b0d"
            strokeWidth="10"
            strokeLinejoin="miter"
          />
        </g>

        {/* Estrella central animable */}
        <g className="capa-centro">
          <polygon
            points="120,66 135,100 172,104 145,130 152,167 120,149 88,167 95,130 68,104 105,100"
            fill="#ff2a85"
            stroke="#ff2a85"
            strokeWidth="4"
            strokeLinejoin="miter"
          />
        </g>
      </svg>
    </div>
  );
}

export function EstrellasDobles({ size = 460, className = "" }: EstrellaProps) {
  const height = Math.round((size * 240) / 460);

  return (
    <div className={`estrella-wrap ${className}`}>
      <svg
        className="estrella-svg estrellas-dobles"
        viewBox="0 0 460 240"
        width={size}
        height={height}
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Estrellas dobles magenta y dorada"
      >
        <defs>
          <linearGradient id="grad-magenta" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#b8296a" />
            <stop offset="55%" stopColor="#6e1640" />
            <stop offset="100%" stopColor="#0a0a0a" />
          </linearGradient>

          <linearGradient id="grad-dorado" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffd500" />
            <stop offset="55%" stopColor="#8f6b00" />
            <stop offset="100%" stopColor="#0a0a0a" />
          </linearGradient>
        </defs>

        {/* Estrella izquierda: magenta / negro */}
        <g id="estrella-magenta">
          <g className="capa-externa">
            <polygon
              points="115,14 144,78 214,86 163,134 176,204 115,170 54,204 67,134 16,86 86,78"
              fill="none"
              stroke="url(#grad-magenta)"
              strokeWidth="11"
              strokeLinejoin="miter"
            />
          </g>
          <g className="capa-centro">
            <polygon
              points="115,64 129,95 163,99 138,123 145,157 115,140 85,157 92,123 67,99 101,95"
              fill="url(#grad-magenta)"
              stroke="#0a0a0a"
              strokeWidth="3"
              strokeLinejoin="miter"
            />
          </g>
        </g>

        {/* Estrella derecha: dorado / negro (posición separada de animación) */}
        <g transform="translate(230, 0)">
          <g id="estrella-dorada" className="estrella-dorada-anim">
            <g className="capa-externa">
              <polygon
                points="115,14 144,78 214,86 163,134 176,204 115,170 54,204 67,134 16,86 86,78"
                fill="none"
                stroke="url(#grad-dorado)"
                strokeWidth="11"
                strokeLinejoin="miter"
              />
            </g>
            <g className="capa-centro">
              <polygon
                points="115,64 129,95 163,99 138,123 145,157 115,140 85,157 92,123 67,99 101,95"
                fill="url(#grad-dorado)"
                stroke="#0a0a0a"
                strokeWidth="3"
                strokeLinejoin="miter"
              />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}