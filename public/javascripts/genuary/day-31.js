// Genuary Day 31: "GLSL day (shaders)"
// Everything here is computed per pixel on the GPU by a fragment shader:
// a sheet of silk drifts in deep water. Its folds are a height field of
// travelling waves bent by warped fractal noise, so slow currents roll
// through it; its edges ripple. Light from the surface falls in shafts,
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
  vec2 c0 = vec2(0.06 * sin(t * 0.11), 0.03 * sin(t * 0.09) - 0.03);
  vec2 q = rot(0.18 * sin(t * 0.07) - 0.22) * (uv - c0);
  float h = H(q * 3.0, t * 0.5);
  vec2 qd = q + vec2(h * 0.012, h * 0.018);            // the folds shift the outline a little
  // a long sheet with soft corners whose hems ripple in the current
  float shape = pow(pow(abs(qd.x / 0.78), 4.0) + pow(abs(qd.y / 0.29), 4.0), 0.25);
  shape += 0.07 * sin(qd.x * 9.0 - t * 1.1 + sign(qd.y) * 1.3) * smoothstep(0.1, 0.29, abs(qd.y));
  shape += 0.05 * sin(qd.y * 11.0 + t * 0.9) * smoothstep(0.4, 0.78, abs(qd.x));
  shape += 0.05 * (fbm(qd * 2.0 + vec2(t * 0.1, 0.0)) - 0.5);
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

  vec3 silk = vec3(0.86, 0.78, 0.6);
  vec3 cloth = silk * (0.05 + 0.75 * pow(diff, 2.0));
  cloth += silk * caus * 0.6;
  cloth += vec3(0.75, 0.85, 0.8) * sheen * 0.35;
  cloth += vec3(0.9, 0.8, 0.55) * through * 0.18 * smoothstep(0.6, -0.4, depth);
  cloth += vec3(0.9, 1.0, 0.95) * spec * 0.7;
  // a bright line where the hem turns toward the light
  float hem = mask * (1.0 - mask) * 4.0;
  cloth += silk * hem * 0.35;
  // the water tints what it surrounds, more toward the depths
  cloth = mix(cloth * vec3(0.82, 0.95, 0.95), water, 0.12 + 0.35 * smoothstep(0.2, 1.0, depth));
  float opacity = 0.58 + 0.35 * min(1.0, (1.0 - N.z) * 4.0);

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
