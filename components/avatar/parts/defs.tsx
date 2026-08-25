/*
  Shared paint, taken from the part references.

  The palette is lighter and pinker than the previous pass: the head texture
  map is a soft peach, not the deep orange tan I had. Hair is dark brown with
  warm mid-tones rather than flat black, and the shirt is charcoal.
*/
export function AvatarDefs() {
  return (
    <defs>
      <linearGradient id="av-skin" x1="0.25" y1="0" x2="0.75" y2="1">
        <stop offset="0" stopColor="#f4cbac" />
        <stop offset="0.55" stopColor="#e8b291" />
        <stop offset="1" stopColor="#d0906f" />
      </linearGradient>
      <linearGradient id="av-skin-deep" x1="0.5" y1="0" x2="0.5" y2="1">
        <stop offset="0" stopColor="#d69a79" />
        <stop offset="1" stopColor="#bd7d5c" />
      </linearGradient>
      {/* dark brown, with a warm mid-tone — flat black killed the volume */}
      <linearGradient id="av-hair" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0" stopColor="#584636" />
        <stop offset="0.45" stopColor="#3d3025" />
        <stop offset="1" stopColor="#261d16" />
      </linearGradient>
      <linearGradient id="av-hair-hi" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#7a6450" stopOpacity="0.75" />
        <stop offset="1" stopColor="#7a6450" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="av-shirt" x1="0.3" y1="0" x2="0.7" y2="1">
        <stop offset="0" stopColor="#565a61" />
        <stop offset="1" stopColor="#3c4046" />
      </linearGradient>
      <radialGradient id="av-iris" cx="0.4" cy="0.32" r="0.72">
        <stop offset="0" stopColor="#8a5a37" />
        <stop offset="0.6" stopColor="#5e3b22" />
        <stop offset="1" stopColor="#33200f" />
      </radialGradient>

      <clipPath id="av-eyeL">
        <path d="M 142 206 Q 166 184 190 206 Q 166 225 142 206 Z" />
      </clipPath>
      <clipPath id="av-eyeR">
        <path d="M 210 206 Q 234 184 258 206 Q 234 225 210 206 Z" />
      </clipPath>
    </defs>
  );
}
