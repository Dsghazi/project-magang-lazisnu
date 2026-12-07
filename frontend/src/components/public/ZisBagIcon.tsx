import React from "react";

export type ZisBagVariant = "zakat-fitrah" | "zakat-maal" | "sedekah" | "fidyah";

/**
 * Distinct custom SVG illustrations in NU Green (#006837) & Gold (#D97706)
 * for the 4 ZIS categories on lazisnujombang.org:
 * - Zakat Fitrah: kantong gandum/beras
 * - Zakat Maal: tangan & kantong emas 2.5%
 * - Sedekah: tangan & kantong hati/sedekah
 * - Fidyah: kantong fidyah pangan
 */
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
      {/* Soft NU Green backdrop circle */}
      <circle cx="32" cy="32" r="28" fill="#ECFDF5" />

      {variant === "zakat-fitrah" && (
        <g>
          {/* Kantong Beras / Gandum */}
          <path
            d="M23 14C22 10.5 25 8.5 28 10C30 11 31 9.5 32 9.5C33 9.5 34 11 36 10C39 8.5 42 10.5 41 14L38.5 20H25.5L23 14Z"
            fill="#0A4D2E"
          />
          <path
            d="M24 21H40C47.5 25 51 33.5 49.5 42.5C48.3 49.4 42.2 53 32 53C21.8 53 15.7 49.4 14.5 42.5C13 33.5 16.5 25 24 21Z"
            fill="#006837"
          />
          <rect x="23" y="19" width="18" height="4" rx="2" fill="#D97706" />
          {/* Bulir gandum/beras emas di tengah */}
          <circle cx="32" cy="38" r="10.5" fill="#FEF3C7" />
          <path d="M32 30.5V45.5" stroke="#B45309" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="28.5" cy="34" rx="2.5" ry="1.4" transform="rotate(-30 28.5 34)" fill="#D97706" />
          <ellipse cx="35.5" cy="34" rx="2.5" ry="1.4" transform="rotate(30 35.5 34)" fill="#D97706" />
          <ellipse cx="28.5" cy="38.2" rx="2.5" ry="1.4" transform="rotate(-30 28.5 38.2)" fill="#D97706" />
          <ellipse cx="35.5" cy="38.2" rx="2.5" ry="1.4" transform="rotate(30 35.5 38.2)" fill="#D97706" />
          <ellipse cx="28.5" cy="42.4" rx="2.3" ry="1.3" transform="rotate(-30 28.5 42.4)" fill="#F59E0B" />
          <ellipse cx="35.5" cy="42.4" rx="2.3" ry="1.3" transform="rotate(30 35.5 42.4)" fill="#F59E0B" />
        </g>
      )}

      {variant === "zakat-maal" && (
        <g>
          {/* Kantong Emas 2.5% */}
          <path
            d="M25 12C24.2 9.5 26.8 8 29 9.2C30.5 10 31.3 8.8 32 8.8C32.7 8.8 33.5 10 35 9.2C37.2 8 39.8 9.5 39 12L37 17H27L25 12Z"
            fill="#0A4D2E"
          />
          <path
            d="M26 18H38C44.5 21.5 47.5 28.5 46 36C45 41.2 40 44.5 32 44.5C24 44.5 19 41.2 18 36C16.5 28.5 19.5 21.5 26 18Z"
            fill="#006837"
          />
          <rect x="25" y="16.2" width="14" height="3.5" rx="1.75" fill="#D97706" />
          {/* Lencana Emas 2.5% */}
          <circle cx="32" cy="32" r="9.5" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
          <text
            x="32"
            y="35"
            textAnchor="middle"
            fill="#B45309"
            fontSize="8.2"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            2.5%
          </text>
          {/* Tangan menadah di bawah kantong */}
          <path
            d="M14 44.5C14 43 15.5 42 17 42.5L25 45.5H36.5C38.5 45.5 40 46.8 40 48.3C40 49.5 39 50.5 37.5 50.5H25L15.5 47.5C14.5 47 14 45.8 14 44.5Z"
            fill="#D97706"
          />
          <path
            d="M36 46.5L47.5 43.2C49 42.8 50.5 43.8 50.5 45.3C50.5 46.4 49.8 47.4 48.7 47.8L37 51.5H23.5L15 48.2"
            stroke="#0A4D2E"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Koin emas kecil */}
          <circle cx="48.5" cy="23.5" r="5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.4" />
          <circle cx="48.5" cy="23.5" r="2.5" stroke="#FEF3C7" strokeWidth="1" />
        </g>
      )}

      {variant === "sedekah" && (
        <g>
          {/* Kantong Sedekah */}
          <path
            d="M25 12C24.2 9.5 26.8 8 29 9.2C30.5 10 31.3 8.8 32 8.8C32.7 8.8 33.5 10 35 9.2C37.2 8 39.8 9.5 39 12L37 17H27L25 12Z"
            fill="#0A4D2E"
          />
          <path
            d="M26 18H38C44.5 21.5 47.5 28.5 46 36C45 41.2 40 44.5 32 44.5C24 44.5 19 41.2 18 36C16.5 28.5 19.5 21.5 26 18Z"
            fill="#006837"
          />
          <rect x="25" y="16.2" width="14" height="3.5" rx="1.75" fill="#D97706" />
          {/* Ikon Hati Emas di dalam kantong */}
          <circle cx="32" cy="31.5" r="9" fill="#FEF3C7" />
          <path
            d="M32 36.8C32 36.8 26.2 33.2 26.2 29.4C26.2 27.6 27.6 26.2 29.4 26.2C30.5 26.2 31.4 26.8 32 27.7C32.6 26.8 33.5 26.2 34.6 26.2C36.4 26.2 37.8 27.6 37.8 29.4C37.8 33.2 32 36.8 32 36.8Z"
            fill="#D97706"
          />
          {/* Tangan berbagi di bawah */}
          <path
            d="M14 45.5C14 44 15.6 43 17.2 43.6L26 46.5H39C40.5 46.5 42 47.6 42 49C42 50.4 40.8 51.5 39.2 51.5H23.5L15.2 48.3C14.4 47.9 14 46.8 14 45.5Z"
            fill="#10B981"
          />
          <path
            d="M38 47L48.5 43.8C49.8 43.4 51 44.4 51 45.7C51 46.8 50.2 47.7 49.1 48.1L39 51.5H23.5L14.8 48.2"
            stroke="#006837"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Kilau kebaikan emas */}
          <path
            d="M49 20V25M46.5 22.5H51.5"
            stroke="#D97706"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      )}

      {variant === "fidyah" && (
        <g>
          {/* Kantong Fidyah Pangan */}
          <path
            d="M23 14C22 10.5 25 8.5 28 10C30 11 31 9.5 32 9.5C33 9.5 34 11 36 10C39 8.5 42 10.5 41 14L38.5 20H25.5L23 14Z"
            fill="#0A4D2E"
          />
          <path
            d="M24 21H40C47.5 25 51 33.5 49.5 42.5C48.3 49.4 42.2 53 32 53C21.8 53 15.7 49.4 14.5 42.5C13 33.5 16.5 25 24 21Z"
            fill="#006837"
          />
          <rect x="23" y="19" width="18" height="4" rx="2" fill="#D97706" />
          {/* Mangkuk pangan hangat */}
          <circle cx="32" cy="38" r="10.5" fill="#FEF3C7" />
          <path
            d="M24.5 38.5H39.5C39.5 42.8 36.2 45 32 45C27.8 45 24.5 42.8 24.5 38.5Z"
            fill="#D97706"
          />
          <rect x="27.5" y="44.8" width="9" height="1.8" rx="0.9" fill="#B45309" />
          <path
            d="M28.5 35.2C28.5 33.6 29.8 33.6 29.8 32M32 35.2C32 33.6 33.3 33.6 33.3 32M35.5 35.2C35.5 33.6 36.8 33.6 36.8 32"
            stroke="#B45309"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}
