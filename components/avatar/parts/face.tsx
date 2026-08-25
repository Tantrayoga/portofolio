/*
  Face, ears and nose.

  Soft and rounded, following the head texture map — wide through the cheeks
  and temples, tapering to a rounded chin. The previous long angular jaw came
  from the photo but reads as a different character next to these parts.

  The nose is deliberately understated: in the reference it is little more
  than a soft shadow and two nostrils.
*/

export function Ears() {
  return (
    <>
      <ellipse cx="124" cy="212" rx="13" ry="19" fill="url(#av-skin)" />
      <path d="M 118 204 Q 128 209 124 224 Q 116 220 118 204 Z" fill="#c07f5c" opacity="0.45" />
      <ellipse cx="276" cy="212" rx="13" ry="19" fill="url(#av-skin)" />
      <path d="M 282 204 Q 272 209 276 224 Q 284 220 282 204 Z" fill="#c07f5c" opacity="0.45" />
    </>
  );
}

export function Face() {
  return (
    <>
      <path
        d="M 200 106 Q 274 106 279 190 Q 282 232 268 258 Q 248 288 200 296 Q 152 288 132 258 Q 118 232 121 190 Q 126 106 200 106 Z"
        fill="url(#av-skin)"
      />
      {/* gentle jaw shading — soft, not a hard edge */}
      <path
        d="M 132 254 Q 152 286 200 294 Q 248 286 268 254 Q 242 280 200 286 Q 158 280 132 254 Z"
        fill="#c07f5c"
        opacity="0.22"
      />
      <path d="M 121 192 Q 124 226 134 250 Q 126 222 128 192 Z" fill="#c07f5c" opacity="0.2" />
      <path d="M 279 192 Q 276 226 266 250 Q 274 222 272 192 Z" fill="#c07f5c" opacity="0.2" />
      {/* the soft resting blush the reference has on both cheeks */}
      <ellipse cx="150" cy="238" rx="20" ry="12" fill="#e2907c" opacity="0.28" />
      <ellipse cx="250" cy="238" rx="20" ry="12" fill="#e2907c" opacity="0.28" />
    </>
  );
}

export function Nose() {
  return (
    <>
      <path
        d="M 203 210 Q 211 230 206 238 Q 200 242 194 239"
        fill="none"
        stroke="#c07f5c"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.45"
      />
      <ellipse cx="200" cy="242" rx="12" ry="4" fill="#c07f5c" opacity="0.2" />
      <ellipse cx="192" cy="239" rx="3" ry="2" fill="#a9663f" opacity="0.6" />
      <ellipse cx="208" cy="239" rx="3" ry="2" fill="#a9663f" opacity="0.6" />
    </>
  );
}
