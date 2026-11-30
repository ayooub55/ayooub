/* ============================================================================
   Effet fluide interactif dans le hero — WebGL2, sans aucune librairie.

   Principe (3 passes) :
     1. un champ de VITESSE est advecté + légèrement diffusé ;
     2. un champ de COLORANT est transporté par cette vitesse, avec dissipation ;
     3. une passe d'affichage colorise le colorant (ambre → turquoise → menthe).
   Le curseur (ou le doigt) injecte de la vitesse et du colorant : on obtient
   une traînée qui tourbillonne et se dissout.

   Dégradation propre : si WebGL2 / les textures flottantes manquent, ou si
   l'utilisateur a demandé « moins d'animations », le canvas n'est pas créé :
   le hero reste exactement comme avant.

   Fichier inliné dans index.html par tools/build_biochimie.py.
   ========================================================================== */
(function () {
  "use strict";

  var hero = document.querySelector(".hero");
  if (!hero) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var cv = document.createElement("canvas");
  cv.className = "fx";
  cv.setAttribute("aria-hidden", "true");

  var gl = cv.getContext("webgl2", {
    antialias: false,
    alpha: true,
    premultipliedAlpha: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power"
  });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return; // repli silencieux
  hero.insertBefore(cv, hero.firstChild);
  hero.classList.add("has-fx");

  /* ---------- shaders ---------- */
  var VS = [
    "#version 300 es",
    "out vec2 uv;",
    "void main(){",
    "  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));",
    "  uv = p;",
    "  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);",
    "}"
  ].join("\n");

  var STEP = [
    "#version 300 es",
    "precision highp float;",
    "in vec2 uv; out vec4 o;",
    "uniform sampler2D uSrc, uVel;",
    "uniform float dt, diss, rad, aspect;",
    "uniform vec2 pt, texel;",
    "uniform vec3 val;",
    "void main(){",
    "  vec2 v = texture(uVel, uv).xy;",
    "  vec2 q = uv - dt * v;",
    "  vec4 s = texture(uSrc, q);",
    "  vec4 a = (texture(uSrc, q + vec2(texel.x, 0.0))",
    "          + texture(uSrc, q - vec2(texel.x, 0.0))",
    "          + texture(uSrc, q + vec2(0.0, texel.y))",
    "          + texture(uSrc, q - vec2(0.0, texel.y))) * 0.25;",
    "  s = mix(s, a, 0.35) * diss;",
    "  vec2 p = uv - pt; p.x *= aspect;",
    "  s.xyz += val * exp(-dot(p, p) / rad);",
    "  o = s;",
    "}"
  ].join("\n");

  // Colorisation « biochimie » : ambre (comme le hero) → turquoise → menthe.
  var SHOW = [
    "#version 300 es",
    "precision highp float;",
    "in vec2 uv; out vec4 o;",
    "uniform sampler2D uDye;",
    "void main(){",
    "  float t = clamp(texture(uDye, uv).x, 0.0, 1.6);",
    "  vec3 c = vec3(0.0);",
    "  c = mix(c, vec3(1.00, 0.66, 0.13), smoothstep(0.00, 0.26, t));",
    "  c = mix(c, vec3(0.11, 0.86, 0.80), smoothstep(0.22, 0.72, t));",
    "  c = mix(c, vec3(0.72, 1.00, 0.94), smoothstep(0.72, 1.32, t));",
    "  vec2 d = uv - 0.5;",
    "  c *= 1.0 - dot(d, d) * 0.9;",
    "  c *= 0.92 + 0.08 * sin(gl_FragCoord.y * 1.7);",
    "  o = vec4(c, smoothstep(0.004, 0.09, t) * 0.96);",
    "}"
  ].join("\n");

  function sh(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }
  function prog(fs) {
    var p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    var u = {};
    for (var i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      var k = gl.getActiveUniform(p, i).name;
      u[k] = gl.getUniformLocation(p, k);
    }
    return { p: p, u: u };
  }

  var pStep, pShow;
  try {
    pStep = prog(STEP);
    pShow = prog(SHOW);
  } catch (e) {
    cv.remove();
    return;
  }

  /* ---------- textures / framebuffers ---------- */
  function mk(w, h) {
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { t: t, f: f };
  }
  function dbl(w, h) {
    var a = mk(w, h), b = mk(w, h);
    return {
      get r() { return a; },
      get w() { return b; },
      swap: function () { var x = a; a = b; b = x; },
      dispose: function () {
        gl.deleteFramebuffer(a.f); gl.deleteTexture(a.t);
        gl.deleteFramebuffer(b.f); gl.deleteTexture(b.t);
      }
    };
  }

  var vel, dye, SW = 0, SH = 0, aspect = 1, dpr = 1;
  function init() {
    var r = hero.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = Math.max(2, Math.round(r.width * dpr));
    cv.height = Math.max(2, Math.round(r.height * dpr));
    aspect = r.width / r.height;
    SW = 208;
    SH = Math.max(56, Math.round(SW / aspect));
    if (vel) { vel.dispose(); dye.dispose(); }
    vel = dbl(SW, SH);
    dye = dbl(SW, SH);
  }

  function step(target, vsrc, dt, diss, pt, val, rad) {
    gl.useProgram(pStep.p);
    var u = pStep.u;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.w.f);
    gl.viewport(0, 0, SW, SH);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, target.r.t);
    gl.uniform1i(u.uSrc, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, vsrc.r.t);
    gl.uniform1i(u.uVel, 1);
    gl.uniform1f(u.dt, dt);
    gl.uniform1f(u.diss, diss);
    gl.uniform1f(u.rad, rad);
    gl.uniform1f(u.aspect, aspect);
    gl.uniform2f(u.pt, pt[0], pt[1]);
    gl.uniform2f(u.texel, 1 / SW, 1 / SH);
    gl.uniform3f(u.val, val[0], val[1], val[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    target.swap();
  }

  /* ---------- entrées ---------- */
  var splats = [], last = null, lastMove = 0;

  function addSplat(x, y, dx, dy, strength) {
    splats.push({ x: x, y: y, dx: dx, dy: dy, s: strength || 1 });
    if (splats.length > 24) splats.shift(); // garde-fou
  }

  hero.addEventListener("pointermove", function (e) {
    var r = hero.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width;
    var y = 1 - (e.clientY - r.top) / r.height;
    if (last) addSplat(x, y, x - last[0], y - last[1], 1);
    last = [x, y];
    lastMove = performance.now();
  }, { passive: true });

  hero.addEventListener("pointerleave", function () { last = null; }, { passive: true });

  var rz = null;
  window.addEventListener("resize", function () {
    clearTimeout(rz);
    rz = setTimeout(init, 180);
  }, { passive: true });

  /* ---------- boucle ---------- */
  var running = true, visible = true, t0 = performance.now();

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
    }, { rootMargin: "120px" }).observe(hero);
  }
  document.addEventListener("visibilitychange", function () {
    running = !document.hidden;
    if (running) requestAnimationFrame(frame);
  });

  init();
  // amorçage : quelques splats pour que le hero soit vivant dès le chargement
  (function seed() {
    for (var i = 0; i < 6; i++) {
      var a = i * 1.1;
      addSplat(0.5 + 0.3 * Math.cos(a), 0.5 + 0.3 * Math.sin(a),
               0.02 * Math.cos(a + 2), 0.02 * Math.sin(a + 2), 1);
    }
  })();

  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (!visible || !vel || !dye) return;

    var tt = (now - t0) / 1000;

    // au repos : une petite nappe qui dérive lentement (ambiance douce)
    if (now - lastMove > 2200) {
      var x = 0.5 + 0.32 * Math.sin(tt * 0.55);
      var y = 0.5 + 0.26 * Math.sin(tt * 0.9 + 1.1);
      addSplat(x, y, 0.010 * Math.cos(tt * 0.55), 0.010 * Math.cos(tt * 0.9 + 1.1), 0.45);
    }

    var dt = 1 / 60;
    // 1. diffusion lente du champ de vitesse (sans injection)
    step(vel, vel, dt, 0.985, [0, 0], [0, 0, 0], 1);
    // 2. transport du colorant par la vitesse
    step(dye, vel, dt, 0.992, [0, 0], [0, 0, 0], 1);
    // 3. injection des splats (vitesse puis colorant)
    while (splats.length) {
      var s = splats.shift();
      step(vel, vel, 0, 1, [s.x, s.y], [s.dx * 110 * s.s, s.dy * 110 * s.s, 0], 0.004);
      step(dye, vel, 0, 1, [s.x, s.y], [0.5 * s.s, 0, 0], 0.003);
    }
    // 4. affichage
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.useProgram(pShow.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, dye.r.t);
    gl.uniform1i(pShow.u.uDye, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  init();
  requestAnimationFrame(frame);
})();
