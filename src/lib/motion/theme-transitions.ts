export type CueTheme = "light" | "dark";

interface ActiveTransitionState {
  interrupt: () => void;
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
uniform float uAchromatic;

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

  // Pure neutral optical silver-glass palette when scoped inside the metal viewfinder
  vec3 monoTone = mix(vec3(0.98, 0.98, 0.96), vec3(0.84, 0.84, 0.82), uToDark);
  cR = mix(cR, monoTone, uAchromatic);
  cG = mix(cG, monoTone * 0.95, uAchromatic);
  cB = mix(cB, monoTone * 0.90, uAchromatic);
  cHair = mix(cHair, mix(vec3(1.0, 0.995, 0.98), vec3(0.93, 0.93, 0.92), uToDark), uAchromatic);

  float nocturneBoost = mix(1.0, 1.14, uToDark);
  float crestScale = mix(1.0, 0.24, uAchromatic);
  float hairScale = mix(1.0, 0.34, uAchromatic);
  vec3 crestColor = (
    cR * (gR * 0.44 * crestScale) +
    cG * (gG * 0.38 * crestScale) +
    cB * (gB * 0.32 * crestScale) +
    mix(cR, cG, 0.5) * (halo * 0.15 * crestScale) +
    cHair * (hair * 0.58 * hairScale)
  ) * nocturneBoost;

  float crestAlpha = clamp(
    ((gR * 0.32 + gG * 0.28 + gB * 0.24 + halo * 0.13) * crestScale + hair * 0.50 * hairScale) * nocturneBoost,
    0.0,
    mix(0.90, 0.32, uAchromatic)
  );

  // Fade the traveling crest gracefully as it exits the viewport
  float crestTravel = 1.0 - smoothstep(0.86, 1.02, uProgress);
  crestAlpha *= crestTravel;

  // 3. Subtle atmospheric dusk veil ahead of the wavefront (only during Light -> Dark)
  float aheadMask = smoothstep(-0.08, 0.75, d) * (1.0 - smoothstep(0.55, 0.98, uProgress));
  float duskAlpha = uToDark * mix(0.085, 0.045, uAchromatic) * aheadMask * smoothstep(0.0, 0.12, uProgress);
  vec3 duskColor = mix(vec3(0.04, 0.05, 0.09), vec3(0.05, 0.05, 0.05), uAchromatic);

  // 4. Micro-caustic starlight specks inside the trailing dissolve wake (full-site prism only)
  float wakeBand = smoothstep(-0.78, -0.18, d) * (1.0 - smoothstep(-0.08, 0.12, d));
  vec2 cell = floor(p * 0.065);
  vec2 local = fract(p * 0.065) - 0.5;
  float rnd = hash21(cell + floor(uToDark * 13.0));
  vec2 jitter = vec2(hash21(cell + 19.1), hash21(cell + 73.7)) - 0.5;
  float speckDist = length(local - jitter * 0.55);
  float speck = smoothstep(0.11, 0.01, speckDist) * step(0.84, rnd);
  float twinkle = 0.55 + 0.45 * sin(uTime * 7.0 + rnd * 40.0);
  float speckAlpha = speck * twinkle * wakeBand * (1.0 - smoothstep(0.72, 0.98, uProgress)) * 0.52 * (1.0 - uAchromatic);

