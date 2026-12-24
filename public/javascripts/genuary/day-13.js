// Genuary Day 13: "Self portrait"
// A bust in polished gold, turning slowly in a dark studio. It is drawn
// entirely by a fragment shader: the head is a signed distance field built
// from blended ellipsoids and capsules (skull, jaw, brow, nose, lips, ears,
// neck and shoulders), found per pixel by ray marching, and lit like a
// museum object: a soft key light from the left, a warm rim from behind,
// soft shadows and ambient occlusion in the crevices. Fine contour lines are
// cut into the surface like the layers of a carved or printed sculpture, and
// the eyes are rose curves, the motif of this collection, glowing faintly.

let genuary_day13 = function(p) {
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
uniform float uYaw;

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

const vec3 EYE = vec3(0.25, 0.07, 0.6);

// the head, with x mirrored for its symmetric parts
float head(vec3 q) {
  vec3 m = vec3(abs(q.x), q.yz);
  float d = ell(q - vec3(0.0, 0.26, -0.08), vec3(0.74, 0.8, 0.88));            // skull
  d = smin(d, ell(q - vec3(0.0, -0.22, 0.1), vec3(0.58, 0.72, 0.68)), 0.3);     // face and jaw
  d = smin(d, ell(q - vec3(0.0, -0.8, 0.4), vec3(0.2, 0.16, 0.16)), 0.18);      // chin
  d = smin(d, ell(m - vec3(0.36, -0.08, 0.42), vec3(0.2, 0.15, 0.2)), 0.18);    // cheekbones
  d = smin(d, cap(m, vec3(0.0, 0.21, 0.66), vec3(0.4, 0.22, 0.56), 0.075), 0.14); // brow ridge
  d = smax(d, -ell(m - vec3(0.25, 0.07, 0.78), vec3(0.14, 0.09, 0.13)), 0.06);   // eye sockets
  d = min(d, length(m - EYE) - 0.115);                                            // eyes
  // eyelids: a thin shell over the top of each eye
  float lid = abs(length(m - EYE) - 0.128) - 0.012;
  lid = max(lid, -(m.y - EYE.y - 0.025));
  d = smin(d, lid, 0.02);
  d = smin(d, cap(q, vec3(0.0, 0.14, 0.74), vec3(0.0, -0.2, 0.93), 0.055), 0.1); // nose bridge
  d = smin(d, ell(q - vec3(0.0, -0.22, 0.88), vec3(0.1, 0.07, 0.08)), 0.06);     // nose tip
  d = smin(d, ell(m - vec3(0.07, -0.25, 0.8), vec3(0.06, 0.045, 0.06)), 0.05);   // nostrils
  d = smin(d, ell(q - vec3(0.0, -0.44, 0.72), vec3(0.16, 0.04, 0.07)), 0.08);   // upper lip
  d = smin(d, ell(q - vec3(0.0, -0.53, 0.7), vec3(0.14, 0.045, 0.07)), 0.08);    // lower lip
  d = smax(d, -max(length(vec2(q.y + 0.485, q.z - 0.79)) - 0.012, abs(q.x) - 0.15), 0.012); // parted lips
  d = smin(d, ell(m - vec3(0.74, 0.0, -0.06), vec3(0.07, 0.2, 0.13)), 0.06);     // ears
  d = smin(d, cap(q, vec3(0.0, -0.5, -0.1), vec3(0.0, -1.45, -0.06), 0.37), 0.25); // neck
  d = smin(d, ell(q - vec3(0.0, -1.75, -0.12), vec3(1.45, 0.45, 0.6)), 0.35);    // shoulders
  return d;
}

mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }

float map(vec3 pw) { return head(rotY(uYaw) * pw); }

vec3 normalAt(vec3 q) {
  vec2 e = vec2(0.0015, 0.0);
  return normalize(vec3(map(q + e.xyy) - map(q - e.xyy), map(q + e.yxy) - map(q - e.yxy), map(q + e.yyx) - map(q - e.yyx)));
}

float softShadow(vec3 ro, vec3 rd) {
  float res = 1.0, t = 0.03;
  for (int i = 0; i < 40; i++) {
    float h = map(ro + rd * t);
    res = min(res, 10.0 * h / t);
    t += clamp(h, 0.02, 0.25);
    if (res < 0.01 || t > 4.0) break;
  }
  return clamp(res, 0.0, 1.0);
}

float ao(vec3 q, vec3 n) {
  float o = 0.0, s = 1.0;
  for (int i = 1; i <= 5; i++) {
    float h = 0.03 * float(i);
    o += (h - map(q + n * h)) * s;
    s *= 0.6;
  }
  return clamp(1.0 - 3.0 * o, 0.0, 1.0);
}

float hash(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec3 q) {
  vec3 i = floor(q), f = fract(q);
  f = f * f * (3.0 - 2.0 * f);
  vec2 o = i.xy + i.z * vec2(37.0, 17.0);
  float a = mix(mix(hash(o), hash(o + vec2(1.0, 0.0)), f.x), mix(hash(o + vec2(0.0, 1.0)), hash(o + vec2(1.0, 1.0)), f.x), f.y);
  o += vec2(37.0, 17.0);
  float b = mix(mix(hash(o), hash(o + vec2(1.0, 0.0)), f.x), mix(hash(o + vec2(0.0, 1.0)), hash(o + vec2(1.0, 1.0)), f.x), f.y);
  return mix(a, b, f.z);
}

