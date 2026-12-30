import { RAIN } from "./config";
import type { RainSimulation } from "./simulation";
import { dropletFlow, hash } from "./droplets";
import {
  compositeFragment,
  dropFragment,
  dropVertex,
  screenVertex,
} from "./shaders";

type GL = WebGLRenderingContext | WebGL2RenderingContext;
export type RainRenderer = {
  kind: "webgl2" | "webgl" | "canvas";
  instanced: boolean;
  software: boolean;
  resize(
    width: number,
    height: number,
    scale: number,
    simulation: RainSimulation,
  ): void;
  draw(simulation: RainSimulation, dark: boolean, fade: number): void;
  dispose(): void;
};

function compile(gl: GL, vertex: string, fragment: string, modern: boolean) {
  const shaders: WebGLShader[] = [];
  const program = gl.createProgram();
  if (!program) throw new Error("Rain program unavailable");
  for (const [source, kind] of [
    [vertex, gl.VERTEX_SHADER],
    [fragment, gl.FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) throw new Error("Rain shader unavailable");
    let code = source;
    if (modern) {
      code = code
        .replace(/attribute /g, "in ")
        .replace(/varying /g, kind === gl.VERTEX_SHADER ? "out " : "in ")
        .replace(/texture2D\(/g, "texture(");
      if (kind === gl.FRAGMENT_SHADER)
        code = code
          .replace(/void main\(\)/, "out vec4 fragColor;\nvoid main()")
          .replace(/gl_FragColor/g, "fragColor");
      code = "#version 300 es\n" + code;
    }
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      for (const previous of shaders) gl.deleteShader(previous);
      throw new Error(message ?? "Rain shader failed");
    }
    gl.attachShader(program, shader);
    shaders.push(shader);
  }
  gl.linkProgram(program);
  for (const shader of shaders) gl.deleteShader(shader);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    throw new Error("Rain program link failed");
  }
  return program;
}

export function createRainRenderer(
  canvas: HTMLCanvasElement,
  forceCanvas = false,
): RainRenderer | null {
  if (forceCanvas) return canvasRenderer(canvas);
  const options: WebGLContextAttributes = {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: true,
  };
  let gl: GL | null = null;
  let modern = false;
  try {
    gl = canvas.getContext("webgl2", options);
    modern = !!gl;
    if (!gl) gl = canvas.getContext("webgl", options);
  } catch {
    /* Canvas fallback below. */
  }
  if (!gl) return canvasRenderer(canvas);
  try {
    return webglRenderer(canvas, gl, modern);
  } catch {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }
}

