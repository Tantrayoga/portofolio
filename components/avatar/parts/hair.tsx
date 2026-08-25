/*
  Hair, in two pieces so the head can sit between them.

  The thing that makes drawn hair read as hair rather than as a wig is flow
  direction. Locks sweep diagonally out of a part and across the forehead —
  they don't hang straight down. Every earlier attempt failed because the
  fringe was a single path with a wavy bottom edge, which always reads as
  scallops, or a row of vertical shapes, which reads as fangs.

  So: a smooth cap with a clean hairline, then crescent locks laid over it
  sweeping out of a part at x≈174.
*/

export function HairBack() {
  return (
    <path
      d="M 110 226 Q 96 142 120 106 C 128 76 148 66 156 96 C 164 62 186 56 196 88 C 210 56 234 60 242 90 C 256 68 282 78 280 106 Q 304 130 294 226 Q 298 148 264 144 Q 258 92 200 92 Q 142 92 136 144 Q 102 148 110 226 Z"
      fill="url(#av-hair)"
    />
  );
}

export function HairFront() {
  return (
    <>
      {/* cap with a clean hairline — no wavy edge to read as scallops */}
      <path
        d="M 120 194 Q 106 114 172 82 Q 240 66 284 104 Q 302 128 292 196 Q 288 150 250 148 Q 200 137 152 152 Q 126 158 120 194 Z"
        fill="url(#av-hair)"
      />

      {/* locks sweeping out of the part, right then left */}
      <path
        d="M 176 90 C 214 90 250 104 272 132 C 246 112 212 100 176 100 Z"
        fill="url(#av-hair)"
      />
      <path
        d="M 174 98 C 208 102 240 122 256 154 C 234 126 202 110 170 110 Z"
        fill="url(#av-hair)"
      />
      <path
        d="M 172 106 C 198 114 220 134 230 164 C 214 140 190 124 166 120 Z"
        fill="#1c1614"
        opacity="0.5"
      />
      <path
        d="M 172 100 C 150 110 136 132 132 164 C 138 136 150 118 170 110 Z"
        fill="url(#av-hair)"
      />
      <path
        d="M 170 108 C 154 120 146 138 144 162 C 148 140 156 126 168 118 Z"
        fill="#1c1614"
        opacity="0.4"
      />

      {/* soft contact shadow where the hair meets the forehead */}
      <path
        d="M 128 178 Q 154 162 184 166 Q 224 152 274 160 Q 224 168 186 178 Q 154 176 128 188 Z"
        fill="#120e0d"
        opacity="0.16"
      />

      {/* strand separation, then a restrained sheen across the crown */}
      <g fill="none" stroke="#0f0c0b" strokeWidth="1.8" strokeLinecap="round" opacity="0.28">
        <path d="M 176 96 Q 208 100 236 118" />
        <path d="M 176 104 Q 202 114 222 138" />
        <path d="M 170 102 Q 150 116 142 142" />
        <path d="M 150 128 Q 162 104 182 92" />
      </g>
      <path
        d="M 140 126 Q 172 88 212 84 Q 176 104 156 142 Z"
        fill="url(#av-hair-hi)"
        opacity="0.4"
      />
    </>
  );
}