// studio surroundings seen in the gold: a big softbox on the left, a warm
// strip light behind on the right, a dark floor
vec3 env(vec3 r) {
  vec3 c = vec3(0.012, 0.009, 0.006);
  c += vec3(1.0, 0.9, 0.75) * 1.3 * smoothstep(0.6, 0.9, dot(r, normalize(vec3(-0.8, 0.45, 0.4))));
  c += vec3(1.0, 0.62, 0.28) * 1.4 * smoothstep(0.75, 0.92, dot(r, normalize(vec3(0.9, 0.2, -0.5))));
  c += vec3(0.25, 0.18, 0.1) * smoothstep(0.0, 0.6, r.y) * 0.12;
  return c;
}

vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 ro = vec3(0.0, -0.3, 6.0);
  vec3 rd = normalize(vec3(uv, -1.76));

  // background: a dark room with a soft glow behind the bust
  vec3 col = vec3(0.01, 0.008, 0.006);
  col += vec3(0.014, 0.009, 0.005) * exp(-pow(length(uv - vec2(0.12, 0.08)), 2.0) * 3.0);

  float t = 4.0;
  bool hit = false;
  for (int i = 0; i < 110; i++) {
    float d = map(ro + rd * t);
    if (d < 0.0012) { hit = true; break; }
    t += d;
    if (t > 8.5) break;
  }

  if (hit) {
    vec3 pw = ro + rd * t;
    vec3 n = normalAt(pw);
    vec3 q = rotY(uYaw) * pw;              // object space, for surface detail
    vec3 v = -rd;
    vec3 L = normalize(vec3(-0.75, 0.55, 0.45));
    float occ = ao(pw, n);
    float sh = softShadow(pw + n * 0.004, L);

    // gold with a little patina gathering in the hollows
    float pat = noise(q * 9.0) * 0.6 + noise(q * 23.0) * 0.4;
    vec3 gold = vec3(1.0, 0.71, 0.33);
    vec3 albedo = mix(gold, vec3(0.42, 0.3, 0.16), (1.0 - occ) * 0.6 + pat * 0.18);
    // the eyes are darker, older metal, so the rose in each iris reads

    // contour lines cut into the surface, every few millimetres of height
    float layer = abs(fract(q.y * 26.0) - 0.5);
    float groove = smoothstep(0.05, 0.0, layer) * smoothstep(0.85, 0.2, abs(n.y));

    // the eyes: a five-petal rose glowing in each iris
    vec3 m = vec3(abs(q.x), q.yz);
    vec3 e = m - EYE;
    float onEye = step(length(e), 0.135) * step(0.0, e.z);
    float er = length(e.xy), ea = atan(e.y, e.x) + uTime * 0.4;
    float rose = smoothstep(0.007, 0.0, abs(er - 0.062 * abs(cos(2.5 * ea)))) * step(er, 0.066);
    float pupil = smoothstep(0.022, 0.016, er);

    float NdV = max(dot(n, v), 0.0);
    vec3 F = albedo + (1.0 - albedo) * pow(1.0 - NdV, 5.0);
    vec3 R = reflect(rd, n);
    vec3 H = normalize(L + v);
    float spec = pow(max(dot(n, H), 0.0), 60.0) * sh;
    float diff = max(dot(n, L), 0.0) * sh;

    vec3 c = F * env(R) * mix(0.2, 1.0, occ) * mix(0.55, 1.0, sh);
    c += albedo * diff * 0.12 * vec3(1.0, 0.92, 0.8);
    c += F * spec * 2.0;
    c *= 1.0 - groove * 0.3;
    c *= mix(1.0, 0.4, onEye);
    c = mix(c, c * 0.2, onEye * smoothstep(0.08, 0.06, er));
    c = mix(c, vec3(0.0), onEye * pupil);
    c += onEye * rose * vec3(1.0, 0.82, 0.5) * 2.0;

    // fade the base of the bust into the dark
    c *= smoothstep(-1.95, -1.3, pw.y) * mix(0.5, 1.0, smoothstep(-1.55, -1.05, pw.y));
    col = c;
  }

  col = aces(col * 1.05);
  gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), 1.0);
}`;

  let sh;

  p.setup = function() {
    p.pixelDensity(1);
    p.createCanvas(800, 600, p.WEBGL);
    p.setAttributes({ antialias: false, alpha: false });
    sh = p.createShader(VERT, FRAG);
    p.noStroke();
  };

  p.draw = function() {
    const time = p.frameCount / 60;
    p.shader(sh);
    sh.setUniform('uRes', [p.width * p.pixelDensity(), p.height * p.pixelDensity()]);
    sh.setUniform('uTime', time);
    // three-quarter view, turning slowly one way then the other
    sh.setUniform('uYaw', 0.45 + 0.55 * Math.sin(time * 0.25));
    p.rect(0, 0, p.width, p.height);
  };
};
