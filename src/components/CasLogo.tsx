import React from "react";

interface CasLogoProps {
  className?: string;
  showShadow?: boolean;
}

export default function CasLogo({ className = "h-10 w-10", showShadow = true }: CasLogoProps) {
  return (
    <svg
      viewBox="0 0 512 512"
      className={`${className} transition-transform duration-300 hover:scale-105`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      id="cas-server-svg-logo"
    >
      <defs>
        {/* Beautiful, premium radial gradient for liquid marble swirl */}
        <radialGradient id="purpleSwirl" cx="45%" cy="35%" r="65%" fx="30%" fy="25%">
          <stop offset="0%" stopColor="#d8b4fe" /> {/* Lavender */}
          <stop offset="25%" stopColor="#a855f7" /> {/* Vibrant Purple */}
          <stop offset="55%" stopColor="#6b21a8" /> {/* Royal Violet */}
          <stop offset="85%" stopColor="#3b0764" /> {/* Deep Purple-Black */}
          <stop offset="100%" stopColor="#1e1b4b" /> {/* Midnight Indigo */}
        </radialGradient>

        {/* Gradients for swirling paths to simulate fluid dynamics */}
        <linearGradient id="fluidGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f472b6" stopOpacity="0.4" /> {/* Pink */}
          <stop offset="50%" stopColor="#c084fc" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#4c1d95" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="fluidGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.5" /> {/* Light Violet */}
          <stop offset="70%" stopColor="#581c87" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#090514" stopOpacity="0.8" />
        </linearGradient>

        <linearGradient id="fluidGrad3" x1="10%" y1="90%" x2="90%" y2="10%">
          <stop offset="0%" stopColor="#3b0764" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#d8b4fe" stopOpacity="0.1" />
        </linearGradient>

        {/* Pure silver text gradient with polished bevel effect */}
        <linearGradient id="silverText" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="25%" stopColor="#f1f5f9" />
          <stop offset="65%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>

        {/* Polished drop shadow filter */}
        <filter id="dropShadow" x="-10%" y="-10%" width="125%" height="125%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000000" floodOpacity="0.65" />
        </filter>

        {/* Specular lighting for a glossy, glassy overlay */}
        <filter id="glossyOverlay" x="0" y="0" width="1" height="1">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feSpecularLighting in="blur" specularExponent="40" specularConstant="1.5" surfaceScale="5" lightingColor="#ffffff" result="light">
            <feDistantLight azimuth="225" elevation="60" />
          </feSpecularLighting>
          <feComposite in="SourceGraphic" in2="light" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" />
        </filter>
      </defs>

      {/* Main Base Circular Background */}
      <circle cx="256" cy="256" r="240" fill="url(#purpleSwirl)" filter={showShadow ? "url(#dropShadow)" : undefined} />

      {/* Swirling Liquid Waves / Fluid Layers */}
      {/* Wave 1: Large sweeping background swirl */}
      <path
        d="M 60 256 C 60 110, 150 70, 256 60 C 380 48, 440 130, 452 220 C 380 140, 270 120, 190 210 C 110 300, 210 400, 120 440 C 85 400, 60 330, 60 256 Z"
        fill="url(#fluidGrad1)"
        opacity="0.85"
      />

      {/* Wave 2: Complementary dark purple vortex swirl */}
      <path
        d="M 256 60 C 370 60, 452 140, 452 256 C 452 380, 350 440, 280 450 C 360 320, 310 240, 220 200 C 130 160, 90 250, 120 120 C 150 80, 200 60, 256 60 Z"
        fill="url(#fluidGrad2)"
        opacity="0.9"
      />

      {/* Wave 3: Inner soft lavender swirl to highlight text region */}
      <path
        d="M 140 380 C 180 320, 240 340, 300 280 C 360 220, 330 150, 380 100 C 420 140, 452 200, 452 256 C 452 360, 360 452, 256 452 C 200 452, 160 420, 140 380 Z"
        fill="url(#fluidGrad3)"
        opacity="0.5"
      />

      {/* Glossy light reflections/shimmers on the circle edge */}
      <path
        d="M 76 180 A 240 240 0 0 1 380 76"
        stroke="#ffffff"
        strokeWidth="6"
        strokeLinecap="round"
        strokeOpacity="0.15"
        fill="none"
      />
      
      <path
        d="M 96 150 A 240 240 0 0 1 350 96"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinecap="round"
        strokeOpacity="0.1"
        fill="none"
      />

      {/* Logo Typography Group with Drop Shadow */}
      <g filter="url(#dropShadow)">
        {/* 'C.A.S' Core text centered beautifully */}
        {/* We use separate letters & dots for absolute, pixel-perfect alignment as in the user's image */}
        
        {/* Letter C */}
        <text
          x="125"
          y="300"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="140"
          fill="url(#silverText)"
          letterSpacing="-2"
        >
          C
        </text>

        {/* Dot 1 */}
        <circle cx="233" cy="272" r="13" fill="#cbd5e1" opacity="0.95" />

        {/* Letter A */}
        <text
          x="256"
          y="300"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="140"
          fill="url(#silverText)"
          letterSpacing="-2"
        >
          A
        </text>

        {/* Dot 2 */}
        <circle cx="343" cy="272" r="13" fill="#cbd5e1" opacity="0.95" />

        {/* Letter S */}
        <text
          x="387"
          y="300"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="140"
          fill="url(#silverText)"
          letterSpacing="-2"
        >
          S
        </text>

        {/* 'Server' Subtext positioned below C.A.S with wide, premium letter spacing */}
        <text
          x="256"
          y="368"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="700"
          fontSize="36"
          fill="#ffffff"
          letterSpacing="4"
          opacity="0.95"
        >
          Server
        </text>
      </g>
      
      {/* Subtle bottom-right sparkle reflection to matching the uploaded image aesthetics */}
      <g transform="translate(410, 440)" opacity="0.8">
        <path d="M 0 -15 C 0 -5, 5 0, 15 0 C 5 0, 0 5, 0 15 C 0 5, -5 0, -15 0 C -5 0, 0 -5, 0 -15 Z" fill="#ffffff" />
      </g>
    </svg>
  );
}
