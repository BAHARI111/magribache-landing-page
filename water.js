(() => {
  const canvas = document.querySelector(".water");
  const hero = canvas.closest(".hero");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false });
  if (!gl) return;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  }

  const vertex = compile(gl.VERTEX_SHADER, `
    attribute vec2 corner;
    varying vec2 uv;
    void main() {
      uv = corner * 0.5 + 0.5;
      gl_Position = vec4(corner, 0.0, 1.0);
    }
  `);
  const fragment = compile(gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying vec2 uv;
    uniform float phase;
    uniform float aspect;
    uniform vec2 center;
    void main() {
      vec2 p = (uv - center) * vec2(aspect, 1.6);
      float radius = length(p) + 0.045 * sin(p.x * 5.0 + phase);
      float ring = abs(fract(radius * 10.0 - phase * 0.35) - 0.5);
      float mask = smoothstep(0.08, 0.75, uv.x) * (1.0 - smoothstep(0.1, 0.95, uv.y));
      float alpha = (1.0 - smoothstep(0.015, 0.075, ring)) * mask * 0.42;
      gl_FragColor = vec4(vec3(0.95, 0.85, 0.64) * alpha, alpha);
    }
  `);
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const phase = gl.getUniformLocation(program, "phase");
  const aspect = gl.getUniformLocation(program, "aspect");
  const center = gl.getUniformLocation(program, "center");
  let frame = 0;
  let visible = false;
  let x = 0.96;
  let y = -0.3;
  let targetX = x;
  let targetY = y;
  let lastDraw = 0;

  function render(now) {
    if (now - lastDraw >= 32) {
      lastDraw = now;
      x += (targetX - x) * 0.08;
      y += (targetY - y) * 0.08;
      gl.uniform2f(center, x, y);
      gl.uniform1f(phase, now * 0.00024);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    frame = requestAnimationFrame(render);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !motion.matches && !gl.isContextLost()) frame = requestAnimationFrame(render);
  }
  new ResizeObserver(() => {
    canvas.width = Math.max(1, Math.round(canvas.clientWidth));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(aspect, canvas.width / canvas.height);
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(hero);
  hero.addEventListener("pointermove", event => {
    const rect = hero.getBoundingClientRect();
    targetX = 0.84 + 0.22 * (event.clientX - rect.left) / rect.width;
    targetY = -0.15 - 0.22 * (event.clientY - rect.top) / rect.height;
  }, { passive: true });
  document.addEventListener("visibilitychange", schedule);
  motion.addEventListener("change", schedule);
  canvas.addEventListener("webglcontextlost", () => cancelAnimationFrame(frame));
})();
