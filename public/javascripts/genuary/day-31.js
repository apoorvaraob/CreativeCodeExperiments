// Genuary Day 31: "GLSL day (shaders)"
// Everything here is computed per pixel on the GPU by a fragment shader:
// a sheet of silk hangs in a dark room. Its folds are a height field of
// warped fractal noise; normals from that field are lit by a key light,
// a soft sheen and a warm glow passing through the thin cloth from behind.
// A five-petal rose, the motif of this collection, is stitched in gold.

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

// height of the cloth: long vertical folds, bent by a slow warp
float H(vec2 q, float t) {
  float w = fbm(q * vec2(0.7, 0.4) + vec2(t * 0.5, -t * 0.2));
  float folds = sin(q.x * 5.0 + w * 2.6 + sin(q.y * 1.2 + t) * 0.9);
  float fine = sin(q.x * 13.0 + w * 4.0 + q.y * 0.8) * 0.18;
  return folds * 0.7 + fine + fbm(q * 2.2 + w - t * 0.2) * 0.25;
}

vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;   // y up
  float t = uTime * 0.12;

  // the sheet: a billowing top edge, a waving hem and soft sides
  float top = 0.40 + 0.03 * sin(uv.x * 3.0 + t * 2.0);
  float hem = -0.30 + 0.06 * sin(uv.x * 4.0 - t * 2.5) + 0.03 * sin(uv.x * 9.0 + t * 3.0);
  float side = 0.60 + 0.04 * sin(uv.y * 5.0 + t * 2.0);
  float mask = smoothstep(top + 0.006, top - 0.006, uv.y)
             * smoothstep(hem - 0.008, hem + 0.008, uv.y)
             * smoothstep(side + 0.006, side - 0.006, abs(uv.x));

  vec2 q = uv * vec2(3.2, 2.0);
  float h = H(q, t);
  float e = 0.003;
  float hx = H(q + vec2(e, 0.0), t) - h;
  float hy = H(q + vec2(0.0, e), t) - h;
  vec3 N = normalize(vec3(-hx / e * 0.22, -hy / e * 0.22, 1.0));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 L = normalize(vec3(-0.45, 0.55, 0.7));

  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(reflect(-L, N), V), 0.0), 40.0);
  float sheen = pow(1.0 - max(dot(N, V), 0.0), 2.5);
  float back = smoothstep(hem, top, uv.y) * (0.5 + 0.5 * (1.0 - diff));   // light through the cloth

  // linear colours: deep umber in the folds, warm ivory where the light lands
  vec3 lit = vec3(0.78, 0.62, 0.42);
  vec3 shade = vec3(0.035, 0.018, 0.006);
  vec3 cloth = mix(shade, lit, pow(diff, 1.6));
  cloth += vec3(0.9, 0.7, 0.45) * spec * 0.25;
  cloth += vec3(0.6, 0.42, 0.2) * sheen * 0.25;
  cloth += vec3(0.55, 0.36, 0.16) * back * 0.12;

  // a gold rose stitched into the cloth, riding on its folds
  vec2 ruv = uv - vec2(0.0, 0.05) + N.xy * 0.02;
  float r = length(ruv);
  float a = atan(ruv.y, ruv.x) + t * 0.3;
  float d = abs(r - 0.17 * abs(cos(2.5 * a)) - 0.02);
  float thread = smoothstep(0.006, 0.0, d);
  cloth = mix(cloth, vec3(0.72, 0.42, 0.10) * (0.3 + 0.9 * diff) + spec * 0.5, thread * 0.85);

  // the dark room: a glow behind the sheet and its reflection on the floor
  vec3 bg = vec3(0.012, 0.010, 0.008);
  bg += vec3(0.30, 0.20, 0.10) * exp(-pow(length(uv - vec2(0.0, 0.08)), 2.0) * 4.0) * 0.6;
  float floorY = -0.36;
  if (uv.y < floorY) {
    float refl = exp(-abs(uv.y - floorY) * 14.0) * smoothstep(side + 0.1, 0.0, abs(uv.x));
    bg += vec3(0.55, 0.40, 0.22) * refl * 0.35;
  }

  vec3 col = mix(bg, cloth, mask);
  col = aces(col * 0.95);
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
    sh.setUniform('uTime', p.frameCount / 60);
    p.rect(0, 0, p.width, p.height);
  };
};
