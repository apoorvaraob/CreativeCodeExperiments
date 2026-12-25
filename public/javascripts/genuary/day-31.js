// Genuary Day 31: "GLSL day (shaders)"
// Everything here is computed per pixel on the GPU by a fragment shader:
// a silk saree drifts in deep water: a crimson body scattered with gold
// paisley butis, green borders woven with zari temple triangles and dots,
// and a richly worked pallu. Its folds are a height field of travelling
// waves bent by warped fractal noise, so slow currents roll through it.
// The zari is shaded as metal thread, dark until it catches the light. Light from the surface falls in shafts,
// throws dancing caustics across the cloth, glows through the thin fabric,
// and catches specks drifting in the water.

let genuary_day31 = function(p) {
  const VERT = `
attribute vec3 aPosition;
void main() {
  vec4 pos = vec4(aPosition, 1.0);
  pos.xy = pos.xy * 2.0 - 1.0;
  gl_Position = pos;
}`;

  const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;

float hash(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 q) {
  vec2 i = floor(q), f = fract(q);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 q) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(q); q = q * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

// caustics: light focused by the moving water surface into a web of bright lines
float caustic(vec2 q, float t) {
  vec2 i = q;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = q + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(q.x / (sin(i.x + tt) / inten), q.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0;
  c = clamp(1.17 - pow(c, 1.4), 0.0, 1.0);
  return pow(c, 8.0);
}

// height of the cloth: slow currents travelling through it, bent by a warp
float H(vec2 q, float t) {
  float w = fbm(q * 0.55 + vec2(t * 0.06, -t * 0.04));
  float a = sin(q.x * 3.0 + q.y * 1.1 - t * 0.9 + w * 2.4);
  float b = sin(q.y * 4.2 - q.x * 1.4 + t * 0.6 + w * 1.8);
  float c = sin(q.x * 7.5 + q.y * 3.0 - t * 1.4 + w * 3.0);
  return a * 0.7 + b * 0.32 + c * 0.08;
}

// ---- the saree's weave --------------------------------------------------
const float LX = 1.25;   // half length of the visible stretch of saree
const float LY = 0.3;    // half width
const float AA = 0.0035; // edge softness, about a pixel

vec2 rot2(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
float band(float x, float c, float w) { return smoothstep(w + AA, w - AA, abs(x - c)); }

// a paisley (mankolam): a teardrop whose tip curls round
float paisley(vec2 p) {
  float r = length(p);
  float a = atan(p.y, p.x) + 1.6 * r;
  float rr = 0.38 + 0.55 * pow(0.5 + 0.5 * cos(a - 0.5), 7.0);
  return r - rr;
}

// returns the silk colour in rgb and how much gold zari covers the point in a
vec4 saree(vec2 pp) {
  vec3 CRIMSON = vec3(0.46, 0.015, 0.06);
  vec3 GREEN = vec3(0.012, 0.2, 0.1);
  float nx = pp.x / LX;
  float ay = abs(pp.y) / LY;               // 0 at the middle, 1 at the selvedge
  vec3 base = CRIMSON;
  float z = 0.0;

  if (ay > 0.68) {
    // the border: green silk with zari lines, temple triangles and a row of dots
    base = GREEN;
    float b = (abs(pp.y) - 0.68 * LY) / (0.32 * LY);   // 0..1 across the border
    float bw = 0.32 * LY;
    z = max(z, band(b * bw, 0.03 * bw, 0.018 * bw + 0.0015));
    z = max(z, band(b * bw, 0.95 * bw, 0.035 * bw));
    float P = 0.05;
    float tri = abs(fract(pp.x / P) - 0.5) * 2.0;
    float tb = (b - 0.1) / 0.42;
    if (tb > 0.0 && tb < 1.0) z = max(z, smoothstep(tri - 0.06, tri + 0.06, tb));
    vec2 dg = vec2((fract(pp.x / 0.025) - 0.5) * 0.025, (b - 0.73) * bw);
    z = max(z, smoothstep(0.0055 + AA, 0.0055 - AA, length(dg)));
    z = max(z, band(b * bw, 0.6 * bw, 0.01 * bw + 0.001));
    z = max(z, band(b * bw, 0.86 * bw, 0.01 * bw + 0.001));
  } else if (nx > 0.5) {
    // the pallu: bands of zari, a row of large paisleys, then a gold field
    float px = pp.x - 0.5 * LX;
    float y = pp.y;
    if (px < 0.035) z = 1.0 - band(px, 0.0175, 0.004);                 // a heavy band with a red line
    else if (px < 0.2) {
      vec2 c = vec2(px - 0.115, mod(y + 0.06, 0.12) - 0.06);
      float d = paisley(rot2(c * 14.0, 1.2));
      z = smoothstep(AA * 14.0, -AA * 14.0, d) * (1.0 - smoothstep(AA * 14.0, -AA * 14.0, d + 0.12))
        + smoothstep(AA * 14.0, -AA * 14.0, d + 0.2);
      z = max(z, band(px, 0.04, 0.003));
      z = max(z, band(px, 0.195, 0.003));
    } else if (px < 0.26) {
      z = band(fract(px * 90.0), 0.5, 0.22);                          // fine stripes
    } else {
      // a field of gold with small red butis
      z = 1.0;
      vec2 g = vec2(px, y) / 0.045;
      g.x += mod(floor(g.y), 2.0) * 0.5;
      vec2 f = (fract(g) - 0.5) * 0.045;
      float d = paisley(rot2(f * 40.0, 0.4));
      z -= smoothstep(AA * 40.0, -AA * 40.0, d) * 0.95;
    }
  } else {
    // the body: crimson with scattered gold paisley butis and tiny dots
    vec2 g = pp / 0.085;
    g.x += mod(floor(g.y), 2.0) * 0.5;
    vec2 f = (fract(g) - 0.5) * 0.085;
    float flip = mod(floor(g.x) + floor(g.y), 2.0) > 0.5 ? 1.0 : -1.0;
    float k = AA * 30.0;
    vec2 pq = rot2(vec2(f.x * flip, f.y) * 30.0, 0.5);
    float d = paisley(pq);
    // an outlined paisley, a smaller one inside it and a seed at its heart
    z = smoothstep(k, -k, abs(d) - 0.07);
    z = max(z, smoothstep(k, -k, abs(paisley(pq * 1.9 + vec2(0.12, 0.05))) - 0.12));
    z = max(z, smoothstep(k, -k, length(pq + vec2(0.06, 0.0)) - 0.09));
    // between them, a small four-petalled flower
    vec2 f2 = (fract(g + 0.5) - 0.5) * 0.085;
    float fr = length(f2), fa = atan(f2.y, f2.x);
    float petal = 0.009 * (0.55 + 0.45 * abs(cos(2.0 * fa)));
    z = max(z, smoothstep(petal + AA, petal - AA, fr) * (1.0 - smoothstep(0.0022 + AA, 0.0022 - AA, fr)));
  }
  return vec4(base, clamp(z, 0.0, 1.0));
}

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;   // y up
  float t = uTime;

  // ---- the water --------------------------------------------------------
  float depth = 0.5 - uv.y;                            // 0 at the top, 1 at the bottom
  vec3 water = mix(vec3(0.035, 0.15, 0.19), vec3(0.003, 0.018, 0.03), smoothstep(0.0, 1.0, depth));
  // shafts of light slanting down from the surface
  float sx = uv.x + uv.y * 0.32;
  float rays = 0.0;
  rays += exp(-pow((sx + 0.42 + 0.03 * sin(t * 0.3)) / 0.06, 2.0));
  rays += exp(-pow((sx - 0.05 + 0.04 * sin(t * 0.23 + 1.0)) / 0.09, 2.0)) * 0.8;
  rays += exp(-pow((sx - 0.5 + 0.03 * sin(t * 0.37 + 2.0)) / 0.05, 2.0)) * 0.7;
  rays *= 0.55 + 0.45 * noise(vec2(sx * 14.0, t * 0.6));
  rays *= smoothstep(1.05, 0.05, depth);
  water += vec3(0.16, 0.32, 0.3) * rays * 0.5;
  // the bright, broken underside of the surface
  float surf = smoothstep(0.38, 0.5, uv.y);
  water += vec3(0.3, 0.55, 0.52) * surf * (0.3 + 0.7 * caustic(vec2(uv.x * 5.0, uv.y * 14.0) + 20.0, t * 0.5));

  // ---- the cloth --------------------------------------------------------
  vec2 c0 = vec2(-0.55 + 0.05 * sin(t * 0.11), 0.03 * sin(t * 0.09) - 0.03);
  vec2 q = rot(0.18 * sin(t * 0.07) - 0.22) * (uv - c0);
  float h = H(q * 3.0, t * 0.5);
  vec2 qd = q + vec2(h * 0.012, h * 0.018);            // the folds shift the outline a little
  // a long sheet with soft corners whose hems ripple in the current
  float shape = pow(pow(abs(qd.x / LX), 6.0) + pow(abs(qd.y / LY), 6.0), 1.0 / 6.0);
  shape += 0.05 * sin(qd.x * 7.0 - t * 1.1 + sign(qd.y) * 1.3) * smoothstep(0.1, 0.3, abs(qd.y));
  shape += 0.03 * sin(qd.y * 11.0 + t * 0.9) * smoothstep(0.8, 1.25, abs(qd.x));
  shape += 0.02 * (fbm(qd * 2.0 + vec2(t * 0.1, 0.0)) - 0.5);
  float mask = smoothstep(1.0 + 0.012, 1.0 - 0.012, shape);

  float e = 0.004;
  float hx = H((q + vec2(e, 0.0)) * 3.0, t * 0.5) - h;
  float hy = H((q + vec2(0.0, e)) * 3.0, t * 0.5) - h;
  vec3 N = normalize(vec3(-hx / e * 0.16, -hy / e * 0.16, 1.0));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 L = normalize(vec3(0.25, 0.85, 0.45));           // light from the surface above

  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(reflect(-L, N), V), 0.0), 60.0);
  float sheen = pow(1.0 - N.z, 1.5);
  float through = (1.0 - diff) * 0.5;                   // light glowing through the thin silk
  float caus = caustic(q * 11.0 + N.xy * 1.2 - 250.0, t * 0.55) * clamp(N.y * 0.8 + 0.6, 0.0, 1.0);

  // the weave rides on the folds, so the pattern bends with the cloth
  vec4 pat = saree(qd + N.xy * 0.004);
  vec3 base = pat.rgb;
  float z = pat.a;
  vec3 GOLD = vec3(1.0, 0.72, 0.28);
  // shot silk: the crimson flushes toward magenta where the cloth turns away
  vec3 silk = mix(base, base * vec3(1.3, 0.6, 2.2) + vec3(0.03, 0.0, 0.04), sheen * 0.8);
  vec3 silkCol = silk * (0.1 + 0.95 * pow(diff, 1.5)) + silk * caus * 0.8 + vec3(1.0, 0.85, 0.8) * spec * 0.35;
  silkCol += base * through * 0.25 * smoothstep(0.6, -0.4, depth);
  // zari: metal thread, dark until it catches the light, then blazing
  float glint = pow(max(dot(reflect(-L, N), V), 0.0), 18.0);
  vec3 zariCol = GOLD * (0.06 + 0.5 * pow(diff, 2.0)) + GOLD * glint * 1.6 + GOLD * spec * 2.0 + GOLD * caus * 1.4;
  vec3 cloth = mix(silkCol, zariCol, z);
  // a bright line where the hem turns toward the light
  float hem = mask * (1.0 - mask) * 4.0;
  cloth += GOLD * hem * 0.3;
  // the water tints what it surrounds, more toward the depths
  cloth = mix(cloth * vec3(0.9, 0.97, 0.97), water, 0.06 + 0.3 * smoothstep(0.2, 1.0, depth));
  float opacity = 0.86 + 0.12 * min(1.0, (1.0 - N.z) * 4.0);

  vec3 col = mix(water, cloth, mask * clamp(opacity, 0.0, 0.95));

  // ---- specks drifting in the water -------------------------------------
  for (int k = 0; k < 2; k++) {
    float sc = k == 0 ? 26.0 : 48.0;
    vec2 g = uv * sc + vec2(t * 0.15 * float(k + 1), t * (0.25 + 0.1 * float(k)));
    vec2 id = floor(g), f = fract(g) - 0.5;
    float rnd = hash(id + float(k) * 13.0);
    if (rnd > 0.86) {
      vec2 o = vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5;
      float d = length(f - o * 0.6);
      float tw = 0.6 + 0.4 * sin(t * 2.0 + rnd * 40.0);
      col += vec3(0.55, 0.75, 0.7) * smoothstep(0.08, 0.0, d) * tw * (k == 0 ? 0.35 : 0.2) * (1.0 - 0.6 * depth);
    }
  }

  col *= 1.0 - 0.35 * pow(length(uv * vec2(0.9, 1.1)), 2.0);
  col = aces(col * 1.2);
  col = pow(col, vec3(1.0 / 2.2));
  gl_FragColor = vec4(col, 1.0);
}`;

  let sh;

  p.setup = function() {
    p.createCanvas(800, 600, p.WEBGL);
    p.setAttributes({ antialias: false, alpha: false });
    sh = p.createShader(VERT, FRAG);
    p.noStroke();
  };

  p.draw = function() {
    p.shader(sh);
    sh.setUniform('uRes', [p.width * p.pixelDensity(), p.height * p.pixelDensity()]);
    // real time, so the water moves at the same pace on any machine
    sh.setUniform('uTime', p.millis() / 1000);
    p.rect(0, 0, p.width, p.height);
  };
};