  // 5. Delicate viewport perimeter rim kiss as the iris arrives at the edges
  float edgePx = min(min(p.x, uRes.x - p.x), min(p.y, uRes.y - p.y));
  float edgeBand = exp(-pow(edgePx / 28.0, 2.0));
  float rimEnv = smoothstep(0.38, 0.78, uProgress) * (1.0 - smoothstep(0.82, 1.0, uProgress));
  float rimAlpha = edgeBand * rimEnv * mix(0.22, 0.08, uAchromatic);
  vec3 rimColor = mix(
    mix(vec3(0.95, 0.96, 1.0), vec3(0.52, 0.64, 0.96), uToDark),
    mix(vec3(0.96, 0.96, 0.95), vec3(0.80, 0.80, 0.78), uToDark),
    uAchromatic
  );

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
  uAchromatic: WebGLUniformLocation | null;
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
  canvas.setAttribute("aria-hidden", "true");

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
              uAchromatic: gl.getUniformLocation(program, "uAchromatic"),
            };
            return cachedRenderer;
          }
        }
        gl.deleteProgram(program);
      }
    }
  }

  // A canvas that acquired WebGL cannot acquire a 2D context if setup fails.
  const fallbackCanvas = gl ? document.createElement("canvas") : canvas;
  fallbackCanvas.setAttribute("aria-hidden", "true");
  const ctx = fallbackCanvas.getContext("2d");
  if (ctx) {
    cachedRenderer = { kind: "2d", canvas: fallbackCanvas, ctx };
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
    const { canvas, ctx } = renderer;
    ctx.save();
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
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
    achromatic?: boolean;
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
    gl.uniform1f(renderer.uAchromatic, params.achromatic ? 1.0 : 0.0);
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
  const alpha = (params.achromatic ? 0.16 : 0.42) * params.fade * (1 - Math.min(1, Math.max(0, (params.progress - 0.85) / 0.15)));
  if (params.achromatic) {
    const tone = params.toDark ? "220, 220, 218" : "250, 249, 245";
    grad.addColorStop(0, `rgba(${tone}, 0)`);
    grad.addColorStop(0.55, `rgba(${tone}, ${alpha * 0.55})`);
    grad.addColorStop(0.78, `rgba(${tone}, ${alpha})`);
    grad.addColorStop(1, `rgba(${tone}, 0)`);
  } else if (params.toDark) {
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
  if (typeof document.startViewTransition !== "function") return;
  getOrCreateRenderer();
}

export function runCueIrisThemeTransition(
  next: CueTheme,
  control: HTMLElement | undefined,
  change: () => void,
) {
  runCueIrisTransition(next, control, change);
}

export function runScopedCueIrisTransition(
  next: CueTheme,
  cavity: HTMLElement,
  control: HTMLElement,
  change: () => void,
) {
  return runCueIrisTransition(next, control, change, cavity);
}

// Drive the snapshot reveal and the live optical wavefront with the same clock.
function runCueIrisTransition(
  next: CueTheme,
  control: HTMLElement | undefined,
  change: () => void,
  cavity?: HTMLElement,
) {
  activeTransition?.interrupt();

  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (document.hidden || preference.matches || typeof document.startViewTransition !== "function") {
    change();
    return;
  }

  const root = document.documentElement;
  const bounds = cavity?.getBoundingClientRect();
  const width = bounds?.width ?? window.innerWidth;
  const height = bounds?.height ?? window.innerHeight;
  if (!width || !height) {
    change();
    return;
  }

  const rect = control?.getBoundingClientRect();
  const ox = rect ? rect.left + rect.width / 2 - (bounds?.left ?? 0) : width - 48;
  const oy = rect ? rect.top + rect.height / 2 - (bounds?.top ?? 0) : 28;
  const maxRadius = Math.ceil(
    Math.hypot(Math.max(ox, width - ox), Math.max(oy, height - oy)),
  );

  const renderer = getOrCreateRenderer();
  const canvas = renderer?.canvas;
  if (renderer && canvas) {
    canvas.className = cavity ? "cue-vf-wave" : "cue-iris-wave";
    sizeRenderer(renderer, width, height);
    clearRenderer(renderer);
  }

  const sweepMs = cavity ? 760 : 900;
  const totalMs = sweepMs + (cavity ? 180 : 220);
  const maskPrefix = cavity ? "--cue-vf-iris-" : "--cue-iris-";
  const irisAttribute = cavity ? "data-cuekit-vf-iris" : "data-cuekit-theme-iris";
  const freezeTarget = cavity ?? root;
  const freezeAttribute = cavity ? "data-cuekit-vf-freeze" : "data-cuekit-theme-freeze";
  const waveName = cavity ? "cue-vf-wave" : "cue-iris-wave";
  const previousCavityName = cavity?.style.viewTransitionName ?? "";
  const setMaskEdges = (inner: number, outer: number) => {
    root.style.setProperty(maskPrefix + "inner", `${inner}px`);
    root.style.setProperty(maskPrefix + "outer", `${outer}px`);
  };

  root.style.setProperty(maskPrefix + "x", `${ox}px`);
  root.style.setProperty(maskPrefix + "y", `${oy}px`);
  setMaskEdges(0, 1);
  root.setAttribute(irisAttribute, "active");
  freezeTarget.setAttribute(freezeAttribute, "1");
  if (cavity) cavity.style.viewTransitionName = "cue-vf-cavity";

  let transition: ViewTransition | undefined;
  let rafId = 0;
  let snapshotsReleased = false;
  let finished = false;
  let committed = false;
  let previousTriggerName: string | undefined;

  const commit = () => {
    if (committed) return;
    committed = true;
    change();
  };

  const releaseSnapshots = () => {
    if (snapshotsReleased) return;
    snapshotsReleased = true;
    transition?.skipTransition();
    if (canvas) canvas.style.viewTransitionName = "";
    if (cavity) cavity.style.viewTransitionName = previousCavityName;
    if (control && previousTriggerName !== undefined) {
      control.style.viewTransitionName = previousTriggerName;
    }
    root.removeAttribute(irisAttribute);
    freezeTarget.removeAttribute(freezeAttribute);
    for (const suffix of ["x", "y", "inner", "outer"]) {
      root.style.removeProperty(maskPrefix + suffix);
    }
  };

  const cleanup = () => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(rafId);
    preference.removeEventListener("change", onMotionChange);
    resizeObserver?.disconnect();
    releaseSnapshots();
    if (renderer) {
      clearRenderer(renderer);
      renderer.canvas.remove();
    }
    if (activeTransition === handle) activeTransition = null;
  };

  const handle: ActiveTransitionState = {
    interrupt() {
      cleanup();
      commit();
    },
  };
  const onMotionChange = () => {
    if (preference.matches) handle.interrupt();
  };
  const resizeObserver = cavity && typeof ResizeObserver !== "undefined"
    ? new ResizeObserver(() => {
        const current = cavity.getBoundingClientRect();
        if (current.width !== width || current.height !== height) handle.interrupt();
      })
    : undefined;

  activeTransition = handle;
  preference.addEventListener("change", onMotionChange);
  if (cavity) resizeObserver?.observe(cavity, { box: "border-box" });

  try {
    transition = document.startViewTransition(() => {
      // Skipped transitions can still invoke their update callback later.
      if (finished) return;
      commit();
      if (finished) return;
      if (canvas) {
        canvas.style.viewTransitionName = waveName;
        (cavity ?? document.body).append(canvas);
      }
      if (!cavity && control?.isConnected) {
        previousTriggerName = control.style.viewTransitionName;
        control.style.viewTransitionName = "cue-iris-trigger";
      }
    });
  } catch {
    handle.interrupt();
    return;
  }

  void transition.finished.then(
    () => {
      if (!snapshotsReleased) cleanup();
    },
    cleanup,
  );

  void transition.ready.then(() => {
    if (finished) return;
    freezeTarget.removeAttribute(freezeAttribute);
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const sweepU = Math.min(1, elapsed / sweepMs);
      const p = sampleOpticalEase(sweepU);
      const feather = (cavity ? 28 : 36)
        + (cavity ? 104 : 132) * Math.sin(Math.min(1, p * 1.12) * Math.PI * 0.5) * (1 - 0.18 * p);
      const radius = p * (maxRadius + feather * 0.72);
      const inner = Math.max(0, radius - feather * 0.68);
      const outer = Math.max(inner + 2, radius + feather * 0.54);

      if (!snapshotsReleased) {
        setMaskEdges(inner, outer);
        if (inner >= maxRadius + 6 || sweepU >= 1) releaseSnapshots();
      }

      if (renderer) {
        const totalU = Math.min(1, elapsed / totalMs);
        const fadeIn = smoothstep(0, 0.05, sweepU);
        const fadeOut = 1 - smoothstep(0.76, 1, totalU);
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
          toDark: next === "dark",
          achromatic: Boolean(cavity),
        });
      }

      if (elapsed < totalMs) {
        rafId = requestAnimationFrame(tick);
      } else {
        cleanup();
      }
    };

    rafId = requestAnimationFrame(tick);
  }, () => {
    if (!finished) handle.interrupt();
  });

  return cleanup;
}
