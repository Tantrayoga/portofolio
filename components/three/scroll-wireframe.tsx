"use client";

import { useEffect, useRef } from "react";
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  LineSegments,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";
import { scrollBus } from "@/lib/scroll-bus";

/*
  Topological scroll wireframe.

  A field of ridge lines displaced in the vertex shader by 3D simplex noise,
  with two fixed peaks rising out of it: Temanggung's twin volcanoes, and
  equally a loss surface with two basins' worth of walls. All displacement is
  on the GPU, so the CPU uploads one static buffer and afterwards only changes
  five uniforms per frame.

  Plain three.js with a hand-written ShaderMaterial was chosen over
  react-three-fiber and over a CPU-animated mesh: there is exactly one object
  and one draw call here, so a React reconciler for the scene graph would be
  pure overhead, and moving vertices in JS would mean re-uploading ~20k
  positions every frame.

  Guardrails: device pixel ratio capped at 1.5, the loop stops when the tab is
  hidden or the canvas is off-screen, and the parent (`backdrop.tsx`) never
  mounts this below 768px or under reduced motion.
*/

const ROWS = 62;
const SEGMENTS = 150;
const WIDTH = 30;
const DEPTH = 24;

/* Simplex noise by Ian McEwan and Stefan Gustavson (Ashima Arts), MIT. */
const SIMPLEX = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

const VERTEX = /* glsl */ `
uniform float uTime;
uniform float uFlow;
uniform float uVelocity;
uniform vec2 uMouse;

varying float vFade;
varying float vHeight;

${SIMPLEX}

void main() {
  vec3 p = position;

  // The noise field travels along z, toward the viewer. uFlow is integrated
  // on the CPU from scroll velocity, so scrolling speeds the travel up and it
  // never jumps when the velocity changes.
  vec3 q = vec3(p.x * 0.15, (p.z + uFlow) * 0.15, uTime * 0.018);
  float field = snoise(q) * 0.85 + snoise(q * 2.4 + 9.0) * 0.26;

  // Twin peaks, fixed in place. The moving field washes around them.
  float peakA = exp(-(pow(p.x + 5.4, 2.0) + pow(p.z + 12.0, 2.0)) / 8.5) * 3.7;
  float peakB = exp(-(pow(p.x - 4.8, 2.0) + pow(p.z + 15.0, 2.0)) / 12.0) * 4.5;

  // Scrolling lifts the contours slightly; at rest they settle back.
  float lift = 1.0 + uVelocity * 0.5;
  float height = (field * 0.8 + peakA + peakB) * lift;

  // A soft swell follows the (damped) cursor across the near field.
  vec2 cursor = vec2(uMouse.x * 12.0, -7.5 + uMouse.y * 5.0);
  float d = distance(p.xz, cursor);
  height += exp(-(d * d) / 11.0) * 0.55;

  p.y += height;

  vec4 view = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * view;

  // Distance fog, plus a soft fall-off at the sides and right at the camera,
  // so the lines dissolve into the paper instead of ending.
  float depth = -view.z;
  vFade = smoothstep(27.0, 10.0, depth)
        * smoothstep(2.5, 6.0, depth)
        * smoothstep(15.0, 9.0, abs(position.x));
  vHeight = height;
}
`;

const FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uOpacity;

varying float vFade;
varying float vHeight;

void main() {
  float alpha = vFade * uOpacity;
  if (alpha < 0.004) discard;
  // The peaks pick up the accent; the plain stays ink.
  vec3 color = mix(uColor, uAccent, smoothstep(1.5, 4.0, vHeight));
  gl_FragColor = vec4(color, alpha);
}
`;

/** Rows of line segments running across x, one row per step in depth. */
function buildGeometry() {
  const positions = new Float32Array(ROWS * SEGMENTS * 2 * 3);
  let at = 0;
  for (let row = 0; row < ROWS; row += 1) {
    const z = -(row / (ROWS - 1)) * DEPTH;
    for (let seg = 0; seg < SEGMENTS; seg += 1) {
      const x0 = (seg / SEGMENTS - 0.5) * WIDTH;
      const x1 = ((seg + 1) / SEGMENTS - 0.5) * WIDTH;
      positions[at++] = x0;
      positions[at++] = 0;
      positions[at++] = z;
      positions[at++] = x1;
      positions[at++] = 0;
      positions[at++] = z;
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  return geometry;
}

function readToken(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export default function ScrollWireframe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      // No WebGL: the page is complete without the backdrop.
      return;
    }
    renderer.setClearColor(0x000000, 0);

    const scene = new Scene();
    const camera = new PerspectiveCamera(40, 1, 0.1, 60);

    const uniforms = {
      uTime: { value: 0 },
      uFlow: { value: 0 },
      uVelocity: { value: 0 },
      uMouse: { value: new Vector2(0, 0) },
      uColor: { value: new Color("#10141c") },
      uAccent: { value: new Color("#1f4fd8") },
      uOpacity: { value: 0.3 },
    };

    const geometry = buildGeometry();
    const material = new ShaderMaterial({
      uniforms,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const lines = new LineSegments(geometry, material);
    lines.frustumCulled = false; // displaced in the shader, so bounds are wrong
    scene.add(lines);

    /* Colours follow the theme tokens, so the lines belong to either theme. */
    const applyTheme = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      uniforms.uColor.value.set(readToken("--ink", dark ? "#f1f5f9" : "#10141c"));
      uniforms.uAccent.value.set(readToken("--accent", dark ? "#4f7df3" : "#1f4fd8"));
      uniforms.uOpacity.value = dark ? 0.3 : 0.26;
    };
    applyTheme();
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    /* Pointer and scroll inputs, both damped before they reach the shader. */
    const pointer = { x: 0, y: 0 };
    const onPointer = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let lastScrollY = window.scrollY;
    let velocity = 0;
    let visible = true;
    let frame = 0;
    let last = performance.now();
    let shown = false;

    const render = (now: number) => {
      frame = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Lenis reports velocity while it is running; otherwise measure it.
      const scrollY = window.scrollY;
      const raw = scrollBus.lenisActive ? scrollBus.velocity : scrollY - lastScrollY;
      lastScrollY = scrollY;
      const target = Math.min(1.6, Math.abs(raw) / 55);
      velocity += (target - velocity) * 0.07;

      const mouse = uniforms.uMouse.value;
      mouse.x += (pointer.x - mouse.x) * 0.04;
      mouse.y += (pointer.y - mouse.y) * 0.04;

      uniforms.uTime.value += dt;
      // Idle drift is very slow; scrolling adds to it.
      uniforms.uFlow.value += dt * (0.22 + velocity * 3.2);
      uniforms.uVelocity.value = velocity;

      camera.position.set(mouse.x * 0.9, 5.4 - mouse.y * 0.35, 8);
      camera.lookAt(mouse.x * 0.3, 1.3, -9);

      renderer.render(scene, camera);
      if (!shown) {
        shown = true;
        canvas.style.opacity = "1";
      }
      schedule();
    };

    const schedule = () => {
      if (frame || !visible || document.hidden) return;
      frame = requestAnimationFrame(render);
    };

    const onVisibility = () => {
      last = performance.now();
      schedule();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = performance.now();
      schedule();
    });
    intersection.observe(canvas);

    schedule();

    return () => {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full opacity-0 transition-opacity duration-[1200ms]"
      style={{
        // Keeps the top of the page clean: the terrain belongs to the lower half.
        maskImage: "linear-gradient(to top, #000 35%, transparent 88%)",
        WebkitMaskImage: "linear-gradient(to top, #000 35%, transparent 88%)",
      }}
    />
  );
}
