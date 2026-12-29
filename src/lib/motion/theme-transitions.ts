export type CueTheme = "light" | "dark";

interface ActiveTransitionState {
  cancel: () => void;
}

let activeTransition: ActiveTransitionState | null = null;

// ---------------------------------------------------------------------------
// Cue Prism Iris — Bespoke WebGL2 Optical Aperture Wavefront Renderer
// 100% original CueKit shader: radiates a softly distorted optical iris with
// delicate chromatic dispersion, specular hairline, micro-caustic dust specks,
// subtle ambient dusk veil, and perimeter rim kiss — synced frame-for-frame
// with a feathered radial View Transition mask.
// ---------------------------------------------------------------------------

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform vec2 uRes;
uniform vec2 uOrigin;
uniform float uRadius;
uniform float uMaxRadius;
uniform float uFeather;
uniform float uProgress;
uniform float uFade;
uniform float uTime;
uniform float uToDark;

float hash21(vec2 p) {
  p = fract(p * vec2(127.31, 311.73));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

void main() {
  // Exact CSS pixel coordinates (top-left origin) so wavefront aligns 1:1 with CSS radial mask
  vec2 p = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
  vec2 rel = p - uOrigin;
  float dist = length(rel);
  float angle = atan(rel.y, rel.x);

  // Subtle architectural harmonic contour so the iris feels like living optics
  float contourEnv = smoothstep(20.0, 150.0, uRadius) * (1.0 - smoothstep(0.82, 1.0, uProgress));
  float wobble = (
    0.58 * sin(2.0 * angle + uTime * 2.1) +
    0.42 * sin(3.0 * angle - uTime * 1.65 + 1.35)
  ) * (0.013 * uRadius + 5.0) * contourEnv;

  float feather = max(uFeather, 1.0);
  // Signed normalized distance to crest: < 0 inside (new theme), > 0 ahead (old theme)
  float d = (dist - (uRadius + wobble)) / feather;

  // 1. Fine incandescent optical hairline right at the leading edge
  float hair = exp(-pow((d - 0.04) * 7.2, 2.0));

  // 2. Delicate three-band chromatic dispersion caustic riding the dissolve zone
  float gR = exp(-pow((d + 0.05) * 2.35, 2.0));
  float gG = exp(-pow((d + 0.21) * 2.05, 2.0));
  float gB = exp(-pow((d + 0.39) * 1.85, 2.0));
  float halo = exp(-pow((d + 0.16) * 1.15, 2.0));

  // Nocturne (Light -> Dark) vs Daylight (Dark -> Light) gallery palettes
  vec3 cR = mix(vec3(1.00, 0.95, 0.85), vec3(0.86, 0.90, 1.00), uToDark);
  vec3 cG = mix(vec3(0.76, 0.91, 1.00), vec3(0.50, 0.66, 1.00), uToDark);
  vec3 cB = mix(vec3(0.54, 0.78, 0.98), vec3(0.62, 0.44, 0.96), uToDark);
  vec3 cHair = mix(vec3(1.00, 0.99, 0.96), vec3(0.96, 0.98, 1.00), uToDark);

  float nocturneBoost = mix(1.0, 1.14, uToDark);
  vec3 crestColor = (
    cR * (gR * 0.44) +
    cG * (gG * 0.38) +
    cB * (gB * 0.32) +
    mix(cR, cG, 0.5) * (halo * 0.15) +
    cHair * (hair * 0.58)
  ) * nocturneBoost;

  float crestAlpha = clamp(
    (gR * 0.32 + gG * 0.28 + gB * 0.24 + halo * 0.13 + hair * 0.50) * nocturneBoost,
    0.0,
    0.90
  );

  // Fade the traveling crest gracefully as it exits the viewport
  float crestTravel = 1.0 - smoothstep(0.86, 1.02, uProgress);
  crestAlpha *= crestTravel;

  // 3. Subtle atmospheric dusk veil ahead of the wavefront (only during Light -> Dark)
  float aheadMask = smoothstep(-0.08, 0.75, d) * (1.0 - smoothstep(0.55, 0.98, uProgress));
  float duskAlpha = uToDark * 0.085 * aheadMask * smoothstep(0.0, 0.12, uProgress);
  vec3 duskColor = vec3(0.04, 0.05, 0.09);

  // 4. Micro-caustic starlight specks inside the trailing dissolve wake
  float wakeBand = smoothstep(-0.78, -0.18, d) * (1.0 - smoothstep(-0.08, 0.12, d));
  vec2 cell = floor(p * 0.065);
  vec2 local = fract(p * 0.065) - 0.5;
  float rnd = hash21(cell + floor(uToDark * 13.0));
  vec2 jitter = vec2(hash21(cell + 19.1), hash21(cell + 73.7)) - 0.5;
  float speckDist = length(local - jitter * 0.55);
  float speck = smoothstep(0.11, 0.01, speckDist) * step(0.84, rnd);
  float twinkle = 0.55 + 0.45 * sin(uTime * 7.0 + rnd * 40.0);
  float speckAlpha = speck * twinkle * wakeBand * (1.0 - smoothstep(0.72, 0.98, uProgress)) * 0.52;

  // 5. Delicate viewport perimeter rim kiss as the iris arrives at the edges
  float edgePx = min(min(p.x, uRes.x - p.x), min(p.y, uRes.y - p.y));
  float edgeBand = exp(-pow(edgePx / 28.0, 2.0));
  float rimEnv = smoothstep(0.38, 0.78, uProgress) * (1.0 - smoothstep(0.82, 1.0, uProgress));
  float rimAlpha = edgeBand * rimEnv * 0.22;
  vec3 rimColor = mix(vec3(0.95, 0.96, 1.0), vec3(0.52, 0.64, 0.96), uToDark);

  // Composite layers with premultiplied alpha (zero fringing on white or dark pages)
  vec3 rgb =
    duskColor * duskAlpha +
    crestColor * crestAlpha +
    cHair * speckAlpha +
    rimColor * rimAlpha;

  float alpha = clamp(duskAlpha + crestAlpha + speckAlpha + rimAlpha, 0.0, 0.92) * uFade;
  rgb *= uFade;

  outColor = vec4(rgb, alpha);
}
`;

interface WebGLIrisRenderer {
  kind: "webgl2";
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  program: WebGLProgram;
  vao: WebGLVertexArrayObject;
  uRes: WebGLUniformLocation | null;
  uOrigin: WebGLUniformLocation | null;
  uRadius: WebGLUniformLocation | null;
  uMaxRadius: WebGLUniformLocation | null;
  uFeather: WebGLUniformLocation | null;
  uProgress: WebGLUniformLocation | null;
  uFade: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uToDark: WebGLUniformLocation | null;
}

interface Canvas2DIrisRenderer {
  kind: "2d";
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

type IrisRenderer = WebGLIrisRenderer | Canvas2DIrisRenderer;

let cachedRenderer: IrisRenderer | null = null;

function createShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function getOrCreateRenderer(): IrisRenderer | null {
  if (typeof document === "undefined") return null;

  if (cachedRenderer) {
    if (cachedRenderer.kind === "webgl2" && cachedRenderer.gl.isContextLost()) {
      cachedRenderer = null;
    } else {
      return cachedRenderer;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.dataset.cueIrisWave = "";
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    pointerEvents: "none",
    zIndex: "2147483646",
  });

  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    preserveDrawingBuffer: false,
    powerPreference: "high-performance",
  });

  if (gl) {
    const vs = createShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = createShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (vs && fs) {
      const program = gl.createProgram();
      if (program) {
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          const vao = gl.createVertexArray();
          const buf = gl.createBuffer();
          if (vao && buf) {
            gl.bindVertexArray(vao);
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 3, -1, -1, 3]),
              gl.STATIC_DRAW,
            );
            const loc = gl.getAttribLocation(program, "aPos");
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
            gl.bindVertexArray(null);

            cachedRenderer = {
              kind: "webgl2",
              canvas,
              gl,
              program,
              vao,
              uRes: gl.getUniformLocation(program, "uRes"),
              uOrigin: gl.getUniformLocation(program, "uOrigin"),
              uRadius: gl.getUniformLocation(program, "uRadius"),
              uMaxRadius: gl.getUniformLocation(program, "uMaxRadius"),
              uFeather: gl.getUniformLocation(program, "uFeather"),
              uProgress: gl.getUniformLocation(program, "uProgress"),
              uFade: gl.getUniformLocation(program, "uFade"),
              uTime: gl.getUniformLocation(program, "uTime"),
              uToDark: gl.getUniformLocation(program, "uToDark"),
            };
            return cachedRenderer;
          }
        }
        gl.deleteProgram(program);
      }
    }
  }

  const ctx = canvas.getContext("2d");
  if (ctx) {
    cachedRenderer = { kind: "2d", canvas, ctx };
    return cachedRenderer;
  }

  return null;
}

function sizeRenderer(renderer: IrisRenderer, width: number, height: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pw = Math.max(1, Math.round(width * dpr));
  const ph = Math.max(1, Math.round(height * dpr));
  if (renderer.canvas.width !== pw || renderer.canvas.height !== ph) {
    renderer.canvas.width = pw;
    renderer.canvas.height = ph;
  }
  if (renderer.kind === "webgl2") {
    renderer.gl.viewport(0, 0, pw, ph);
  } else {
    renderer.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
}

function clearRenderer(renderer: IrisRenderer) {
  if (renderer.kind === "webgl2") {
    const { gl } = renderer;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  } else {
    renderer.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function drawIrisFrame(
  renderer: IrisRenderer,
  params: {
    width: number;
    height: number;
    ox: number;
    oy: number;
    radius: number;
    maxRadius: number;
    feather: number;
    progress: number;
    fade: number;
    time: number;
    toDark: boolean;
  },
) {
  if (renderer.kind === "webgl2") {
    const { gl, program, vao } = renderer;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.uniform2f(renderer.uRes, params.width, params.height);
    gl.uniform2f(renderer.uOrigin, params.ox, params.oy);
    gl.uniform1f(renderer.uRadius, params.radius);
    gl.uniform1f(renderer.uMaxRadius, params.maxRadius);
    gl.uniform1f(renderer.uFeather, params.feather);
    gl.uniform1f(renderer.uProgress, params.progress);
    gl.uniform1f(renderer.uFade, params.fade);
    gl.uniform1f(renderer.uTime, params.time);
    gl.uniform1f(renderer.uToDark, params.toDark ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return;
  }

  // Graceful Canvas 2D fallback
  const { ctx } = renderer;
  ctx.clearRect(0, 0, params.width, params.height);
  const inner = Math.max(0, params.radius - params.feather * 0.9);
  const outer = Math.max(inner + 2, params.radius + params.feather * 0.5);
  const grad = ctx.createRadialGradient(
    params.ox,
    params.oy,
    inner,
    params.ox,
    params.oy,
    outer,
  );
  const alpha = 0.42 * params.fade * (1 - Math.min(1, Math.max(0, (params.progress - 0.85) / 0.15)));
  if (params.toDark) {
    grad.addColorStop(0, "rgba(120, 140, 235, 0)");
    grad.addColorStop(0.5, `rgba(115, 148, 245, ${alpha * 0.7})`);
    grad.addColorStop(0.78, `rgba(240, 245, 255, ${alpha})`);
    grad.addColorStop(1, "rgba(240, 245, 255, 0)");
  } else {
    grad.addColorStop(0, "rgba(255, 244, 218, 0)");
    grad.addColorStop(0.5, `rgba(192, 228, 255, ${alpha * 0.65})`);
    grad.addColorStop(0.78, `rgba(255, 252, 244, ${alpha})`);
    grad.addColorStop(1, "rgba(255, 252, 244, 0)");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, params.width, params.height);
}

// Smooth monotonic cubic-bezier(0.28, 0.02, 0.36, 1.0): velvety weighted bloom
// from the trigger button, luminous sweep across viewport center (~420ms),
// and cushioned optical deceleration into the far corners.
function sampleOpticalEase(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  let u = x;
  for (let i = 0; i < 6; i++) {
    const inv = 1 - u;
    const bx = 3 * inv * inv * u * 0.28 + 3 * inv * u * u * 0.36 + u * u * u;
    const dx =
      3 * inv * inv * 0.28 +
      6 * inv * u * (0.36 - 0.28) +
      3 * u * u * (1 - 0.36);
    if (Math.abs(dx) < 1e-5) break;
    u = Math.min(1, Math.max(0, u - (bx - x) / dx));
  }
  const inv = 1 - u;
  return 3 * inv * inv * u * 0.02 + 3 * inv * u * u * 1.0 + u * u * u;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Pre-compiles the WebGL2 optical iris shader on hover/focus of the theme toggle
 * so clicking starts with < 2ms latency and zero first-frame hitch.
 */
export function warmCueIrisTheme() {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  getOrCreateRenderer();
}

/**
 * Cue Prism Iris — CueKit's signature optical theme transition.
 * Combines a feathered radial View Transition mask with a frame-locked live
 * WebGL2 chromatic optical wavefront radiating from the theme toggle button.
 */
export function runCueIrisThemeTransition(
  next: CueTheme,
  control: HTMLElement | undefined,
  change: () => void,
) {
  activeTransition?.cancel();

  if (
    document.hidden ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    typeof document.startViewTransition !== "function"
  ) {
    change();
    return;
  }

  const root = document.documentElement;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const rect = control?.getBoundingClientRect();
  const ox = rect ? rect.left + rect.width / 2 : width - 48;
  const oy = rect ? rect.top + rect.height / 2 : 28;
  const maxRadius = Math.ceil(
    Math.hypot(Math.max(ox, width - ox), Math.max(oy, height - oy)),
  );

  const renderer = getOrCreateRenderer();
  if (renderer) {
    sizeRenderer(renderer, width, height);
    clearRenderer(renderer);
  }

  const SWEEP_MS = 900;
  const TAIL_MS = 220;
  const TOTAL_MS = SWEEP_MS + TAIL_MS;
  const toDark = next === "dark";

  const setMaskVars = (inner: number, outer: number) => {
    root.style.setProperty("--cue-iris-x", `${ox.toFixed(1)}px`);
    root.style.setProperty("--cue-iris-y", `${oy.toFixed(1)}px`);
    root.style.setProperty("--cue-iris-inner", `${inner.toFixed(1)}px`);
    root.style.setProperty("--cue-iris-outer", `${outer.toFixed(1)}px`);
  };

  setMaskVars(0, 1);
  root.dataset.cuekitThemeIris = "active";
  root.dataset.cuekitThemeFreeze = "1";

  let rafId = 0;
  let holdAnim: Animation | null = null;
  let vtEnded = false;
  let finished = false;
  let triggerTagged = false;

  const releaseViewTransition = (vt: ViewTransition) => {
    if (vtEnded) return;
    vtEnded = true;
    holdAnim?.cancel();
    holdAnim = null;
    if (renderer) {
      renderer.canvas.style.viewTransitionName = "";
    }
    if (triggerTagged && control) {
      control.style.viewTransitionName = "";
      triggerTagged = false;
    }
    delete root.dataset.cuekitThemeIris;
    root.style.removeProperty("--cue-iris-x");
    root.style.removeProperty("--cue-iris-y");
    root.style.removeProperty("--cue-iris-inner");
    root.style.removeProperty("--cue-iris-outer");
    try {
      vt.skipTransition();
    } catch {
      // Already completed
    }
  };

  let transition: ViewTransition | null = null;

  const cleanup = () => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(rafId);
    delete root.dataset.cuekitThemeFreeze;
    if (transition) {
      releaseViewTransition(transition);
    } else {
      delete root.dataset.cuekitThemeIris;
    }
    if (renderer) {
      clearRenderer(renderer);
      renderer.canvas.remove();
    }
    if (activeTransition === handle) {
      activeTransition = null;
    }
  };

  const handle: ActiveTransitionState = { cancel: cleanup };
  activeTransition = handle;

  transition = document.startViewTransition(() => {
    change();
    if (renderer) {
      renderer.canvas.style.viewTransitionName = "cue-iris-wave";
      if (!renderer.canvas.isConnected) {
        document.body.append(renderer.canvas);
      }
    }
    if (control && control.isConnected) {
      control.style.viewTransitionName = "cue-iris-trigger";
      triggerTagged = true;
    }
  });

  void transition.finished.then(
    () => {
      if (!vtEnded) {
        vtEnded = true;
        delete root.dataset.cuekitThemeIris;
      }
    },
    () => {
      // Transition skipped intentionally
    },
  );

  void transition.ready
    .then(() => {
      if (finished || !transition) return;

      // Release CSS transition freeze now that the new snapshot is captured
      delete root.dataset.cuekitThemeFreeze;

      // Keep the View Transition alive cleanly while our rAF loop drives both mask & shader
      try {
        holdAnim = root.animate(
          { opacity: [1, 1] },
          {
            duration: SWEEP_MS + 400,
            fill: "both",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      } catch {
        // Fallback if pseudo-element animation isn't supported
      }

      const start = performance.now();

      const tick = (now: number) => {
        if (finished || !transition) return;

        const elapsed = now - start;
        const sweepU = Math.min(1, elapsed / SWEEP_MS);
        const p = sampleOpticalEase(sweepU);

        // Feather breathes organically from 36px at the button to ~164px across the canvas
        const feather = 36 + 132 * Math.sin(Math.min(1, p * 1.12) * Math.PI * 0.5) * (1 - 0.18 * p);
        const radius = p * (maxRadius + feather * 0.72);
        const inner = Math.max(0, radius - feather * 0.68);
        const outer = Math.max(inner + 2, radius + feather * 0.54);

        if (!vtEnded) {
          setMaskVars(inner, outer);
          if (inner >= maxRadius + 6 || sweepU >= 1) {
            releaseViewTransition(transition);
          }
        }

        if (renderer) {
          const totalU = Math.min(1, elapsed / TOTAL_MS);
          const fadeIn = smoothstep(0, 0.05, sweepU);
          const fadeOut = 1 - smoothstep(0.76, 1.0, totalU);
          drawIrisFrame(renderer, {
            width,
            height,
            ox,
            oy,
            radius,
            maxRadius,
            feather,
            progress: p,
            fade: fadeIn * fadeOut,
            time: elapsed * 0.001,
            toDark,
          });
        }

        if (elapsed < TOTAL_MS) {
          rafId = requestAnimationFrame(tick);
        } else {
          cleanup();
        }
      };

      rafId = requestAnimationFrame(tick);
    })
    .catch(() => {
      cleanup();
    });
}
