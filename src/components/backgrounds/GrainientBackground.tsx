import { useEffect, useRef } from 'react';

interface GrainientBackgroundProps {
  /** Subtle accent color mixed gently into the silk gradient when hovering a stock */
  accentColor?: string | null;
  /** Drift speed of the silk waves */
  speed?: number;
  /** Film grain strength (0 to 0.5) */
  grainAmount?: number;
  className?: string;
}

const VERT_SRC = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

// Soft warm-ivory marbled silk gradient + fine analog film grain (React Bits Grainient, lightMode)
const FRAG_SRC = `
precision mediump float;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_mouse;
uniform vec3 u_accent;
uniform float u_accentMix;
uniform float u_grain;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

  // Soft cursor warp / stir
  vec2 m = vec2((u_mouse.x - 0.5) * aspect, (0.5 - u_mouse.y));
  vec2 md = p - m;
  float mDist = length(md);
  p += normalize(md + 0.0001) * exp(-mDist * 3.0) * 0.07;

  // Flowing silk folds
  float t = u_time;
  float wave1 = sin(p.x * 2.1 + t * 0.38 + sin(p.y * 2.4 - t * 0.25) * 0.9);
  float wave2 = cos(p.y * 2.6 - t * 0.32 + sin(p.x * 1.9 + t * 0.22) * 0.85);
  float fold = (wave1 * 0.5 + wave2 * 0.5) * 0.5 + 0.5;
  float ribbon = smoothstep(0.18, 0.92, fold);

  // Luxury editorial light palette anchored to #FAF9F6
  vec3 cIvory = vec3(0.980, 0.976, 0.965);      // #FAF9F6
  vec3 cChampagne = vec3(0.935, 0.912, 0.868);  // Warm stone champagne
  vec3 cPearl = vec3(0.892, 0.908, 0.928);      // Cool gallery pearl

  // Gentle silk sheen modulation
  vec3 base = mix(cIvory, cChampagne, smoothstep(0.25, 0.88, ribbon) * 0.72);
  base = mix(base, cPearl, smoothstep(0.0, 0.65, sin(p.x * 1.6 - p.y * 2.1 + t * 0.28) * 0.5 + 0.5) * 0.42);

  // Very subtle tint toward hovered stock brand color
  vec3 pastelAccent = mix(cIvory, u_accent, 0.16);
  base = mix(base, pastelAccent, u_accentMix * smoothstep(0.3, 0.95, ribbon));

  // Keep the center area calm near #FAF9F6 so LibertyHero blends cleanly
  float centerMask = smoothstep(0.08, 0.75, length(p * vec2(0.85, 1.05)));
  vec3 col = mix(cIvory, base, 0.35 + centerMask * 0.65);

  // Fine analog film grain
  float g = hash(gl_FragCoord.xy + fract(t * 7.3) * 100.0) - 0.5;
  col += g * u_grain;

  gl_FragColor = vec4(col, 1.0);
}
`;

function hexToNormRgb(hex: string | null): [number, number, number] {
  if (!hex) return [0.78, 0.76, 0.72];
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.78, 0.76, 0.72];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

/**
 * React Bits-style Grainient Background (WebGL silk marbling + film grain, lightMode)
 * Anchored on #FAF9F6 warm ivory so the Statue of Liberty occludes cleanly.
 */
export function GrainientBackground({
  accentColor = null,
  speed = 0.85,
  grainAmount = 0.042,
  className = '',
}: GrainientBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const accentTargetRef = useRef<[number, number, number]>(hexToNormRgb(accentColor));
  const accentActiveRef = useRef<number>(accentColor ? 1 : 0);

  useEffect(() => {
    accentTargetRef.current = hexToNormRgb(accentColor);
    accentActiveRef.current = accentColor ? 1 : 0;
  }, [accentColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_resolution');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uAccent = gl.getUniformLocation(program, 'u_accent');
    const uAccentMix = gl.getUniformLocation(program, 'u_accentMix');
    const uGrain = gl.getUniformLocation(program, 'u_grain');

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const accent = [0.78, 0.76, 0.72];
    let accentMix = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      // Slightly capped DPR for silky shader speed & fine crisp grain
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - rect.left) / Math.max(1, rect.width);
      mouse.ty = (e.clientY - rect.top) / Math.max(1, rect.height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let time = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!prefersReduced) time += dt * speed;

      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      const tRgb = accentTargetRef.current;
      accent[0] += (tRgb[0] - accent[0]) * 0.06;
      accent[1] += (tRgb[1] - accent[1]) * 0.06;
      accent[2] += (tRgb[2] - accent[2]) * 0.06;
      accentMix += (accentActiveRef.current - accentMix) * 0.06;

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform3f(uAccent, accent[0], accent[1], accent[2]);
      gl.uniform1f(uAccentMix, accentMix);
      gl.uniform1f(uGrain, grainAmount);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!prefersReduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [speed, grainAmount]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ backgroundColor: '#FAF9F6' }}
    />
  );
}
