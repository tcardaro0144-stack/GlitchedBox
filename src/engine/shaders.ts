export const VERTEX_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const FRAGMENT_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uCrtWarp;
uniform float uBitCrush;
uniform float uNeonBleed;
uniform float uScanlineVomit;
uniform float uChaos;
uniform float uBass;
uniform float uMid;
uniform float uHigh;
uniform float uEnergy;
uniform vec2 uPointer;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec2 barrel(vec2 uv, float amount) {
  vec2 dc = uv - 0.5;
  float r2 = dot(dc, dc);
  dc *= 1.0 + r2 * (amount * 2.4 + uBass * 0.35);
  return dc + 0.5;
}

vec3 sampleSrc(vec2 uv) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return vec3(0.01, 0.012, 0.03);
  }
  return texture(uTexture, uv).rgb;
}

void main() {
  vec2 uv = vUv;
  float t = uTime;

  uv = barrel(uv, uCrtWarp);

  float sliceN = mix(6.0, 48.0, uChaos);
  float slice = floor(uv.y * sliceN + t * (4.0 + uEnergy * 8.0));
  float g = hash(vec2(slice, floor(t * 6.0)));
  if (g > 1.0 - uChaos * 0.28 - uEnergy * 0.12) {
    uv.x += (g - 0.85) * (0.08 + uChaos * 0.22);
  }

  float tear = step(0.985 - uChaos * 0.08, hash(vec2(floor(t * 3.0), 9.0)));
  uv.y = mix(uv.y, fract(uv.y + uMid * 0.08), tear * uChaos);

  float pixel = mix(1.0, 90.0, uBitCrush * uBitCrush);
  vec2 grid = max(uResolution / pixel, vec2(1.0));
  vec2 crushedUv = floor(uv * grid) / grid;
  uv = mix(uv, crushedUv, smoothstep(0.05, 0.55, uBitCrush));

  float aberr = (0.004 + uNeonBleed * 0.012 + uHigh * 0.008) * (0.6 + uCrtWarp);
  vec2 dir = normalize(uv - 0.5 + 1e-5);
  float r = sampleSrc(uv + dir * aberr).r;
  float gch = sampleSrc(uv).g;
  float b = sampleSrc(uv - dir * aberr).b;
  vec3 col = vec3(r, gch, b);

  float levels = mix(256.0, 5.0, uBitCrush);
  col = floor(col * levels + 0.5) / levels;

  vec3 bloom = vec3(0.0);
  vec2 px = 1.0 / uResolution;
  bloom += sampleSrc(uv + vec2(px.x * 3.0, 0.0));
  bloom += sampleSrc(uv - vec2(px.x * 3.0, 0.0));
  bloom += sampleSrc(uv + vec2(0.0, px.y * 3.0));
  bloom += sampleSrc(uv - vec2(0.0, px.y * 3.0));
  bloom *= 0.25;
  vec3 neon = vec3(bloom.r * 0.35, bloom.g * 1.15, bloom.b * 1.4);
  neon += vec3(col.r * 0.2, col.g * 0.05, col.b * 0.35);
  col = mix(col, col + neon * 0.85, uNeonBleed);

  float scan = sin((vUv.y + t * 0.03) * uResolution.y * 3.14159);
  col *= mix(1.0, 0.42 + 0.58 * (0.5 + 0.5 * scan), uScanlineVomit);

  float roll = fract(vUv.y * 1.4 - t * (0.12 + uBass * 0.2));
  float bar = smoothstep(0.04, 0.0, abs(roll - 0.62));
  col += vec3(0.05, 0.9, 0.25) * bar * uScanlineVomit * 0.45;

  float snow = hash(vUv * uResolution * 0.35 + t * 12.0);
  col += (snow - 0.5) * uScanlineVomit * 0.12;

  float mask = 0.78 + 0.22 * sin(vUv.x * uResolution.x * 3.14159);
  col *= mix(1.0, mask, uCrtWarp * 0.55);

  float vig = 1.0 - dot(vUv - 0.5, vUv - 0.5) * (0.85 + uCrtWarp);
  col *= vig;

  vec2 p = uPointer;
  float mag = 0.004 * distance(vUv, p) + 0.002;
  col.r += mag * uNeonBleed * 0.4;

  col.r = mix(col.r, col.r * 1.08, 0.25);
  col.b = mix(col.b, col.b * 1.12, 0.35);
  col += vec3(0.01, 0.02, 0.05) * uEnergy;

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;
