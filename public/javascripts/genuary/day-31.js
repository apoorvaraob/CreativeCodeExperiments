// Genuary Day 31: "GLSL day (shaders)"
// Everything here is computed per pixel on the GPU by a fragment shader:
// layered fractal noise is warped through itself (domain warping), mapped to
// the series palette, and crossed by a five-petal rose that the noise bends.

let genuary_day31 = function(p) {
  const VERT = `
attribute vec3 aPosition;
void main() {
  vec4 pos = vec4(aPosition, 1.0);
  pos.xy = pos.xy * 2.0 - 1.0;
  gl_Position = pos;
}`;

  const FRAG = `
precision mediump float;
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
  for (int i = 0; i < 5; i++) { v += a * noise(q); q = q * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime * 0.15;
  vec2 q = vec2(fbm(uv * 3.0 + t), fbm(uv * 3.0 - t + 5.2));
  vec2 w = vec2(fbm(uv * 3.0 + 4.0 * q + vec2(1.7, 9.2) + 1.3 * t),
                fbm(uv * 3.0 + 4.0 * q + vec2(8.3, 2.8) - t));
  float f = fbm(uv * 3.0 + 4.0 * w);

  float r = length(uv);
  float a = atan(uv.y, uv.x) + 0.2 * uTime * 0.15;
  float petals = abs(cos(2.5 * (a + 0.5 * f)));
  float d = abs(r - 0.36 * petals - 0.08 * f);
  float rose = smoothstep(0.012, 0.0, d);
  float glow = exp(-d * 28.0);

  vec3 c0 = vec3(0.090, 0.059, 0.094);
  vec3 c1 = vec3(0.420, 0.063, 0.188);
  vec3 c2 = vec3(0.886, 0.271, 0.482);
  vec3 c3 = vec3(1.000, 0.702, 0.831);
  vec3 col = mix(c0, c1, smoothstep(0.25, 0.65, f));
  col = mix(col, c2, smoothstep(0.55, 0.9, f * f * 1.5 + 0.35 * length(q)));
  col = mix(col, c3, smoothstep(0.7, 1.0, w.x * f * 1.9));
  col += c3 * (0.8 * rose + 0.25 * glow);
  col *= 1.0 - 0.6 * r * r;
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
