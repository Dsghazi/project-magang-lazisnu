import React from "react";

export type ZisBagVariant = "zakat-fitrah" | "zakat-maal" | "sedekah" | "fidyah";

export function ZisBagIcon({
  variant,
  className = "w-12 h-12",
}: {
  variant: ZisBagVariant;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {variant === "zakat-fitrah" && (
        <g>
          <rect x="4" y="4" width="56" height="56" rx="16" fill="#006837" />
          <path
            d="M32 49V17"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M32 14C34.8 16.4 35.6 19.6 32 23C28.4 19.6 29.2 16.4 32 14Z"
            fill="#FBBF24"
          />
          <path
            d="M30 27C24.5 26.8 20.5 23.8 19.5 19.5C24.5 19.5 28.8 22.4 30 27Z"
            fill="#FBBF24"
          />
          <path
            d="M34 27C39.5 26.8 43.5 23.8 44.5 19.5C39.5 19.5 35.2 22.4 34 27Z"
            fill="#FDE68A"
          />
          <path
            d="M30 35.5C24 35.3 19.5 32.2 18.5 27.6C24 27.6 28.6 30.8 30 35.5Z"
            fill="#FDE68A"
          />
          <path
            d="M34 35.5C40 35.3 44.5 32.2 45.5 27.6C40 27.6 35.4 30.8 34 35.5Z"
            fill="#FBBF24"
          />
          <path
            d="M30 44C24.5 43.8 20.4 40.9 19.5 36.6C24.5 36.6 28.8 39.5 30 44Z"
            fill="#FBBF24"
          />
          <path
            d="M34 44C39.5 43.8 43.6 40.9 44.5 36.6C39.5 36.6 35.2 39.5 34 44Z"
            fill="#FDE68A"
          />
          <path
            d="M21 50H43"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </g>
      )}

      {variant === "zakat-maal" && (
        <g>
          <rect x="4" y="4" width="56" height="56" rx="16" fill="#0A4D2E" />
          <rect
            x="14"
            y="22"
            width="36"
            height="27"
            rx="6"
            fill="#FFFFFF"
          />
          <path
            d="M14 27C14 23.7 16.7 21 20 21H42C45.3 21 48 23.7 48 27"
            stroke="#FBBF24"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle
            cx="32"
            cy="35.5"
            r="9.5"
            fill="#F59E0B"
            stroke="#0A4D2E"
            strokeWidth="2.4"
          />
          <path
            d="M32 30.5V40.5M29.2 33.4C29.2 32.1 30.4 31.3 32 31.3C33.6 31.3 34.8 32.1 34.8 33.3C34.8 34.5 33.6 35.1 32 35.4C30.4 35.7 29.2 36.3 29.2 37.6C29.2 38.9 30.4 39.7 32 39.7C33.6 39.7 34.8 38.9 34.8 37.6"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="44" cy="16" r="5" fill="#FBBF24" />
          <path
            d="M44 13.5V18.5M41.5 16H46.5"
            stroke="#0A4D2E"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      )}

      {variant === "sedekah" && (
        <g>
          <rect x="4" y="4" width="56" height="56" rx="16" fill="#D97706" />
          <path
            d="M32 37.5C32 37.5 19 29.8 19 21.6C19 17.6 22.1 14.5 26 14.5C28.6 14.5 30.7 15.8 32 18C33.3 15.8 35.4 14.5 38 14.5C41.9 14.5 45 17.6 45 21.6C45 29.8 32 37.5 32 37.5Z"
            fill="#FFFFFF"
          />
          <path
            d="M14 43.5C14 41.6 15.6 40.3 17.5 40.9L26 43.5H39.5C41.4 43.5 43 44.9 43 46.7C43 48.5 41.4 49.8 39.5 49.8H24.2L15.6 47C14.6 46.6 14 45.2 14 43.5Z"
            fill="#FEF3C7"
          />
          <path
            d="M39 48.8L48.8 44.7C50.3 44.1 51.1 42.5 50.4 41.1C49.7 39.8 48 39.4 46.5 40L37.5 43.8"
            fill="#FEF3C7"
          />
        </g>
      )}

      {variant === "fidyah" && (
        <g>
          <rect x="4" y="4" width="56" height="56" rx="16" fill="#0F766E" />
          <path
            d="M25 22C25 19.5 27.2 19.5 27.2 17M32 21C32 18.5 34.2 18.5 34.2 16M39 22C39 19.5 41.2 19.5 41.2 17"
            stroke="#FDE68A"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M17 31C17 26.8 23.6 24.5 32 24.5C40.4 24.5 47 26.8 47 31H17Z"
            fill="#FBBF24"
          />
          <path
            d="M15 32H49C49 41.5 41.8 47.5 32 47.5C22.2 47.5 15 41.5 15 32Z"
            fill="#FFFFFF"
          />
          <rect x="23" y="48.5" width="18" height="3.8" rx="1.9" fill="#FDE68A" />
        </g>
      )}
    </svg>
  );
}
