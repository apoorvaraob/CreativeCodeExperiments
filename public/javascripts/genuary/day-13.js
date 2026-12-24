// Genuary Day 13: "Self portrait"
// A bust, wrapped in bands of bold graphic pattern, in a crowd of patterned
// spheres. Everything is drawn by a fragment shader: the head is a signed
// distance field of blended ellipsoids and capsules, the spheres are simple
// distance fields, and each pixel is found by ray marching. Every form is cut
// into horizontal bands, and each band carries its own pattern (checkers,
// halftone gradients, stepped zigzags, a mesh, stripes or a line of type)
// that slides around the form at its own speed. The hair is a full bob
// with a deep side part and a swept fringe, in platinum blonde.
// The eyes are rose curves, the motif of this collection, glowing gold.

let genuary_day13 = function(p) {
  const VERT = `
attribute vec3 aPosition;
void main() {
  vec4 pos = vec4(aPosition, 1.0);
  pos.xy = pos.xy * 2.0 - 1.0;
  gl_Position = pos;
}`;

  const FRAG = `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uYaw;
uniform sampler2D uType;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float ell(vec3 q, vec3 r) {
  float k0 = length(q / r);
  float k1 = length(q / (r * r));
  return k0 * (k0 - 1.0) / k1;
}
float cap(vec3 q, vec3 a, vec3 b, float r) {
  vec3 pa = q - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
// a capsule that tapers from radius r0 at a to r1 at b, for hair pieces that end in a point
float capT(vec3 q, vec3 a, vec3 b, float r0, float r1) {
  vec3 pa = q - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(r0, r1, h);
}
mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }

const vec3 EYE = vec3(0.25, 0.07, 0.6);

float head(vec3 q) {
  vec3 m = vec3(abs(q.x), q.yz);
  float d = ell(q - vec3(0.0, 0.26, -0.08), vec3(0.74, 0.8, 0.88));
  d = smin(d, ell(q - vec3(0.0, -0.22, 0.1), vec3(0.58, 0.72, 0.68)), 0.3);
  d = smin(d, ell(q - vec3(0.0, -0.8, 0.4), vec3(0.2, 0.16, 0.16)), 0.18);
  d = smin(d, ell(m - vec3(0.36, -0.08, 0.42), vec3(0.2, 0.15, 0.2)), 0.18);
  d = smin(d, cap(m, vec3(0.0, 0.21, 0.66), vec3(0.4, 0.22, 0.56), 0.075), 0.14);
  d = smax(d, -ell(m - vec3(0.25, 0.07, 0.78), vec3(0.14, 0.09, 0.13)), 0.06);
  d = min(d, length(m - EYE) - 0.115);
  float lid = abs(length(m - EYE) - 0.128) - 0.012;
  lid = max(lid, -(m.y - EYE.y - 0.025));
  d = smin(d, lid, 0.02);
  d = smin(d, cap(q, vec3(0.0, 0.14, 0.74), vec3(0.0, -0.2, 0.93), 0.055), 0.1);
  d = smin(d, ell(q - vec3(0.0, -0.22, 0.88), vec3(0.1, 0.07, 0.08)), 0.06);
  d = smin(d, ell(m - vec3(0.07, -0.25, 0.8), vec3(0.06, 0.045, 0.06)), 0.05);
  d = smin(d, ell(q - vec3(0.0, -0.44, 0.72), vec3(0.16, 0.04, 0.07)), 0.08);
  d = smin(d, ell(q - vec3(0.0, -0.53, 0.7), vec3(0.14, 0.045, 0.07)), 0.08);
  d = smax(d, -max(length(vec2(q.y + 0.485, q.z - 0.79)) - 0.012, abs(q.x) - 0.15), 0.012);
  d = smin(d, ell(m - vec3(0.74, 0.0, -0.06), vec3(0.07, 0.2, 0.13)), 0.06);
  d = smin(d, cap(q, vec3(0.0, -0.5, -0.1), vec3(0.0, -1.45, -0.06), 0.37), 0.25);
  d = smin(d, ell(q - vec3(0.0, -1.75, -0.12), vec3(1.45, 0.45, 0.6)), 0.35);
  return d;
}

// hair: a full bob, chin to jaw length, with a deep side part. A big rounded
// crown lifts at the parting; the hair swells over the cheeks and then turns
// under at the ends, which are bevelled round; a heavy sweep of fringe runs
// from the parting across the forehead and down past the opposite temple.
const float PART = 0.3;   // the parting, on the bust's left (viewer's right)
float hair(vec3 q) {
  float ang = atan(q.x, q.z + 0.1);                // 0 at the front, +-pi at the back
  // crown, fuller and lifted on the parting side
  float d = ell(q - vec3(0.04, 0.3, -0.1), vec3(0.88, 0.94, 0.99));
  // the fall: swells over the cheeks, then turns under toward the jaw
  float flare = 0.1 * smoothstep(0.35, -0.25, q.y) - 0.17 * smoothstep(-0.38, -0.8, q.y);
  vec2 c2 = vec2(q.x, q.z + 0.1) / vec2(0.86 + flare, 0.94 + flare);
  float curt = (length(c2) - 1.0) * 0.86;
  curt = abs(curt + 0.09) - 0.09;
  curt = max(curt, q.y - 0.35);
  d = smin(d, curt, 0.18);
  // an A-line: a touch longer toward the face than at the nape
  float bottom = mix(-0.8, -0.68, smoothstep(0.8, 2.8, abs(ang)));
  d = smax(d, bottom - q.y, 0.12);                 // big round bevel at the ends
  // clear the face, with the hairline higher on the parting side
  d = smax(d, -ell(q - vec3(0.12, -0.26, 0.98), vec3(0.62, 1.12, 0.82)), 0.07);
  // the sweep of fringe, from the parting across the brow to the far cheek
  float fr = capT(q, vec3(PART, 0.84, 0.56), vec3(-0.12, 0.58, 0.76), 0.13, 0.12);
  fr = smin(fr, capT(q, vec3(-0.12, 0.58, 0.76), vec3(-0.56, 0.3, 0.66), 0.12, 0.1), 0.06);
  fr = smin(fr, capT(q, vec3(-0.56, 0.3, 0.66), vec3(-0.68, -0.4, 0.42), 0.1, 0.03), 0.08);
  d = smin(d, fr, 0.1);
  // the parting line
  d += 0.025 * smoothstep(0.035, 0.0, abs(q.x - PART)) * smoothstep(0.55, 0.75, q.y) * step(-0.3, q.z);
  // strands, flowing away from the parting
  float fl = atan(q.x - PART, q.y - 1.1);
  d += 0.0018 * sin(fl * 60.0 + 1.5 * sin(q.y * 3.0)) + 0.0012 * sin(fl * 150.0 + q.y * 4.0);
  return d;
}

// the spheres: centre (drifting) and radius
vec4 sphere(int i) {
  float t = uTime * 0.25;
  vec4 s;
  if (i == 0) s = vec4(-2.35, 1.0, -1.6, 1.3);
  else if (i == 1) s = vec4(2.45, 1.1, -1.9, 1.45);
  else if (i == 2) s = vec4(-2.6, -1.3, -1.1, 1.2);
  else if (i == 3) s = vec4(2.55, -1.25, -0.9, 1.2);
  else if (i == 4) s = vec4(-0.2, 2.45, -2.8, 1.5);
  else if (i == 5) s = vec4(-1.7, -2.45, -0.4, 0.9);
  else s = vec4(1.8, -2.5, -0.3, 0.95);
  float fi = float(i);
  s.xyz += 0.16 * vec3(sin(t + fi * 1.7), cos(t * 0.8 + fi * 2.3), sin(t * 0.6 + fi));
  return s;
}

// distance and object id (0 = the bust, 1..7 = spheres)
vec2 map(vec3 pw) {
  vec2 res = vec2(1e5, -1.0);
  vec3 hc = pw - vec3(0.0, -0.4, 0.0);
  float bound = length(hc * vec3(1.0, 0.7, 1.0)) - 1.75;
  vec3 hq = rotY(uYaw) * pw;
  float dh = bound > 0.3 ? bound : head(hq);
  res = vec2(dh, 0.0);
  if (bound < 0.3) {
    float dhair = hair(hq);
    if (dhair < res.x) res = vec2(dhair, 8.0);
  }
  for (int i = 0; i < 7; i++) {
    vec4 s = sphere(i);
    float d = length(pw - s.xyz) - s.w;
    if (d < res.x) res = vec2(d, float(i + 1));
  }
  return res;
}

vec3 normalAt(vec3 q) {
  vec2 e = vec2(0.0015, 0.0);
  return normalize(vec3(map(q + e.xyy).x - map(q - e.xyy).x, map(q + e.yxy).x - map(q - e.yxy).x, map(q + e.yyx).x - map(q - e.yyx).x));
}

float softShadow(vec3 ro, vec3 rd) {
  float res = 1.0, t = 0.03;
  for (int i = 0; i < 28; i++) {
    float h = map(ro + rd * t).x;
    res = min(res, 8.0 * h / t);
    t += clamp(h, 0.03, 0.4);
    if (res < 0.01 || t > 5.0) break;
  }
  return clamp(res, 0.0, 1.0);
}

float ao(vec3 q, vec3 n) {
  float o = 0.0, s = 1.0;
  for (int i = 1; i <= 4; i++) {
    float h = 0.05 * float(i);
    o += (h - map(q + n * h).x) * s;
    s *= 0.6;
  }
  return clamp(1.0 - 2.5 * o, 0.0, 1.0);
}

// the collection's palette, in pairs of figure and ground
void pair(float k, out vec3 a, out vec3 b) {
  vec3 black = vec3(0.05, 0.04, 0.035), cream = vec3(0.96, 0.9, 0.78), gold = vec3(0.9, 0.64, 0.24);
  vec3 ochre = vec3(0.7, 0.42, 0.12), violet = vec3(0.47, 0.35, 0.86), deep = vec3(0.17, 0.11, 0.36);
  vec3 concrete = vec3(0.64, 0.62, 0.58);
  if (k < 1.0) { a = gold; b = black; }
  else if (k < 2.0) { a = black; b = cream; }
  else if (k < 3.0) { a = cream; b = violet; }
  else if (k < 4.0) { a = violet; b = cream; }
  else if (k < 5.0) { a = black; b = gold; }
  else if (k < 6.0) { a = cream; b = black; }
  else if (k < 7.0) { a = gold; b = deep; }
  else if (k < 8.0) { a = black; b = concrete; }
  else { a = ochre; b = cream; }
}

// one band of pattern. u runs around the form (0..1), v across the band
// (0..1); n is how many cells fit around, rows how many across.
vec3 band(float seed, float u, float v, float n, float rows, float textReps) {
  float kind = floor(hash(seed) * 7.0);
  vec3 a, b;
  pair(floor(hash(seed + 3.1) * 9.0), a, b);
  float mask;
  if (kind < 1.0) {                    // checkerboard
    float x = sin(3.14159 * u * n) * sin(3.14159 * v * rows);
    float w = fwidth(x);
    mask = smoothstep(-w, w, x);
  } else if (kind < 2.0) {             // halftone dots, growing across the band
    vec2 c = vec2(u * n * 2.0, v * rows * 2.0);
    vec2 f = fract(c) - 0.5;
    float r = mix(0.06, 0.5, v);
    float d = length(f);
    float w = fwidth(d);
    mask = smoothstep(r + w, r - w, d);
  } else if (kind < 3.0) {             // a line of type
    float tu = fract(u * textReps);
    mask = 1.0 - texture2D(uType, vec2(tu, 1.0 - clamp((v - 0.08) / 0.84, 0.0, 1.0))).r;
    mask *= step(0.06, v) * step(v, 0.94);
  } else if (kind < 4.0) {             // stepped zigzag
    float cu = floor(u * n * 1.5), cv = floor(v * rows * 2.0);
    float tri = abs(mod(cu, 6.0) - 3.0);
    mask = mod(cv + tri, 2.0);
  } else if (kind < 5.0) {             // fine mesh
    vec2 g = abs(fract(vec2(u * n * 2.0, v * rows * 3.0)) - 0.5);
    float d = min(g.x, g.y);
    float w = fwidth(d);
    mask = smoothstep(0.12 + w, 0.12 - w, d);
  } else if (kind < 6.0) {             // diagonal stripes
    float x = sin(6.28318 * (u * n + v * rows * 0.5));
    float w = fwidth(x);
    mask = smoothstep(-w, w, x);
  } else {                             // solid
    mask = 0.0;
  }
  return mix(b, a, mask);
}

vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 ro = vec3(0.0, -0.3, 6.0);
  vec3 rd = normalize(vec3(uv, -1.76));
  vec3 col = vec3(0.02, 0.016, 0.012) * (1.0 - 0.5 * length(uv));

  float t = 2.0;
  vec2 h = vec2(0.0, -1.0);
  for (int i = 0; i < 110; i++) {
    h = map(ro + rd * t);
    if (h.x < 0.0012) break;
    t += h.x;
    if (t > 12.0) { h.y = -1.0; break; }
  }

  if (h.y >= 0.0 && h.x < 0.01) {
    vec3 pw = ro + rd * t;
    vec3 n = normalAt(pw);
    float id = h.y;
    float time = uTime;
    vec3 base;
    bool eye = false;
    float rose = 0.0;

    bool isHair = id > 7.5;
    if (isHair) {
      // platinum blonde, darker at the roots, with streaks of gold and cream
      vec3 q = rotY(uYaw) * pw;
      float fl = atan(q.x - PART, q.y - 1.1);
      float streak = sin(fl * 90.0 + sin(q.y * 4.0) * 1.2) * 0.5 + 0.5;
      streak = streak * 0.35 + 0.65 * (sin(fl * 23.0 + 1.3 + sin(q.y * 2.0)) * 0.5 + 0.5);
      vec3 platinum = vec3(0.95, 0.89, 0.74), honey = vec3(0.86, 0.7, 0.45);
      base = mix(honey, platinum, smoothstep(0.2, 0.85, streak));
      float root = smoothstep(0.22, 0.0, length(vec2(q.x - PART, q.y - 0.95)) - 0.1) * 0.6
                 + smoothstep(0.85, 1.15, q.y) * 0.3;
      base = mix(base, vec3(0.45, 0.33, 0.2), root);
    } else if (id < 0.5) {
      // the bust: bands by height in its own frame
      vec3 q = rotY(uYaw) * pw;
      float bh = 0.21;
      float y = (q.y + 2.2) / bh;
      float bi = floor(y);
      float v = fract(y);
      float dir = mod(bi, 2.0) < 1.0 ? 1.0 : -1.0;
      float u = atan(q.x, q.z) / 6.28318 + 0.5 + dir * time * (0.02 + 0.03 * hash(bi + 7.0));
      base = band(bi * 13.7 + 2.0, u, v, 28.0, 2.0, 3.0);
      vec3 m = vec3(abs(q.x), q.yz);
      vec3 e = m - EYE;
      if (length(e) < 0.122 && e.z > 0.0) {
        eye = true;
        float er = length(e.xy), ea = atan(e.y, e.x) + time * 0.4;
        rose = smoothstep(0.008, 0.0, abs(er - 0.064 * abs(cos(2.5 * ea)))) * step(er, 0.068);
      }
    } else {
      // a sphere: bands by latitude around its own tilted, spinning axis
      int si = int(id - 0.5);
      vec4 s;
      for (int k = 0; k < 7; k++) if (k == si) s = sphere(k);
      float sd = id * 5.3;
      vec3 lp = rotY(time * (0.15 + 0.2 * hash(sd)) * (hash(sd + 1.0) > 0.5 ? 1.0 : -1.0)) *
                rotX(hash(sd + 2.0) * 1.6 - 0.8) * normalize(pw - s.xyz);
      float lat = acos(clamp(lp.y, -1.0, 1.0)) / 3.14159;
      float nb = 4.0 + floor(hash(sd + 4.0) * 4.0);
      float y = lat * nb;
      float bi = floor(y);
      float v = fract(y);
      float dir = mod(bi, 2.0) < 1.0 ? 1.0 : -1.0;
      float u = atan(lp.z, lp.x) / 6.28318 + 0.5 + dir * time * 0.03 * hash(bi + sd);
      base = band(sd * 3.0 + bi * 17.1, u, v, 8.0 * nb, 1.0 + floor(hash(sd + bi) * 3.0), max(1.0, floor(nb / 3.0)));
    }

    // gentle studio light that keeps the graphics flat but the forms round
    vec3 L = normalize(vec3(-0.6, 0.6, 0.55));
    float sh = softShadow(pw + n * 0.004, L);
    float occ = ao(pw, n);
    float diff = max(dot(n, L), 0.0) * sh;
    vec3 H = normalize(L - rd);
    float spec = pow(max(dot(n, H), 0.0), 40.0) * sh;
    float rim = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);

    vec3 alb = pow(base, vec3(2.2));
    if (eye) alb = vec3(0.01);
    if (isHair) {
      // a long soft sheen across the hair, and a warm edge light
      spec = pow(max(dot(n, H), 0.0), 16.0) * sh * 1.3;
      rim *= 1.5;
    }
    vec3 c = alb * (0.32 + 0.95 * diff) * mix(0.55, 1.0, occ);
    c += vec3(1.0, 0.95, 0.85) * spec * 0.22;
    c += vec3(0.9, 0.7, 0.45) * rim * 0.12 * occ;
    if (eye) c += rose * vec3(1.0, 0.75, 0.35) * 1.8;
    // a touch of depth haze for the far spheres
    c = mix(c, vec3(0.02, 0.016, 0.012), smoothstep(6.0, 9.5, t) * 0.5);
    col = c;
  }

  col = aces(col * 1.25);
  gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), 1.0);
}`;

  let sh, type;

  // the type that wraps around the forms, drawn once into a texture
  function makeType() {
    const g = p.createGraphics(1024, 128);
    g.pixelDensity(1);
    g.background(255);
    g.fill(0);
    g.noStroke();
    g.textFont('Helvetica Neue, Helvetica, Arial, sans-serif');
    g.textStyle(p.BOLD);
    g.textSize(150);
    g.textAlign(p.LEFT, p.BASELINE);
    const str = 'SELF PORTRAIT \u00b7 ';
    const w = g.textWidth(str);
    g.push();
    g.scale(1024 / w, 1);
    g.text(str, 0, 119);
    g.pop();
    return g;
  }

  p.setup = function() {
    p.pixelDensity(1);
    p.createCanvas(800, 600, p.WEBGL);
    p.setAttributes({ antialias: false, alpha: false });
    p._renderer.GL.getExtension('OES_standard_derivatives');
    sh = p.createShader(VERT, FRAG);
    type = makeType();
    p.noStroke();
  };

  p.draw = function() {
    // real time rather than frame count, so it moves at the same pace on slow machines
    const time = p.millis() / 1000;
    p.shader(sh);
    sh.setUniform('uRes', [p.width * p.pixelDensity(), p.height * p.pixelDensity()]);
    sh.setUniform('uTime', time);
    sh.setUniform('uYaw', 0.35 + 0.5 * Math.sin(time * 0.25));
    sh.setUniform('uType', type);
    p.rect(0, 0, p.width, p.height);
  };
};
