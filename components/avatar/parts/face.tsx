/*
  Face, ears and the shading that makes them read as a form.

  Longer than wide with actual jaw corners, following the reference photo
  rather than the rounder proportions of the 3D render. The light stubble
  along the jaw and above the lip is a real feature of the face, not decoration.
*/

export function Ears() {
  return (
    <>
      <ellipse cx="124" cy="214" rx="13" ry="19" fill="url(#av-skin)" />
      <path d="M 120 207 Q 129 211 126 223 Q 119 220 120 207 Z" fill="#a9673a" opacity="0.5" />
      <ellipse cx="276" cy="214" rx="13" ry="19" fill="url(#av-skin)" />
      <path d="M 280 207 Q 271 211 274 223 Q 281 220 280 207 Z" fill="#a9673a" opacity="0.5" />
    </>
  );
}

export function Face() {
  return (
    <>
      <path
        d="M 200 102 Q 268 102 272 190 Q 274 232 262 258 Q 248 288 222 302 Q 200 312 178 302 Q 152 288 138 258 Q 126 232 128 190 Q 132 102 200 102 Z"
        fill="url(#av-skin)"
      />
      <path
        d="M 138 258 Q 152 290 178 302 Q 200 310 222 302 Q 248 290 262 258 Q 240 286 200 294 Q 160 286 138 258 Z"
        fill="#a9673a"
        opacity="0.3"
      />
      <path d="M 128 190 Q 131 228 142 254 Q 133 224 135 190 Z" fill="#a9673a" opacity="0.25" />
      <path d="M 272 190 Q 269 228 258 254 Q 267 224 265 190 Z" fill="#a9673a" opacity="0.25" />

      {/* light stubble along the jaw and above the lip */}
      <path
        d="M 146 254 Q 162 292 200 300 Q 238 292 254 254 Q 240 286 200 292 Q 160 286 146 254 Z"
        fill="#5c3b28"
        opacity="0.17"
      />
      <ellipse cx="200" cy="246" rx="25" ry="8" fill="#5c3b28" opacity="0.1" />
    </>
  );
}

export function Nose() {
  return (
    <>
      <path
        d="M 204 206 Q 216 230 210 240 Q 200 246 190 241 Q 185 235 189 229 Q 199 218 204 206 Z"
        fill="#a9673a"
        opacity="0.36"
      />
      <ellipse cx="200" cy="244" rx="16" ry="5.5" fill="#a9673a" opacity="0.22" />
      <ellipse cx="200" cy="235" rx="7" ry="5" fill="#efc09a" opacity="0.4" />
      <ellipse cx="189" cy="241" rx="4" ry="2.4" fill="#82502a" opacity="0.7" />
      <ellipse cx="211" cy="241" rx="4" ry="2.4" fill="#82502a" opacity="0.7" />
    </>
  );
}
