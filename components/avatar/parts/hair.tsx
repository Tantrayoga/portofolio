/*
  Hair, in two pieces so the head sits between them.

  Two failures kept recurring and are both fixed here:

  · A silhouette built from repeated rounded tufts reads as scallops. The back
    is now a smooth dome, and the irregularity lives in the fringe edge alone.
  · Lock shapes drawn across the forehead read as translucent shards lying on
    the skin. Locks are now tonal variation *inside* the hair mass, above the
    hairline — never crossing onto the face.

  Colour is dark brown with a warm mid-tone; flat black lost all the volume.
*/

export function HairBack() {
  return (
    <path
      d="M 108 226 Q 92 140 122 100 Q 158 64 200 62 Q 242 64 278 100 Q 308 140 292 226 Q 296 146 262 142 Q 256 90 200 90 Q 144 90 138 142 Q 100 146 108 226 Z"
      fill="url(#av-hair)"
    />
  );
}

export function HairFront() {
  return (
    <>
      {/* fringe: solid, with an irregular edge that stays clear of the brows */}
      <path
        d="M 118 192 Q 104 112 172 80 Q 240 64 286 102 Q 306 126 292 194 Q 286 150 252 142 Q 200 130 148 146 Q 124 154 118 192 Z"
        fill="url(#av-hair)"
      />

      {/*
        Lock separation, entirely within the hair. Sweeping diagonally out of
        the part at x≈176, which is what makes it read as flow rather than a
        cap with lines on it.
      */}
      <path
        d="M 176 82 C 214 84 248 96 274 120 C 254 112 230 102 208 96 C 196 92 186 88 176 88 Z"
        fill="#4a3b2d"
        opacity="0.75"
      />
      <path
        d="M 174 94 C 204 100 230 116 244 136 C 230 126 210 114 193 108 C 184 104 178 100 172 98 Z"
        fill="#2a2119"
        opacity="0.8"
      />
      <path
        d="M 172 90 C 148 100 134 122 129 148 C 136 132 146 118 158 108 C 164 102 170 96 174 94 Z"
        fill="#4a3b2d"
        opacity="0.65"
      />
      <path
        d="M 170 102 C 154 112 145 130 142 152 C 148 138 155 126 166 116 C 170 112 174 108 176 106 Z"
        fill="#2a2119"
        opacity="0.7"
      />

      {/* fine strands, same diagonal flow */}
      <g fill="none" stroke="#241b14" strokeWidth="1.8" strokeLinecap="round" opacity="0.42">
        <path d="M 180 86 Q 216 94 246 114" />
        <path d="M 178 98 Q 206 110 226 132" />
        <path d="M 170 94 Q 148 108 138 134" />
        <path d="M 158 116 Q 168 96 190 84" />
      </g>

      {/* sheen across the crown */}
      <path
        d="M 136 120 Q 172 80 214 76 Q 176 98 154 138 Z"
        fill="url(#av-hair-hi)"
        opacity="0.45"
      />
    </>
  );
}
