import { useId } from "react";

/**
 * Every product picture is drawn here as inline SVG. No image files, no
 * external requests: the store stays self-contained and nothing can 404.
 */
const drawings = {
  headphones: (
    <>
      <path d="M62 86V78a38 38 0 0 1 76 0v8" />
      <rect x="50" y="78" width="22" height="32" rx="10" />
      <rect x="128" y="78" width="22" height="32" rx="10" />
    </>
  ),
  charger: (
    <>
      <rect x="68" y="52" width="64" height="58" rx="12" />
      <path d="M86 52v-9M114 52v-9" />
      <rect x="86" y="74" width="28" height="7" rx="3.5" />
      <circle cx="100" cy="95" r="5" />
    </>
  ),
  powerbank: (
    <>
      <rect x="62" y="40" width="76" height="70" rx="12" />
      <path d="M105 54l-11 21h9l-3 17 15-23h-10z" />
      <rect x="76" y="94" width="48" height="6" rx="3" />
    </>
  ),
  microphone: (
    <>
      <rect x="85" y="36" width="30" height="56" rx="15" />
      <path d="M85 58h30M85 70h30" />
      <path d="M72 74v6a28 28 0 0 0 56 0v-6" />
      <path d="M100 108v14M84 122h32" />
    </>
  ),
  mug: (
    <>
      <path d="M66 58h56v28a28 26 0 0 1-56 0z" />
      <path d="M122 66a14 14 0 0 1 0 26" />
      <path d="M86 44c6-6-6-12 0-18M106 44c6-6-6-12 0-18" />
    </>
  ),
  lamp: (
    <>
      <path d="M74 72l18-32h16l18 32z" />
      <path d="M100 72v32" />
      <rect x="74" y="104" width="52" height="9" rx="4.5" />
    </>
  ),
  board: (
    <>
      <rect x="56" y="44" width="88" height="68" rx="9" />
      <rect x="66" y="54" width="68" height="48" rx="6" />
      <circle cx="128" cy="60" r="4" />
      <path d="M78 78h32" />
    </>
  ),
  skillet: (
    <>
      <circle cx="92" cy="78" r="34" />
      <circle cx="92" cy="78" r="26" />
      <rect x="122" y="72" width="42" height="13" rx="6.5" />
    </>
  ),
  tote: (
    <>
      <path d="M62 62h76l-9 58H71z" />
      <path d="M80 62v-8a20 20 0 0 1 40 0v8" />
      <path d="M76 94h48" />
    </>
  ),
  sneaker: (
    <>
      <path d="M46 104v-6c0-8 6-12 15-14l16-5 13-16 14 6 3 11 21 6c9 2 14 7 14 14v4z" />
      <path d="M46 98h96" />
      <path d="M85 77l10 6M79 85l10 6" />
    </>
  ),
  shirt: (
    <>
      <path d="M78 42l-18 8-9 24 13 6 6-12v48h60V68l6 12 13-6-9-24-18-8-6 6H84z" />
      <path d="M84 42l16 10 16-10" />
      <path d="M100 74v26" />
      <path d="M76 82h12v11H76zM112 82h12v11h-12z" />
    </>
  ),
  mat: (
    <>
      <rect x="50" y="62" width="100" height="36" rx="18" />
      <ellipse cx="50" cy="80" rx="11" ry="18" />
      <path d="M50 67a9.5 13 0 0 0 0 26" />
      <path d="M120 62v36" />
    </>
  ),
  dumbbell: (
    <>
      <path d="M56 80h88" />
      <rect x="44" y="56" width="14" height="48" rx="5" />
      <rect x="142" y="56" width="14" height="48" rx="5" />
      <rect x="62" y="63" width="11" height="34" rx="4" />
      <rect x="127" y="63" width="11" height="34" rx="4" />
    </>
  )
};

export default function ProductArt({ product, className = "" }) {
  const uid = useId().replace(/[:]/g, "");
  const gradientId = `art-${uid}`;
  const [from, to] = product.tone;

  return (
    <svg
      className={`art ${className}`.trim()}
      viewBox="0 0 200 150"
      role="img"
      aria-label={`Illustration of ${product.name}`}
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="200" height="150" fill={`url(#${gradientId})`} />
      <circle cx="152" cy="34" r="46" fill="#ffffff" opacity="0.35" />
      <g
        fill="none"
        stroke="#081a33"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.82"
      >
        {drawings[product.art] || drawings.mug}
      </g>
    </svg>
  );
}
