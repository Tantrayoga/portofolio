/*
  Shared paint. Light comes from the upper left throughout, which is what lets
  flat vector shapes read as rounded forms.
*/
export function AvatarDefs() {
  return (
    <defs>
      <linearGradient id="av-skin" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0" stopColor="#e7b78f" />
        <stop offset="0.5" stopColor="#d59d74" />
        <stop offset="1" stopColor="#b67d54" />
      </linearGradient>
      <linearGradient id="av-skin-deep" x1="0.5" y1="0" x2="0.5" y2="1">
        <stop offset="0" stopColor="#c0865c" />
        <stop offset="1" stopColor="#a0673e" />
      </linearGradient>
      <linearGradient id="av-hair" x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0" stopColor="#3c332e" />
        <stop offset="0.45" stopColor="#241e1b" />
        <stop offset="1" stopColor="#120e0d" />
      </linearGradient>
      <linearGradient id="av-hair-hi" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#5d5049" stopOpacity="0.8" />
        <stop offset="1" stopColor="#5d5049" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="av-shirt" x1="0.3" y1="0" x2="0.7" y2="1">
        <stop offset="0" stopColor="#2b2b2f" />
        <stop offset="1" stopColor="#101012" />
      </linearGradient>
      {/* near-black brown, as in the photo — not a light hazel */}
      <radialGradient id="av-iris" cx="0.42" cy="0.34" r="0.75">
        <stop offset="0" stopColor="#5c3b22" />
        <stop offset="0.55" stopColor="#38220f" />
        <stop offset="1" stopColor="#1c1108" />
      </radialGradient>

      <clipPath id="av-eyeL">
        <path d="M 145 202 Q 166 188 187 202 Q 166 214 145 202 Z" />
      </clipPath>
      <clipPath id="av-eyeR">
        <path d="M 213 202 Q 234 188 255 202 Q 234 214 213 202 Z" />
      </clipPath>
    </defs>
  );
}