function webglRenderer(
  canvas: HTMLCanvasElement,
  gl: GL,
  modern: boolean,
): RainRenderer {
  const dropsProgram = compile(gl, dropVertex, dropFragment, modern);
  const screenProgram = compile(gl, screenVertex, compositeFragment, modern);
  const buffer = gl.createBuffer(),
    quad = gl.createBuffer(),
    fbo = gl.createFramebuffer(),
    normal = gl.createTexture(),
    wet = gl.createTexture();
  if (!buffer || !quad || !fbo || !normal || !wet)
    throw new Error("Rain buffers unavailable");
  const extension = modern ? null : gl.getExtension("ANGLE_instanced_arrays");
  const instanced = modern || !!extension;
  const data = new Float32Array(RAIN.capacity * (instanced ? 8 : 60));
  const corners = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  const corner = gl.getAttribLocation(dropsProgram, "aCorner"),
    drop = gl.getAttribLocation(dropsProgram, "aDrop"),
    style = gl.getAttribLocation(dropsProgram, "aStyle");
  const screenCorner = gl.getAttribLocation(screenProgram, "aCorner");
  const dropSize = gl.getUniformLocation(dropsProgram, "uSize");
  const size = gl.getUniformLocation(screenProgram, "uSize"),
    gutter = gl.getUniformLocation(screenProgram, "uGutter"),
    darkUniform = gl.getUniformLocation(screenProgram, "uDark"),
    fadeUniform = gl.getUniformLocation(screenProgram, "uFade");
  gl.useProgram(screenProgram);
  gl.uniform1i(gl.getUniformLocation(screenProgram, "uNormal"), 0);
  gl.uniform1i(gl.getUniformLocation(screenProgram, "uWet"), 1);
  function texture(texture: WebGLTexture) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const adapter = debug
    ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
    : "";
  let width = 0,
    height = 0,
    mapWidth = 0,
    mapHeight = 0;
  function divisor(index: number, value: number) {
    if (modern)
      (gl as WebGL2RenderingContext).vertexAttribDivisor(index, value);
    else extension?.vertexAttribDivisorANGLE(index, value);
  }
  return {
    kind: modern ? "webgl2" : "webgl",
    instanced,
    software: /swiftshader|llvmpipe|software/i.test(adapter),
    resize(w, h, scale, simulation) {
      width = w;
      height = h;
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      mapWidth = Math.max(1, Math.round(canvas.width * 0.5));
      mapHeight = Math.max(1, Math.round(canvas.height * 0.5));
      gl.activeTexture(gl.TEXTURE0);
      texture(normal);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        mapWidth,
        mapHeight,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        normal,
        0,
      );
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
        throw new Error("Rain framebuffer unavailable");
      gl.activeTexture(gl.TEXTURE1);
      texture(wet);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        simulation.wetColumns,
        simulation.wetRows * 2,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        simulation.pixels(),
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    draw(simulation, dark, fade) {
      const d = simulation.drops;
      for (let i = 0; i < d.count; i++) {
        const x = d.x[i] + d.side[i] * (width - simulation.gutter),
          r = d.r[i],
          flow = dropletFlow(d, i),
          stretch = 1 + flow * RAIN.shape.stretch,
          opacity =
            d.ballistic[i] > 0
              ? Math.min(1, Math.max(0, (d.life[i] - d.age[i]) / 0.35))
              : Math.min(1, d.age[i] * 3);
        if (instanced) {
          const offset = i * 8;
          data[offset] = x;
          data[offset + 1] = d.y[i];
          data[offset + 2] = r;
          data[offset + 3] = stretch;
          data[offset + 4] = opacity;
          data[offset + 5] = d.seed[i];
          data[offset + 6] = flow;
          data[offset + 7] = stretch;
        } else
          for (let v = 0; v < 6; v++) {
            const offset = (i * 6 + v) * 10;
            data[offset] = corners[v * 2];
            data[offset + 1] = corners[v * 2 + 1];
            data[offset + 2] = x;
            data[offset + 3] = d.y[i];
            data[offset + 4] = r;
            data[offset + 5] = stretch;
            data[offset + 6] = opacity;
            data[offset + 7] = d.seed[i];
            data[offset + 8] = flow;
            data[offset + 9] = stretch;
          }
      }
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, mapWidth, mapHeight);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(dropsProgram);
      gl.uniform2f(dropSize, width, height);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.enableVertexAttribArray(drop);
      gl.enableVertexAttribArray(style);
      gl.enableVertexAttribArray(corner);
      if (instanced) {
        gl.vertexAttribPointer(drop, 4, gl.FLOAT, false, 32, 0);
        gl.vertexAttribPointer(style, 4, gl.FLOAT, false, 32, 16);
        divisor(drop, 1);
        divisor(style, 1);
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
        divisor(corner, 0);
        if (modern)
          (gl as WebGL2RenderingContext).drawArraysInstanced(
            gl.TRIANGLES,
            0,
            6,
            d.count,
          );
        else extension!.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, d.count);
        divisor(drop, 0);
        divisor(style, 0);
      } else {
        gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 40, 0);
        gl.vertexAttribPointer(drop, 4, gl.FLOAT, false, 40, 8);
        gl.vertexAttribPointer(style, 4, gl.FLOAT, false, 40, 24);
        gl.drawArrays(gl.TRIANGLES, 0, d.count * 6);
      }
      gl.disableVertexAttribArray(drop);
      gl.disableVertexAttribArray(style);
      gl.disableVertexAttribArray(corner);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(screenProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(screenCorner);
      gl.vertexAttribPointer(screenCorner, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, normal);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, wet);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        simulation.wetColumns,
        simulation.wetRows * 2,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        simulation.pixels(),
      );
      gl.uniform2f(size, width, height);
      gl.uniform1f(gutter, simulation.gutter);
      gl.uniform1f(darkUniform, dark ? 1 : 0);
      gl.uniform1f(fadeUniform, fade);
      // Two scissor rectangles in one composite pass: the content pixels are never shaded.
      gl.enable(gl.SCISSOR_TEST);
      const edge = Math.floor((simulation.gutter * canvas.width) / width);
      gl.scissor(0, 0, edge, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.scissor(canvas.width - edge, 0, edge, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disable(gl.SCISSOR_TEST);
      gl.disableVertexAttribArray(screenCorner);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteBuffer(quad);
      gl.deleteTexture(normal);
      gl.deleteTexture(wet);
      gl.deleteFramebuffer(fbo);
      gl.deleteProgram(dropsProgram);
      gl.deleteProgram(screenProgram);
      if (!canvas.isConnected)
        gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

function canvasRenderer(canvas: HTMLCanvasElement): RainRenderer | null {
  let context: CanvasRenderingContext2D | null = null;
  try {
    context = canvas.getContext("2d");
  } catch {
    return null;
  }
  if (!context) return null;
  const ctx = context;
  const sprites: HTMLCanvasElement[] = [];
  // Eighteen cached silhouettes cover both themes and three deformation states.
  // Geometry remains upright; random variants never rotate the lower bulb upward.
  for (let theme = 0; theme < 2; theme++)
    for (let state = 0; state < 3; state++)
      for (let variant = 0; variant < 3; variant++) {
        const sprite = document.createElement("canvas");
        sprite.width = sprite.height = 40;
        const pen = sprite.getContext("2d");
        if (!pen) continue;
        const flow = state / 2;
        pen.translate(20, 20);
        const gradient = pen.createRadialGradient(-4, -5, 1, 0, flow * 3, 16);
        gradient.addColorStop(0, "rgba(255,255,255,.6)");
        gradient.addColorStop(0.3, "rgba(255,255,255,.025)");
        gradient.addColorStop(
          0.78,
          theme ? "rgba(220,230,240,.10)" : "rgba(0,0,0,.06)",
        );
        gradient.addColorStop(
          0.94,
          theme ? "rgba(240,245,255,.24)" : "rgba(0,0,0,.32)",
        );
        gradient.addColorStop(1, "rgba(255,255,255,0)");
        pen.fillStyle = gradient;
        pen.beginPath();
        for (let point = 0; point <= 64; point++) {
          const angle = (point / 64) * Math.PI * 2;
          const y = Math.sin(angle);
          const width =
            1 - flow * RAIN.shape.neck + flow * RAIN.shape.taper * y;
          const edge =
            1 + (1 - flow * 0.6) * 0.025 * Math.sin(angle * 3 + variant * 2.1);
          const x = Math.cos(angle) * width * edge * 14;
          const py = y * edge * 14;
          if (point === 0) pen.moveTo(x, py);
          else pen.lineTo(x, py);
        }
        pen.closePath();
        pen.fill();
        pen.strokeStyle = theme ? "rgba(235,240,255,.24)" : "rgba(0,0,0,.25)";
        pen.lineWidth = 0.65;
        pen.stroke();
        pen.fillStyle = "rgba(255,255,255,.8)";
        pen.beginPath();
        pen.ellipse(-4, -6, 1.8, 1.0, -0.55, 0, Math.PI * 2);
        pen.fill();
        sprites.push(sprite);
      }
  let width = 0,
    height = 0;
  const mist = document.createElement("canvas"),
    mistContext = mist.getContext("2d");
  return {
    kind: "canvas",
    instanced: false,
    software: false,
    resize(w, h, _scale, simulation) {
      width = w;
      height = h;
      canvas.width = w;
      canvas.height = h;
      mist.width = Math.ceil(simulation.gutter);
      mist.height = h * 2;
      if (mistContext) {
        mistContext.clearRect(0, 0, mist.width, mist.height);
        mistContext.fillStyle = "rgba(128,128,128,.16)";
        for (let y = 0; y < mist.height; y += RAIN.mistCell)
          for (let x = 0; x < mist.width; x += RAIN.mistCell) {
            if (hash(x, y, 83) > RAIN.mistCoverage) continue;
            mistContext.beginPath();
            mistContext.arc(
              x + hash(x, y) * RAIN.mistCell,
              y + hash(y, x) * RAIN.mistCell,
              RAIN.mistRadius[0] +
                hash(x, y, 23) * (RAIN.mistRadius[1] - RAIN.mistRadius[0]),
              0,
              Math.PI * 2,
            );
            mistContext.fill();
          }
      }
    },
    draw(simulation, dark, fade) {
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = fade;
      ctx.drawImage(
        mist,
        0,
        0,
        simulation.gutter,
        height,
        0,
        0,
        simulation.gutter,
        height,
      );
      ctx.drawImage(
        mist,
        0,
        height,
        simulation.gutter,
        height,
        width - simulation.gutter,
        0,
        simulation.gutter,
        height,
      );
      ctx.globalCompositeOperation = "destination-out";
      for (let side = 0; side < 2; side++)
        for (let y = 0; y < simulation.wetRows; y++)
          for (let x = 0; x < simulation.wetColumns; x++) {
            const wet =
              simulation.wet[
                (side * simulation.wetRows + y) * simulation.wetColumns + x
              ];
            if (wet < 0.01) continue;
            ctx.globalAlpha = wet;
            ctx.fillRect(
              side * (width - simulation.gutter) + x * 8,
              y * 8,
              8,
              8,
            );
          }
      ctx.globalCompositeOperation = "source-over";
      const d = simulation.drops;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, simulation.gutter, height);
      ctx.rect(width - simulation.gutter, 0, simulation.gutter, height);
      ctx.clip();
      ctx.fillStyle = dark ? "white" : "black";
      for (let side = 0; side < 2; side++)
        for (let y = 0; y < simulation.wetRows; y++)
          for (let x = 0; x < simulation.wetColumns; x++) {
            const mark =
              simulation.marks[
                (side * simulation.wetRows + y) * simulation.wetColumns + x
              ];
            if (mark < 0.01) continue;
            ctx.globalAlpha = mark * 0.045 * fade;
            ctx.fillRect(
              side * (width - simulation.gutter) + x * RAIN.wetCell,
              y * RAIN.wetCell,
              RAIN.wetCell,
              RAIN.wetCell,
            );
          }
      for (let i = 0; i < d.count; i++) {
        const flow = dropletFlow(d, i);
        const state = Math.min(2, Math.floor(flow * 3));
        const sprite =
          sprites[(dark ? 9 : 0) + state * 3 + (Math.floor(d.seed[i]) % 3)];
        if (!sprite) continue;
        const r = d.r[i] * 1.35,
          stretch = 1 + flow * RAIN.shape.stretch;
        ctx.globalAlpha =
          fade *
          (d.ballistic[i] > 0
            ? Math.min(1, Math.max(0, (d.life[i] - d.age[i]) / 0.35))
            : Math.min(1, d.age[i] * 3));
        ctx.drawImage(
          sprite,
          d.x[i] + d.side[i] * (width - simulation.gutter) - r,
          d.y[i] - r * stretch,
          r * 2,
          r * 2 * stretch,
        );
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    },
    dispose() {
      ctx.clearRect(0, 0, width, height);
      sprites.length = 0;
      mist.width = mist.height = 0;
    },
  };
}
