// Genuary Day 12: "Boxes only"
// Every form is a box. A 13 x 13 grid of glossy ochre boxes, with a few in
// black knit, rises and settles under a drifting noise field and a ripple.
// A custom shader lights them like studio product shots: a soft overhead
// softbox reflected in the gloss, a sharp specular highlight, a rim of
// Fresnel light, contact shadow at each base, and haze with distance.

let genuary_day12 = function(p) {
  const N = 13;
  const CELL = 38;
  const SIZE = 32;

  const VERT = `
precision highp float;
attribute vec3 aPosition;
attribute vec3 aNormal;
uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;
uniform mat3 uNormalMatrix;
varying vec3 vN;
varying vec3 vP;
varying vec3 vLocal;
varying vec3 vObjN;
void main() {
  vec4 mv = uModelViewMatrix * vec4(aPosition, 1.0);
  vP = mv.xyz;
  vN = normalize(uNormalMatrix * aNormal);
  vLocal = aPosition;
  vObjN = aNormal;
  gl_Position = uProjectionMatrix * mv;
}`;

  const FRAG = `
precision highp float;
varying vec3 vN;
varying vec3 vP;
varying vec3 vLocal;
varying vec3 vObjN;
uniform vec3 uColor;     // linear albedo
uniform float uKnit;     // 1 for the black knit boxes
uniform float uHeight;   // box height in px, for the knit scale
uniform vec3 uFog;       // linear fog colour

vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(-vP);
  vec3 L = normalize(vec3(-0.35, -0.85, 0.45));   // key light, above and left (view space, y down)
  vec3 L2 = normalize(vec3(0.8, -0.2, 0.3));      // warm fill from the right
  vec3 albedo = uColor;
  float rough = 0.0;

  if (uKnit > 0.5) {
    // knit texture: pick the face's two axes and weave a fine bump pattern
    vec3 an = abs(vObjN);
    vec2 uv = an.x > 0.5 ? vLocal.zy : an.y > 0.5 ? vLocal.xz : vLocal.xy;
    uv *= vec2(12.0, 12.0 * (an.y > 0.5 ? 1.0 : uHeight / 32.0));
    float w = sin(uv.x * 6.2831 + sin(uv.y * 3.1415) * 1.5) * sin(uv.y * 6.2831);
    albedo *= 0.35 + 0.9 * smoothstep(-0.6, 0.9, w);
    rough = 1.0;
  }

  float diff = max(dot(N, L), 0.0) * 0.75 + 0.04;
  float fill = max(dot(N, L2), 0.0) * 0.25;
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), mix(120.0, 6.0, rough)) * mix(1.2, 0.05, rough);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);

  // reflection of a long rectangular softbox hung above the scene: trace the
  // reflected ray to its plane, so the highlight slides across each face
  vec3 R = reflect(-V, N);
  float softbox = 0.0;
  if (R.y < -0.05) {
    float tHit = (-1100.0 - vP.y) / R.y;
    vec3 hp = vP + R * tHit;
    softbox = smoothstep(260.0, 120.0, abs(hp.x + 120.0)) * smoothstep(900.0, 500.0, abs(hp.z + 3300.0));
  }
  // horizon glow for faces that reflect the warm studio sweep
  float sweep = smoothstep(0.3, -0.2, R.y) * (1.0 - softbox);
  vec3 env = vec3(1.0, 0.9, 0.72) * softbox * 1.1 + vec3(0.55, 0.36, 0.14) * sweep * 0.5;

  // thin bevel highlight along every edge, measured in pixels
  vec3 an = abs(vObjN);
  vec2 fuv = an.x > 0.5 ? vLocal.zy : an.y > 0.5 ? vLocal.xz : vLocal.xy;
  vec2 fsz = an.y > 0.5 ? vec2(32.0) : vec2(32.0, uHeight);
  vec2 ed = (0.5 - abs(fuv)) * fsz;
  float bevel = 1.0 - smoothstep(0.4, 1.6, min(ed.x, ed.y));

  // contact shadow toward the base of each box (local y = +0.5 is the bottom)
  float ao = mix(1.0, 0.45, smoothstep(-0.1, 0.5, vLocal.y));

  vec3 col = albedo * (0.06 + diff + fill * vec3(1.0, 0.85, 0.6)) * ao;
  col += spec * vec3(1.0, 0.94, 0.82);
  col += env * mix(0.18 + 0.7 * fres, 0.03, rough) * ao;
  col += vec3(1.0, 0.9, 0.7) * bevel * mix(0.35, 0.08, rough) * (0.4 + diff);

  float fog = smoothstep(3050.0, 3750.0, -vP.z) * mix(0.55, 0.15, uKnit);
  col = mix(col, uFog, fog);
  col = aces(col * 1.15);
  gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), 1.0);
}`;

  const BG_VERT = `
attribute vec3 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition.xy;
  gl_Position = vec4(aPosition.xy * 2.0 - 1.0, 0.9999, 1.0);
}`;

  const BG_FRAG = `
precision highp float;
varying vec2 vUv;
void main() {
  // warm studio sweep: honey at the top, dark umber at the floor, soft hotspot
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  float d = distance(uv, vec2(0.38, 0.2));
  vec3 top = vec3(0.86, 0.62, 0.30);
  vec3 low = vec3(0.20, 0.12, 0.05);
  vec3 col = mix(top, low, smoothstep(0.0, 1.0, uv.y));
  col += vec3(0.25, 0.18, 0.08) * exp(-d * d * 6.0);
  gl_FragColor = vec4(col, 1.0);
}`;

  let boxShader, bgShader;
  const lin = c => c.map(v => Math.pow(v / 255, 2.2));
  const OCHRE = lin([178, 112, 34]);
  const HONEY = lin([222, 160, 70]);
  const BLACK = lin([38, 36, 38]);
  const knit = new Set();

  p.setup = function() {
    p.createCanvas(800, 600, p.WEBGL);
    p.setAttributes({ antialias: true, alpha: false });
    boxShader = p.createShader(VERT, FRAG);
    bgShader = p.createShader(BG_VERT, BG_FRAG);
    p.noStroke();
    while (knit.size < 4) knit.add(Math.floor(p.random(N * N)));
  };

  p.draw = function() {
    p.background(30, 20, 10);
    const t = p.frameCount * 0.012;

    p.shader(bgShader);
    p.rect(0, 0, p.width, p.height);

    // A very narrow field of view from far away reads as axonometric, and keeps
    // depth testing well behaved (ortho() in p5 1.1.9 does not).
    p.perspective(0.18, p.width / p.height, 500, 8000);
    p.camera(0, 0, 300 / Math.tan(0.09), 0, 0, 0, 0, 1, 0);
    p.shader(boxShader);
    boxShader.setUniform('uFog', lin([150, 100, 50]));

    p.translate(0, 40, 0);
    p.rotateX(-0.6);
    p.rotateY(p.QUARTER_PI + t * 0.15);

    const off = ((N - 1) * CELL) / 2;
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const x = i * CELL - off;
        const z = j * CELL - off;
        const d = Math.hypot(x, z);
        const n = p.noise(i * 0.18, j * 0.18, t * 0.6);
        const ripple = 0.5 + 0.5 * Math.sin(d * 0.035 - t * 2.4);
        const k = 0.55 * n + 0.45 * ripple;
        const h = 14 + 200 * k;
        const isKnit = knit.has(i * N + j);
        const c = isKnit ? BLACK : OCHRE.map((v, q) => v + (HONEY[q] - v) * k);
        boxShader.setUniform('uColor', c);
        boxShader.setUniform('uKnit', isKnit ? 1 : 0);
        boxShader.setUniform('uHeight', h);
        p.push();
        p.translate(x, -h / 2, z);
        p.box(SIZE, h, SIZE);
        p.pop();
      }
    }
  };
};
