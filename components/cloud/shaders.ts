// GLSL for the point cloud. Everything is computed on the GPU from a handful of
// uniforms, so 10k particles cost almost nothing on the CPU.
//
// Layers, in order:
//   1. base position: brain -> graph morph (scroll), then diagram target (open system)
//   2. intro: particles spiral in from far away and assemble
//   3. sway + scatter ("noise") + cursor repulsion
//   4. pulses: expanding shells of light travelling through the shape
//   5. size and brightness from depth: depth of field, fog, per-particle variation

export const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uNoise;
  uniform float uShape;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uDiagram;
  uniform float uFlowAmount;
  uniform float uIntro;
  uniform float uPulse;
  uniform float uFocus;
  uniform float uDof;
  uniform vec3 uPointer;
  uniform float uPointerForce;
  uniform float uRegion;
  uniform float uSafe;
  uniform float uFocusAmt;
  uniform float uArrive;      // 1 at the moment a section is reached, easing to 0
  uniform vec3 uArriveCenter; // middle of the section's patch
  uniform vec3 uRegionColor[5];
  uniform float uTrace;       // 0..1: the beam sweeping across the screen, drawing the signal
  uniform float uVisW;        // visible world width at z = 0
  uniform float uTraceY;      // world height of the trace (the brain's centre)
  uniform vec2 uFireA;        // signal between sections: from this patch centre (z, y)...
  uniform vec2 uFireB;        // ...to this one
  uniform float uFireT;       // how far the spark has travelled, 0..1
  uniform float uFireOn;
  uniform float uClick;       // 1 at a click, easing to 0
  uniform vec3 uClickCenter;
  attribute float aRegion;
  attribute vec3 aDiagA;
  attribute vec3 aDiagB;
  attribute vec4 aDiagParam;
  attribute vec3 aGraph;
  attribute vec3 aScatter;
  attribute float aSeed;
  attribute float aTone;
  varying float vTone;
  varying float vAmbient;
  varying float vPulse;
  varying float vDepthAlpha;
  varying vec3 vRegionColor;
  varying float vActive;
  varying float vNode;

  void main() {
    float shape = smoothstep(0.0, 1.0, uShape);
    vec3 base = mix(position, aGraph, shape);

    // Diagram target. Each particle starts a little after the previous ones
    // (staggered by its seed), so the shape flows into place instead of snapping.
    // Region emphasis: 1 for particles in the region the scroll is on, fading to 0 one region away.
    float inRegion = (1.0 - clamp(abs(aRegion - uRegion), 0.0, 1.0)) * uFocusAmt;
    // Particles of the active region start forming the diagram first.
    float dm = smoothstep(0.0, 1.0, clamp(uDiagram * 1.9 - aSeed * 0.9 + inRegion * 0.3 * uDiagram, 0.0, 1.0));
    float along = aDiagParam.y > 0.5 ? fract(aDiagParam.x + uTime * aDiagParam.w * 70.0) : aDiagParam.x;
    base = mix(base, mix(aDiagA, aDiagB, along), dm);
    // On the way, particles swell outward and then settle, so the brain pours into the graph.
    base += aScatter * 0.9 * sin(dm * 3.14159);

    // Intro: every dot starts on one live signal trace across the screen, like an oscilloscope.
    // A beam draws the trace from left to right; then the trace lifts off, centre first, and pours into the brain.
    float lx = fract(aSeed * 7.31 + 0.13) - 0.5;            // where along the trace this dot sits, -0.5..0.5
    float tx = lx * uVisW * 0.88;
    float head = -0.5 + uTrace * 1.08;                      // beam position along the trace
    float drawn = smoothstep(head, head - 0.04, lx);        // 1 once the beam has passed this dot
    // The signal: a slow wave, faster ripples, and a sharp spike that travels along it.
    float tt = uTime;
    float wave = 0.05 * sin(tx * 2.2 + tt * 1.6) + 0.028 * sin(tx * 6.3 - tt * 2.9) + 0.012 * sin(tx * 17.0 + tt * 5.0);
    float sp = (fract(tt * 0.16) - 0.5) * uVisW * 1.3;
    float dsp = tx - sp;
    wave += 0.34 * exp(-dsp * dsp * 260.0) - 0.12 * exp(-(dsp + 0.07) * (dsp + 0.07) * 500.0) - 0.1 * exp(-(dsp - 0.07) * (dsp - 0.07) * 500.0);
    float headX = head * uVisW * 0.88;
    vec3 traceP = vec3(mix(headX, tx, drawn), uTraceY + wave * drawn + aScatter.y * 0.008, aScatter.z * 0.05);
    // Lift-off order: centre of the trace first, then outward, with a little randomness.
    float order = abs(lx) * 1.3 + aSeed * 0.45;
    float it = clamp(uIntro * 2.2 - order, 0.0, 1.0);
    float ie = it * it * (3.0 - 2.0 * it);

    vec3 wobble = vec3(
      sin(uTime * 1.3 + aSeed * 40.0),
      sin(uTime * 1.7 + aSeed * 77.0),
      sin(uTime * 1.1 + aSeed * 53.0)
    );
    vec3 p = base + aScatter * uNoise * (1.0 - dm) + wobble * (0.006 + 0.05 * uNoise) * (1.0 - 0.6 * dm);

    // Cursor: particles are pushed away from the pointer and ease back as it leaves.
    vec3 away = p - uPointer;
    float dist = length(away);
    p += normalize(away + vec3(0.0001)) * uPointerForce * exp(-dist * dist * 14.0) * (1.0 - dm);

    // Pulses: two shells of light expanding from fixed points.
    float t1 = mod(uTime * 0.5, 3.4);
    float t2 = mod(uTime * 0.5 + 1.7, 3.4);
    float r1 = (distance(base, vec3(0.2, 0.25, 0.35)) - t1 * 0.8) * 7.0;
    float w1 = exp(-r1 * r1) * (1.0 - t1 / 3.4);
    float r2 = (distance(base, vec3(-0.3, -0.1, -0.4)) - t2 * 0.8) * 7.0;
    float w2 = exp(-r2 * r2) * (1.0 - t2 / 3.4);
    // Arrival ripple: a ring of light spreading across the patch of the section just reached.
    float ringR = (distance(base, uArriveCenter) - (1.0 - uArrive) * 1.5) * 7.0;
    float ripple = exp(-ringR * ringR) * uArrive * inRegion;
    vPulse = clamp(w1 + w2 + ripple * 1.4, 0.0, 1.0) * uPulse * (1.0 - dm) * ie;

    // Signal between sections: a bright head with a short tail, running through the brain (side view: z, y).
    vec2 q = base.zy;
    vec2 ab = uFireB - uFireA;
    float tp = clamp(dot(q - uFireA, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
    vec2 hd = q - (uFireA + ab * uFireT);
    float fHead = exp(-dot(hd, hd) * 45.0);
    vec2 tl = q - (uFireA + ab * tp);
    float fTrail = exp(-dot(tl, tl) * 140.0) * smoothstep(uFireT - 0.5, uFireT, tp) * step(tp, uFireT) * 0.8;
    float fire = (fHead + fTrail) * uFireOn * (1.0 - dm) * ie;
    // Click: a shell of light that pushes the dots outward as it passes.
    float cr = (distance(base, uClickCenter) - (1.0 - uClick) * 2.4) * 6.0;
    float shock = exp(-cr * cr) * uClick;
    p += normalize(base - uClickCenter + vec3(0.0001)) * shock * 0.07 * (1.0 - dm);
    vPulse = clamp(vPulse + (fire + shock * 1.3) * uPulse * (1.0 - dm) * ie, 0.0, 1.0);

    vec4 mvBrain = modelViewMatrix * vec4(p, 1.0);
    vec4 mvTrace = viewMatrix * vec4(traceP, 1.0);
    vec4 mv = mix(mvTrace, mvBrain, ie);
    // On the way up, dots arc away from the camera a little, so the brain feels like it inflates.
    mv.z -= sin(ie * 3.14159) * 0.35 * (0.5 + aSeed);
    mv.y += sin(ie * 3.14159) * 0.12 * aScatter.y;
    float depth = max(-mv.z, 0.05);
    float dof = abs(depth - uFocus);

    // Per-particle size variation, bigger when out of focus, brighter in a pulse.
    float variance = 0.55 + 1.1 * fract(aSeed * 91.7);
    float size = uSize * uPixelRatio * variance * (1.0 + dof * uDof) / depth;
    size *= 1.0 + vPulse * 0.8 + inRegion * 0.6;
    float isNode = aDiagParam.w < -0.5 ? 1.0 : 0.0;
    vNode = isNode * dm;
    size *= 1.0 - 0.38 * dm + 0.3 * vNode;
    // Trace dots are small and crisp; the dots still waiting at the beam's head stack into one bright spot that blinks.
    float blink = 0.5 + 0.5 * sin(uTime * 4.0);
    size *= mix(mix(0.22 + 0.25 * blink, 0.62, drawn), 1.0, ie);
    // Hard cap: huge sprites stack additively and wash the whole screen to white.
    size *= 1.0 + fire * 0.9;
    gl_PointSize = clamp(size, 1.5, 26.0 * uPixelRatio);
    gl_Position = projectionMatrix * mv;

    float fog = exp(-max(depth - uFocus, 0.0) * 0.35);
    // Inactive regions recede while a region is in focus.
    float recede = mix(1.0, mix(0.4, 1.7, inRegion), uFocusAmt);
    // The spark between sections shines through the dimmed regions, and its dots swell as it passes.
    recede = max(recede, 1.0 + fire * 1.6);
    // Particles close to the camera fade out instead of filling the screen.
    float nearFade = smoothstep(0.9, 2.6, depth);
    vDepthAlpha = min(fog / (1.0 + dof * dof * uDof * 2.0) * recede, 1.4) * nearFade;
    vDepthAlpha *= mix(mix(0.004 * (0.4 + 0.6 * blink), 0.9, drawn), 1.0, ie);
    int ri = int(clamp(aRegion + 0.5, 0.0, 4.0));
    vRegionColor = uRegionColor[ri];
    vActive = inRegion * (1.0 - dm);
    // Text-safe zone: while reading a section, particles dim over the left text column.
    float ndcX = gl_Position.x / gl_Position.w;
    vDepthAlpha *= mix(1.0, 0.12 + 0.88 * smoothstep(-0.02, 0.32, ndcX), uSafe * (1.0 - dm));
    vTone = mix(aTone * uFlowAmount, aDiagParam.y, dm);
    vAmbient = aDiagParam.z * dm;
  }
`

export const fragmentShader = /* glsl */ `
  uniform vec3 uCore;
  uniform vec3 uAccent;
  uniform vec3 uHot;
  uniform float uAlpha;
  varying float vTone;
  varying float vAmbient;
  varying float vPulse;
  varying float vDepthAlpha;
  varying vec3 vRegionColor;
  varying float vActive;
  varying float vNode;
  uniform vec3 uDiagramTint;
  uniform float uDiagramMix;

  void main() {
    // Soft round sprite with a hot center. Additive blending makes overlaps glow.
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float soft = pow(1.0 - d, 1.6);
    float core = smoothstep(0.35, 0.0, d);

    vec3 color = mix(uCore, uAccent, vTone);
    color = mix(color, vRegionColor, vActive * 0.9);
    color = mix(color, uDiagramTint, uDiagramMix * vTone * 0.75);
    color = mix(color, uHot, vPulse * 0.85);
    color += core * (0.2 + 0.25 * vNode);

    float alpha = 0.62 * vDepthAlpha * soft * (1.0 + vPulse * 1.6) * uAlpha * mix(1.0, 0.3, vAmbient) * (1.0 + 0.55 * vNode);
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`

// Full-screen backdrop: deep ink with a soft colored light behind the region in focus.
// It is the light the brain gives off, so it follows the region the page is on.
export const backdropVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

export const backdropFragment = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uGlow;
  uniform vec3 uAccent;
  uniform vec2 uGlowPos;
  uniform float uGlowAmt;
  uniform float uAspect;
  uniform float uTime;
  uniform float uGrid;   // oscilloscope graticule, shown only while the signal is on screen
  uniform vec2 uRes;     // canvas size in device pixels
  varying vec2 vUv;

  void main() {
    vec2 a = vec2(uAspect, 1.0);
    vec2 d1 = (vUv - uGlowPos) * a;
    float g1 = exp(-dot(d1, d1) * 3.4);
    // A second, fixed cool light low on the left keeps the dark side from going flat.
    vec2 d2 = (vUv - vec2(0.05 + 0.03 * sin(uTime * 0.15), 0.0)) * a;
    float g2 = exp(-dot(d2, d2) * 1.6);
    vec3 col = uBase + uGlow * g1 * uGlowAmt + uAccent * g2 * 0.07;
    // Graticule: a hairline every 1/10 of the height, with small ticks on the centre lines.
    vec2 px = vUv * uRes;
    float cell = uRes.y / 10.0;
    vec2 m = abs(mod(px - uRes * 0.5 + cell * 0.5, cell) - cell * 0.5);
    float line = 1.0 - smoothstep(0.0, 1.2, min(m.x, m.y));
    vec2 c = abs(px - uRes * 0.5);
    vec2 tm = abs(mod(px - uRes * 0.5 + cell * 0.1, cell * 0.2) - cell * 0.1);
    float ticks = (1.0 - smoothstep(0.0, 1.2, tm.x)) * step(c.y, cell * 0.06) + (1.0 - smoothstep(0.0, 1.2, tm.y)) * step(c.x, cell * 0.06);
    float vign = 1.0 - smoothstep(0.25, 0.75, length((vUv - 0.5) * a) / uAspect * 1.2);
    col += uAccent * (line * 0.05 + ticks * 0.07) * uGrid * vign;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

// Drifting dust: slow particles that flow past at different speeds, so the scene
// reads as deep space that moves with the scroll.
export const dustVertex = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPixelRatio;
  attribute vec3 aSeed3;
  varying float vA;
  void main() {
    vec3 p = position;
    float depth = 0.25 + aSeed3.z;                 // 0.25..1.25 : nearer dust moves more
    p.x += sin(uTime * 0.2 * depth + aSeed3.x * 40.0) * 0.25;
    p.y = mod(p.y + uTime * 0.05 * depth - uScroll * 0.9 * depth + 4.5, 9.0) - 4.5;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float dist = max(-mv.z, 0.5);
    gl_PointSize = clamp((2.0 + aSeed3.y * 5.0) * depth * uPixelRatio * 6.0 / dist, 1.0, 14.0 * uPixelRatio);
    gl_Position = projectionMatrix * mv;
    float edge = smoothstep(4.5, 3.2, abs(p.y));
    vA = (0.18 + 0.32 * aSeed3.y) * edge * smoothstep(0.8, 2.0, dist);
  }
`

export const dustFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    gl_FragColor = vec4(uColor, vA * pow(1.0 - d, 1.5));
    #include <colorspace_fragment>
  }
`

// Light streaks: thin bright lines that cross the scene diagonally, faster when you scroll.
export const streakVertex = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  attribute vec4 aStreak;  // x: lane offset, y: speed, z: length, w: tail position 0..1
  varying float vA;
  void main() {
    float travel = fract(aStreak.x * 7.3 + uTime * 0.035 * aStreak.y + uScroll * 0.18 * aStreak.y);
    vec3 dir = normalize(vec3(1.0, -0.42, 0.0));
    vec3 lane = vec3(-dir.y, dir.x, 0.0) * ((aStreak.x - 0.5) * 11.0);
    vec3 p = lane + dir * ((travel - 0.5) * 16.0 - aStreak.w * aStreak.z);
    p.z = -1.2 - aStreak.y * 1.6;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    float fade = smoothstep(0.0, 0.12, travel) * smoothstep(1.0, 0.88, travel);
    vA = (1.0 - aStreak.w) * fade * 0.5;
  }
`

export const streakFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vA;
  void main() {
    gl_FragColor = vec4(uColor, vA);
    #include <colorspace_fragment>
  }
`

// Scribe: dots that leave a region of the brain and fly to a piece of text, drawing its letters before the
// real text fades in. Positions are in world space: start on the brain, end on the glyphs.
export const scribeVertex = /* glsl */ `
  uniform float uT;          // seconds since launch
  uniform float uFade;       // 0..1 once the real text takes over
  uniform vec3 uOffset;      // how far the text has moved since it was measured
  uniform float uPixelRatio;
  uniform float uDur;
  attribute vec3 aStart;
  attribute vec3 aEnd;
  attribute vec3 aCtrl;
  attribute vec3 aRnd;       // x: delay (s), y: size 0..1 (negative = unused), z: phase
  varying float vA;
  varying float vHeat;
  void main() {
    float t = clamp((uT - aRnd.x) / uDur, 0.0, 1.0);
    float e = t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
    vec3 end = aEnd + uOffset;
    vec3 ctrl = aCtrl + uOffset * e;
    vec3 p = mix(mix(aStart, ctrl, e), mix(ctrl, end, e), e);
    // Settled dots shimmer a little until the text takes over.
    p.xy += vec2(sin(uT * 3.0 + aRnd.z * 30.0), cos(uT * 2.6 + aRnd.z * 40.0)) * 0.0025 * step(1.0, t);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float travel = sin(t * 3.14159);
    gl_PointSize = (2.0 + 2.2 * aRnd.y + travel * 3.0) * uPixelRatio;
    vA = step(0.0, aRnd.y) * smoothstep(0.0, 0.08, t) * (1.0 - uFade) * (0.75 + 0.5 * travel);
    vHeat = 1.0 - t;
  }
`

export const scribeFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uWhite;
  varying float vA;
  varying float vHeat;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    // Colored while flying (the region's accent), white once it lands on the letter.
    vec3 col = mix(uWhite, uColor, clamp(vHeat * 1.6, 0.0, 1.0));
    gl_FragColor = vec4(col, vA * pow(1.0 - d, 1.2));
    #include <colorspace_fragment>
  }
`
