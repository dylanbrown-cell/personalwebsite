// Living-ocean background — layered waves drawn by a WebGL fragment shader.
// Self-contained: injects its own canvas on every page that loads it.
// Falls back to a static CSS gradient when WebGL is unavailable or the
// visitor prefers reduced motion. Colors come from the --wave-* CSS tokens,
// so the water re-tints itself when the theme toggles.
(function () {
  'use strict';

  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var root = document.documentElement;

  function showFallback() {
    if (document.querySelector('.bg-waves-fallback')) return;
    var div = document.createElement('div');
    div.className = 'bg-waves-fallback';
    div.setAttribute('aria-hidden', 'true');
    document.body.appendChild(div);
  }

  function parseHex(raw) {
    var s = (raw || '').trim();
    if (s.charAt(0) === '#') s = s.slice(1);
    if (s.length === 3) s = s.charAt(0) + s.charAt(0) + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2);
    var n = parseInt(s, 16);
    if (s.length !== 6 || isNaN(n)) return [0, 0, 0];
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function readThemeColors() {
    var cs = getComputedStyle(root);
    return {
      bg: parseHex(cs.getPropertyValue('--wave-bg')),
      c1: parseHex(cs.getPropertyValue('--wave-1')),
      c2: parseHex(cs.getPropertyValue('--wave-2')),
      boost: root.getAttribute('data-theme') === 'dark' ? 1.35 : 1.0
    };
  }

  if (reduceMQ.matches) { showFallback(); return; }

  var canvas = document.createElement('canvas');
  canvas.className = 'bg-waves-gl';
  canvas.setAttribute('aria-hidden', 'true');

  var glOpts = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' };
  var gl = canvas.getContext('webgl', glOpts) || canvas.getContext('experimental-webgl', glOpts);
  if (!gl) { showFallback(); return; }

  var VERT = [
    'attribute vec2 a_pos;',
    'void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }'
  ].join('\n');

  // Four soft wave horizons (sine pairs + value-noise so they read as water,
  // not oscilloscope lines), tinted alternately with the two ocean tokens at
  // low opacity. A faint crest highlight rides each horizon. Scrolling drifts
  // the horizons upward, as if sinking below the surface.
  var FRAG = [
    'precision mediump float;',
    'uniform float u_time;',
    'uniform vec2  u_res;',
    'uniform float u_scroll;',
    'uniform vec3  u_bg;',
    'uniform vec3  u_c1;',
    'uniform vec3  u_c2;',
    'uniform float u_boost;',
    '',
    'float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.545); }',
    'float vnoise(vec2 p) {',
    '  vec2 i = floor(p); vec2 f = fract(p);',
    '  vec2 u = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),',
    '             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);',
    '}',
    'float fbm(vec2 p) { return vnoise(p) * 0.65 + vnoise(p * 2.4 + 17.3) * 0.35; }',
    '',
    'float horizon(vec2 p, float base, float amp, float freq, float sp, float ph) {',
    '  return base',
    '    + amp * sin(p.x * freq + u_time * sp + ph)',
    '    + amp * 0.55 * sin(p.x * freq * 1.83 - u_time * sp * 0.62 + ph * 1.7)',
    '    + amp * 1.5 * (fbm(vec2(p.x * freq * 0.45 + ph, u_time * 0.05 + ph)) - 0.5);',
    '}',
    '',
    'void main() {',
    '  vec2 uv = gl_FragCoord.xy / u_res;',
    '  vec2 p = vec2(uv.x * (u_res.x / u_res.y), uv.y);',
    '  vec3 col = u_bg;',
    '',
    '  // faint vertical wash so the field never reads as flat',
    '  col = mix(col, u_c1, 0.02 * u_boost * smoothstep(0.35, 1.05, uv.y));',
    '',
    '  float s = u_scroll;',
    '  float y1 = horizon(p, 0.86 - s * 0.050, 0.028, 1.9,  0.22, 0.0);',
    '  float y2 = horizon(p, 0.60 - s * 0.080, 0.038, 1.5, -0.16, 2.4);',
    '  float y3 = horizon(p, 0.37 - s * 0.030, 0.032, 2.2,  0.13, 4.1);',
    '  float y4 = horizon(p, 0.15 - s * 0.012, 0.026, 1.7, -0.10, 5.6);',
    '',
    '  float soft = 0.045;',
    '  float w1 = smoothstep(y1 + soft, y1 - soft, uv.y);',
    '  float w2 = smoothstep(y2 + soft, y2 - soft, uv.y);',
    '  float w3 = smoothstep(y3 + soft, y3 - soft, uv.y);',
    '  float w4 = smoothstep(y4 + soft, y4 - soft, uv.y);',
    '',
    '  col = mix(col, u_c1, w1 * 0.055 * u_boost);',
    '  col = mix(col, u_c2, w2 * 0.050 * u_boost);',
    '  col = mix(col, u_c1, w3 * 0.050 * u_boost);',
    '  col = mix(col, u_c2, w4 * 0.045 * u_boost);',
    '',
    '  // luminous hairline where each horizon meets the water above it',
    '  col = mix(col, u_c1, w1 * (1.0 - w1) * 4.0 * 0.035 * u_boost);',
    '  col = mix(col, u_c2, w2 * (1.0 - w2) * 4.0 * 0.030 * u_boost);',
    '  col = mix(col, u_c1, w3 * (1.0 - w3) * 4.0 * 0.030 * u_boost);',
    '  col = mix(col, u_c2, w4 * (1.0 - w4) * 4.0 * 0.025 * u_boost);',
    '',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
    return sh;
  }

  var vs = compile(gl.VERTEX_SHADER, VERT);
  var fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) { showFallback(); return; }

  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { showFallback(); return; }
  gl.useProgram(prog);

  // One fullscreen triangle — no index buffer needed
  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var aPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  var U = {
    time: gl.getUniformLocation(prog, 'u_time'),
    res: gl.getUniformLocation(prog, 'u_res'),
    scroll: gl.getUniformLocation(prog, 'u_scroll'),
    bg: gl.getUniformLocation(prog, 'u_bg'),
    c1: gl.getUniformLocation(prog, 'u_c1'),
    c2: gl.getUniformLocation(prog, 'u_c2'),
    boost: gl.getUniformLocation(prog, 'u_boost')
  };

  // The gradients are low-frequency, so a half-resolution backing store
  // upscaled by CSS is indistinguishable and quarters the fragment work.
  var RES_SCALE = 0.5;
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr * RES_SCALE));
    canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr * RES_SCALE));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  document.body.appendChild(canvas);
  resize();
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });

  // Theme colors: current values ease toward the active theme's targets so a
  // toggle crossfades in step with the site's CSS transitions.
  var target = readThemeColors();
  var current = {
    bg: target.bg.slice(), c1: target.c1.slice(), c2: target.c2.slice(),
    boost: target.boost
  };
  new MutationObserver(function () { target = readThemeColors(); })
    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  function approach(cur, tgt, k) {
    for (var i = 0; i < 3; i++) cur[i] += (tgt[i] - cur[i]) * k;
  }

  var rafId = 0;
  var elapsed = 0;      // shader time, excludes hidden-tab gaps
  var lastTick = 0;

  function frame(now) {
    if (!lastTick) lastTick = now;
    var dt = Math.min((now - lastTick) / 1000, 0.1);
    lastTick = now;
    elapsed += dt;

    var k = Math.min(1, dt * 6);
    approach(current.bg, target.bg, k);
    approach(current.c1, target.c1, k);
    approach(current.c2, target.c2, k);
    current.boost += (target.boost - current.boost) * k;

    gl.uniform1f(U.time, elapsed);
    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform1f(U.scroll, (window.scrollY || 0) / Math.max(1, window.innerHeight));
    gl.uniform3fv(U.bg, current.bg);
    gl.uniform3fv(U.c1, current.c1);
    gl.uniform3fv(U.c2, current.c2);
    gl.uniform1f(U.boost, current.boost);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    rafId = requestAnimationFrame(frame);
  }
  rafId = requestAnimationFrame(frame);

  // Don't burn GPU while the tab is hidden
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!rafId) {
      lastTick = 0;
      rafId = requestAnimationFrame(frame);
    }
  });

  function stopAndFallback() {
    cancelAnimationFrame(rafId);
    rafId = 0;
    canvas.remove();
    showFallback();
  }

  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();
    stopAndFallback();
  });

  // If reduced-motion is switched on mid-session, retire the animation
  var onReduceChange = function (e) { if (e.matches) stopAndFallback(); };
  if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', onReduceChange);
  else if (reduceMQ.addListener) reduceMQ.addListener(onReduceChange);
})();
