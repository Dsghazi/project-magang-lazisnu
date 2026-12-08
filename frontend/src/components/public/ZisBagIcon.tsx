import React, { useId } from "react";

export type ZisBagVariant = "zakat-fitrah" | "zakat-maal" | "sedekah" | "fidyah";

/**
 * Rich 3D-styled custom SVG logos in NU Green (#006837 / #10B981) & Gold (#F59E0B / #D97706)
 * for the 4 ZIS categories on lazisnujombang.org:
 * - Zakat Fitrah: kantong berkah 3D dengan lencana bulir padi/gandum emas & kilau
 * - Zakat Maal: tangan peduli, kantong 3D, lencana 2.5% berkilau & koin emas melayang
 * - Sedekah: tangan berbagi hijau zamrud, kantong 3D, lencana hati emas & kilau kebaikan
 * - Fidyah: kantong pangan 3D dengan mangkuk sajian hangat & uap berkah
 */
export function ZisBagIcon({
  variant,
  className = "w-12 h-12",
}: {
  variant: ZisBagVariant;
  className?: string;
}) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");

  const bgGradId = `zis-bg-${uid}`;
  const ringGradId = `zis-ring-${uid}`;
  const bagTopId = `zis-bag-top-${uid}`;
  const bagBodyId = `zis-bag-body-${uid}`;
  const bagGlossId = `zis-bag-gloss-${uid}`;
  const goldGradId = `zis-gold-${uid}`;
  const goldDarkId = `zis-gold-dark-${uid}`;
  const badgeFaceId = `zis-badge-${uid}`;
  const handGoldId = `zis-hand-gold-${uid}`;
  const handGreenId = `zis-hand-green-${uid}`;
  const heartGradId = `zis-heart-${uid}`;
  const shadowId = `zis-shadow-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} zis-svg`}
      aria-hidden="true"
    >
      <defs>
        {/* Soft radial disc backdrop */}
        <radialGradient id={bgGradId} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#ECFDF5" />
          <stop offset="100%" stopColor="#D1FAE5" />
        </radialGradient>

        {/* Subtle emerald-gold outer ring */}
        <linearGradient id={ringGradId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#006837" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.5" />
        </linearGradient>

        {/* 3D Emerald bag neck */}
        <linearGradient id={bagTopId} x1="23" y1="9" x2="41" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#15803D" />
          <stop offset="55%" stopColor="#0A4D2E" />
          <stop offset="100%" stopColor="#052E16" />
        </linearGradient>

        {/* 3D Emerald bag body */}
        <linearGradient id={bagBodyId} x1="17" y1="18" x2="49" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="35%" stopColor="#006837" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>

        {/* Specular fabric gloss */}
        <linearGradient id={bagGlossId} x1="18" y1="22" x2="36" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Metallic gold gradient */}
        <linearGradient id={goldGradId} x1="20" y1="16" x2="46" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        {/* Deep amber rim */}
        <linearGradient id={goldDarkId} x1="22" y1="18" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>

        {/* Warm cream medallion */}
        <radialGradient id={badgeFaceId} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#FDE68A" />
        </radialGradient>

        {/* Warm amber caring hand */}
        <linearGradient id={handGoldId} x1="14" y1="42" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="55%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>

        {/* Emerald-teal sharing hand */}
        <linearGradient id={handGreenId} x1="14" y1="43" x2="50" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="55%" stopColor="#059669" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>

        {/* Glossy amber-coral heart */}
        <linearGradient id={heartGradId} x1="26" y1="26" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        {/* Soft drop shadow under bag */}
        <radialGradient id={shadowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#064E3B" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#064E3B" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Rich Layered Backdrop Disc */}
      <circle cx="32" cy="32" r="29" fill={`url(#${bgGradId})`} />
      <circle cx="32" cy="32" r="28.2" stroke={`url(#${ringGradId})`} strokeWidth="1.4" />
      <circle
        cx="32"
        cy="32"
        r="24.5"
        stroke="#FFFFFF"
        strokeOpacity="0.7"
        strokeWidth="0.9"
        strokeDasharray="3 3"
      />

      {variant === "zakat-fitrah" && (
        <g>
          {/* Ground shadow */}
          <ellipse cx="32" cy="53.5" rx="16" ry="3.2" fill={`url(#${shadowId})`} />

          {/* Ruffled Bag Neck */}
          <path
            d="M22.5 14C21.5 10.2 24.8 8 28 9.8C29.8 10.8 31 9 32 9C33 9 34.2 10.8 36 9.8C39.2 8 42.5 10.2 41.5 14L38.8 20.5H25.2L22.5 14Z"
            fill={`url(#${bagTopId})`}
          />
          {/* Neck crease lines */}
          <path
            d="M27.5 11.5L28.8 18.5M32 10.8V18.5M36.5 11.5L35.2 18.5"
            stroke="#34D399"
            strokeOpacity="0.32"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Plump 3D Bag Body */}
          <path
            d="M24 21H40C47.8 25 51.2 33.5 49.5 42.5C48.2 49.5 42 53.2 32 53.2C22 53.2 15.8 49.5 14.5 42.5C12.8 33.5 16.2 25 24 21Z"
            fill={`url(#${bagBodyId})`}
          />
          {/* Left specular gloss */}
          <path
            d="M24 22.8C18.2 26.2 15.5 33.4 16.8 41.2C17.4 44.8 19.6 47.4 22.8 49C19.5 45.2 18.4 39.2 19.8 33.2C21 28.4 23.2 25.2 26.2 22.8H24Z"
            fill={`url(#${bagGlossId})`}
          />

          {/* Metallic Gold Ribbon Tie & Knot */}
          <rect x="22.5" y="18.6" width="19" height="4.4" rx="2.2" fill={`url(#${goldGradId})`} />
          <rect x="29.5" y="18.2" width="5" height="5.2" rx="1.6" fill={`url(#${goldDarkId})`} />
          <rect x="30.6" y="19.1" width="2.8" height="1.4" rx="0.7" fill="#FEF3C7" />

          {/* Golden Medallion Emblem */}
          <circle
            cx="32"
            cy="38"
            r="11.2"
            fill={`url(#${badgeFaceId})`}
            stroke={`url(#${goldGradId})`}
            strokeWidth="1.6"
          />
          <circle cx="32" cy="38" r="9" stroke="#F59E0B" strokeOpacity="0.28" strokeWidth="0.9" />

          {/* Detailed Golden Wheat / Rice Stalk */}
          <path d="M32 30.2V45.8" stroke="#B45309" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="32" cy="30.6" rx="1.5" ry="2.2" fill="#F59E0B" />
          <ellipse cx="28.4" cy="34.2" rx="2.7" ry="1.45" transform="rotate(-32 28.4 34.2)" fill="#D97706" />
          <ellipse cx="35.6" cy="34.2" rx="2.7" ry="1.45" transform="rotate(32 35.6 34.2)" fill="#F59E0B" />
          <ellipse cx="28.1" cy="38.4" rx="2.8" ry="1.5" transform="rotate(-32 28.1 38.4)" fill="#D97706" />
          <ellipse cx="35.9" cy="38.4" rx="2.8" ry="1.5" transform="rotate(32 35.9 38.4)" fill="#F59E0B" />
          <ellipse cx="28.5" cy="42.6" rx="2.5" ry="1.35" transform="rotate(-32 28.5 42.6)" fill="#F59E0B" />
          <ellipse cx="35.5" cy="42.6" rx="2.5" ry="1.35" transform="rotate(32 35.5 42.6)" fill="#FBBF24" />

          {/* Twinkling Gold Sparkles */}
          <g className="zis-sparkle">
            <path
              d="M49.5 16L50.4 18.6L53 19.5L50.4 20.4L49.5 23L48.6 20.4L46 19.5L48.6 18.6L49.5 16Z"
              fill="#F59E0B"
            />
            <circle cx="14.5" cy="21" r="1.5" fill="#10B981" />
            <circle cx="51.5" cy="28" r="1.2" fill="#FBBF24" />
          </g>
        </g>
      )}

      {variant === "zakat-maal" && (
        <g>
          {/* Ground shadow */}
          <ellipse cx="32" cy="54" rx="17" ry="2.8" fill={`url(#${shadowId})`} />

          {/* Ruffled Bag Neck */}
          <path
            d="M25 12.2C24.2 9.4 26.8 7.8 29.2 9.1C30.6 9.9 31.3 8.6 32 8.6C32.7 8.6 33.4 9.9 34.8 9.1C37.2 7.8 39.8 9.4 39 12.2L37 17.5H27L25 12.2Z"
            fill={`url(#${bagTopId})`}
          />
          <path
            d="M29 10.6L29.6 16M32 10V16M35 10.6L34.4 16"
            stroke="#34D399"
            strokeOpacity="0.32"
            strokeWidth="1.1"
            strokeLinecap="round"
          />

          {/* 3D Emerald Bag Body */}
          <path
            d="M26 18.2H38C44.8 21.8 47.8 28.8 46.2 36.2C45.1 41.4 40 44.8 32 44.8C24 44.8 18.9 41.4 17.8 36.2C16.2 28.8 19.2 21.8 26 18.2Z"
            fill={`url(#${bagBodyId})`}
          />
          {/* Gloss highlight */}
          <path
            d="M26 19.6C21 22.6 18.8 28.6 19.8 35.2C20.4 38.5 22.4 41 25.2 42.3C22.4 38.8 21.6 33.4 22.8 28.2C23.8 24.2 25.6 21.4 28 19.6H26Z"
            fill={`url(#${bagGlossId})`}
          />

          {/* Gold Tie & Buckle */}
          <rect x="24.5" y="16.2" width="15" height="3.8" rx="1.9" fill={`url(#${goldGradId})`} />
          <rect x="29.8" y="15.8" width="4.4" height="4.6" rx="1.4" fill={`url(#${goldDarkId})`} />
          <rect x="30.8" y="16.6" width="2.4" height="1.2" rx="0.6" fill="#FEF3C7" />

          {/* Lustrous 2.5% Gold Seal Badge */}
          <circle
            cx="32"
            cy="31.8"
            r="9.8"
            fill={`url(#${badgeFaceId})`}
            stroke={`url(#${goldGradId})`}
            strokeWidth="1.8"
          />
          <path
            d="M25.5 26.8C28.2 23.8 33.4 23.2 37 25.4"
            stroke="#FFFFFF"
            strokeOpacity="0.85"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <text
            x="32"
            y="34.8"
            textAnchor="middle"
            fill="#92400E"
            fontSize="8.3"
            fontWeight="900"
            fontFamily="sans-serif"
            letterSpacing="-0.2"
          >
            2.5%
          </text>

          {/* Sleek 3D Caring Hand Underneath */}
          <path
            d="M13.5 45.2C13.5 43.4 15.2 42.2 17 42.8L25.5 45.8H37C39 45.8 40.5 47 40.5 48.6C40.5 49.4 40 50.1 39.2 50.5L47.8 47.6C49.5 47 51 45.8 50.6 44.3C50.2 42.9 48.6 42.2 47 42.8L38.2 45.8H25.2L16.4 42.7C14.7 42.1 13.5 43.5 13.5 45.2Z"
            fill="#0A4D2E"
            fillOpacity="0.18"
          />
          <path
            d="M14 44.4C14 42.8 15.6 41.8 17.2 42.4L25.2 45.4H36.6C38.6 45.4 40 46.6 40 48.1C40 49.3 39 50.3 37.5 50.3H25.2L15.4 47.2C14.4 46.8 14 45.7 14 44.4Z"
            fill={`url(#${handGoldId})`}
          />
          <path
            d="M37 49.4L48.4 45.6C49.8 45.1 50.6 43.8 50 42.6C49.4 41.5 47.8 41.2 46.4 41.7L36.4 45.4"
            fill={`url(#${handGoldId})`}
          />
          <path
            d="M16 44.6L24.8 47.7H37"
            stroke="#FEF3C7"
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Floating 3D Gold Coin + Sparkle */}
          <g className="zis-float-accent">
            <circle cx="49" cy="22.5" r="5.6" fill={`url(#${goldGradId})`} stroke="#FFFFFF" strokeWidth="1.4" />
            <circle cx="49" cy="22.5" r="3.4" stroke="#FEF3C7" strokeWidth="1" />
            <path d="M49 20.5V24.5M47.8 21.7H50.2" stroke="#92400E" strokeWidth="1.1" strokeLinecap="round" />
          </g>
          <path
            className="zis-sparkle"
            d="M14.5 18L15.2 20L17.2 20.7L15.2 21.4L14.5 23.4L13.8 21.4L11.8 20.7L13.8 20L14.5 18Z"
            fill="#F59E0B"
          />
        </g>
      )}

      {variant === "sedekah" && (
        <g>
          {/* Ground shadow */}
          <ellipse cx="32" cy="54" rx="17" ry="2.8" fill={`url(#${shadowId})`} />

          {/* Ruffled Bag Neck */}
          <path
            d="M25 12.2C24.2 9.4 26.8 7.8 29.2 9.1C30.6 9.9 31.3 8.6 32 8.6C32.7 8.6 33.4 9.9 34.8 9.1C37.2 7.8 39.8 9.4 39 12.2L37 17.5H27L25 12.2Z"
            fill={`url(#${bagTopId})`}
          />
          <path
            d="M29 10.6L29.6 16M32 10V16M35 10.6L34.4 16"
            stroke="#34D399"
            strokeOpacity="0.32"
            strokeWidth="1.1"
            strokeLinecap="round"
          />

          {/* 3D Emerald Bag Body */}
          <path
            d="M26 18.2H38C44.8 21.8 47.8 28.8 46.2 36.2C45.1 41.4 40 44.8 32 44.8C24 44.8 18.9 41.4 17.8 36.2C16.2 28.8 19.2 21.8 26 18.2Z"
            fill={`url(#${bagBodyId})`}
          />
          <path
            d="M26 19.6C21 22.6 18.8 28.6 19.8 35.2C20.4 38.5 22.4 41 25.2 42.3C22.4 38.8 21.6 33.4 22.8 28.2C23.8 24.2 25.6 21.4 28 19.6H26Z"
            fill={`url(#${bagGlossId})`}
          />

          {/* Gold Tie & Buckle */}
          <rect x="24.5" y="16.2" width="15" height="3.8" rx="1.9" fill={`url(#${goldGradId})`} />
          <rect x="29.8" y="15.8" width="4.4" height="4.6" rx="1.4" fill={`url(#${goldDarkId})`} />
          <rect x="30.8" y="16.6" width="2.4" height="1.2" rx="0.6" fill="#FEF3C7" />

          {/* Warm Medallion + Glossy Heart */}
          <circle
            cx="32"
            cy="31.6"
            r="9.4"
            fill={`url(#${badgeFaceId})`}
            stroke={`url(#${goldGradId})`}
            strokeWidth="1.5"
          />
          <path
            d="M32 37.3C32 37.3 25.8 33.5 25.8 29.4C25.8 27.4 27.4 25.9 29.3 25.9C30.5 25.9 31.4 26.5 32 27.5C32.6 26.5 33.5 25.9 34.7 25.9C36.6 25.9 38.2 27.4 38.2 29.4C38.2 33.5 32 37.3 32 37.3Z"
            fill={`url(#${heartGradId})`}
          />
          {/* Heart highlight */}
          <path
            d="M28.2 28.5C28.5 27.6 29.2 27.2 29.9 27.2"
            stroke="#FFFBEB"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Emerald-Teal Caring Hand */}
          <path
            d="M14 45.2C14 43.6 15.6 42.6 17.2 43.2L26 46.2H38.6C40.4 46.2 41.8 47.4 41.8 48.8C41.8 50.1 40.6 51.2 39 51.2H24.2L15.3 48C14.4 47.6 14 46.5 14 45.2Z"
            fill={`url(#${handGreenId})`}
          />
          <path
            d="M38.2 50.2L49.2 46.4C50.6 45.9 51.4 44.6 50.8 43.4C50.2 42.3 48.6 42 47.2 42.5L37.4 46.2"
            fill={`url(#${handGreenId})`}
          />
          <path
            d="M16 45.3L25.4 48.4H38.5"
            stroke="#A7F3D0"
            strokeOpacity="0.7"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Radiant Gold Sparkles & Mini Floating Heart */}
          <g className="zis-float-accent">
            <path
              d="M49.5 18L50.5 20.8L53.3 21.8L50.5 22.8L49.5 25.6L48.5 22.8L45.7 21.8L48.5 20.8L49.5 18Z"
              fill="#F59E0B"
            />
            <path
              d="M15.2 24.5C15.2 24.5 12.6 22.9 12.6 21.1C12.6 20.2 13.3 19.6 14.1 19.6C14.6 19.6 15 19.9 15.2 20.3C15.4 19.9 15.8 19.6 16.3 19.6C17.1 19.6 17.8 20.2 17.8 21.1C17.8 22.9 15.2 24.5 15.2 24.5Z"
              fill="#F59E0B"
              fillOpacity="0.9"
            />
          </g>
        </g>
      )}

      {variant === "fidyah" && (
        <g>
          {/* Ground shadow */}
          <ellipse cx="32" cy="53.5" rx="16" ry="3.2" fill={`url(#${shadowId})`} />

          {/* Ruffled Bag Neck */}
          <path
            d="M22.5 14C21.5 10.2 24.8 8 28 9.8C29.8 10.8 31 9 32 9C33 9 34.2 10.8 36 9.8C39.2 8 42.5 10.2 41.5 14L38.8 20.5H25.2L22.5 14Z"
            fill={`url(#${bagTopId})`}
          />
          <path
            d="M27.5 11.5L28.8 18.5M32 10.8V18.5M36.5 11.5L35.2 18.5"
            stroke="#34D399"
            strokeOpacity="0.32"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Plump 3D Bag Body */}
          <path
            d="M24 21H40C47.8 25 51.2 33.5 49.5 42.5C48.2 49.5 42 53.2 32 53.2C22 53.2 15.8 49.5 14.5 42.5C12.8 33.5 16.2 25 24 21Z"
            fill={`url(#${bagBodyId})`}
          />
          <path
            d="M24 22.8C18.2 26.2 15.5 33.4 16.8 41.2C17.4 44.8 19.6 47.4 22.8 49C19.5 45.2 18.4 39.2 19.8 33.2C21 28.4 23.2 25.2 26.2 22.8H24Z"
            fill={`url(#${bagGlossId})`}
          />

          {/* Metallic Gold Ribbon Tie & Knot */}
          <rect x="22.5" y="18.6" width="19" height="4.4" rx="2.2" fill={`url(#${goldGradId})`} />
          <rect x="29.5" y="18.2" width="5" height="5.2" rx="1.6" fill={`url(#${goldDarkId})`} />
          <rect x="30.6" y="19.1" width="2.8" height="1.4" rx="0.7" fill="#FEF3C7" />

          {/* Warm Medallion */}
          <circle
            cx="32"
            cy="38"
            r="11.2"
            fill={`url(#${badgeFaceId})`}
            stroke={`url(#${goldGradId})`}
            strokeWidth="1.6"
          />

          {/* Mound of Warm Rice / Meal inside Bowl */}
          <path
            d="M25.8 38.6C25.8 35.8 28.5 34.4 32 34.4C35.5 34.4 38.2 35.8 38.2 38.6H25.8Z"
            fill="#FFFBEB"
            stroke="#F59E0B"
            strokeWidth="0.9"
          />

          {/* Sleek 3D Golden Bowl */}
          <path
            d="M24.2 38.4H39.8C39.8 42.6 36.4 44.9 32 44.9C27.6 44.9 24.2 42.6 24.2 38.4Z"
            fill={`url(#${goldGradId})`}
          />
          {/* Bowl highlight & pedestal */}
          <path
            d="M25.6 39.5H38.4"
            stroke="#FEF3C7"
            strokeOpacity="0.8"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <rect x="27.8" y="44.6" width="8.4" height="2" rx="1" fill={`url(#${goldDarkId})`} />

          {/* Rising Warm Steam Wisps */}
          <g className="zis-steam">
            <path
              d="M28.6 33.4C28.6 31.9 29.8 31.9 29.8 30.4M32 33.1C32 31.6 33.2 31.6 33.2 30.1M35.4 33.4C35.4 31.9 36.6 31.9 36.6 30.4"
              stroke="#B45309"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>

          {/* Twinkling Gold Sparkle */}
          <g className="zis-sparkle">
            <path
              d="M49.5 16L50.4 18.6L53 19.5L50.4 20.4L49.5 23L48.6 20.4L46 19.5L48.6 18.6L49.5 16Z"
              fill="#F59E0B"
            />
            <circle cx="14.5" cy="22" r="1.4" fill="#10B981" />
          </g>
        </g>
      )}
    </svg>
  );
}
