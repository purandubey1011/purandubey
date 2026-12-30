// 3D world: a night train on a low bridge over still water, below the Satpura hills.
// Everything here is drawn in code. Units are roughly metres; the train points towards +x.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const GAP = 13.4;                      // distance between coach centres
const FONT = 'Anek, "Arial Narrow", Arial, sans-serif';
const C = (h) => new THREE.Color(h);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

// ---------- canvas textures ----------
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const type = (g, px, w = 800, s = 'condensed') => { g.font = `${w} ${px}px ${FONT}`; if ('fontStretch' in g) g.fontStretch = s; };
function fit(g, text, px, max, s) { do { type(g, px, 800, s); px -= 2; } while (g.measureText(text).width > max && px > 10); }

// One side of a coach: colour map and light map share the same layout
const SIDE = [1792, 560];
function coachSide(light) {
  return canvasTex(...SIDE, (g, w, h) => {
    const k = w / 12.6;
    if (light) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }
    else {
      const b = g.createLinearGradient(0, 0, 0, h); b.addColorStop(0, '#7c2a22'); b.addColorStop(.5, '#6d211b'); b.addColorStop(1, '#4b1512');
      g.fillStyle = b; g.fillRect(0, 0, w, h);
      g.fillStyle = '#e6d3a6'; g.fillRect(0, h * .125, w, 7); g.fillRect(0, h * .935, w, 12);
      g.fillStyle = 'rgba(0,0,0,.16)'; for (let x = 0; x < w; x += k * 1.05) g.fillRect(x, h * .14, 3, h * .8);
      g.fillStyle = 'rgba(255,220,190,.10)'; for (let x = 4; x < w; x += k * 1.05) g.fillRect(x, h * .14, 2, h * .8);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(20,8,4,${Math.random() * .16})`; g.fillRect(Math.random() * w, h * (.55 + Math.random() * .45), 1 + Math.random() * 2, 6 + Math.random() * 40); }
    }
    const win = (x, y, ww, hh, seed) => {
      if (light) {
        const l = g.createLinearGradient(0, y, 0, y + hh); l.addColorStop(0, '#ffd58c'); l.addColorStop(1, '#e58f3d'); g.fillStyle = l; g.fillRect(x, y, ww, hh);
        if (seed % 3 !== 1) { g.fillStyle = 'rgba(40,14,4,.88)'; const cx = x + ww * (.32 + .1 * (seed % 4)); g.beginPath(); g.arc(cx, y + hh * .56, hh * .12, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx, y + hh * 1.02, hh * .26, hh * .34, 0, 0, 7); g.fill(); }
        g.fillStyle = 'rgba(0,0,0,.82)'; for (let i = 1; i < 6; i++) g.fillRect(x, y + hh * i / 6, ww, 4);
      } else {
        g.fillStyle = '#d9c596'; g.fillRect(x - 9, y - 9, ww + 18, hh + 18); g.fillStyle = '#2a120c'; g.fillRect(x, y, ww, hh);
      }
    };
    const y = h * .27, hh = h * .3;
    [[.15, 0], [11.4, 1]].forEach(([x], i) => {                     // doors
      if (!light) { g.fillStyle = '#54181a'; g.fillRect(x * k, h * .17, 1.05 * k, h * .77); g.strokeStyle = '#d9c596'; g.lineWidth = 4; g.strokeRect(x * k, h * .17, 1.05 * k, h * .77); g.fillStyle = '#d9c596'; g.fillRect((x + (i ? .12 : .86)) * k, h * .5, 8, h * .16); }
      win((x + .28) * k, y, .5 * k, hh * .9, 1);
    });
    win(1.5 * k, y, 1.15 * k, hh, 2); win(9.95 * k, y, 1.15 * k, hh, 3);
  });
}
function boardTex(rows, w = 1024, h = 420) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = '#f6c50e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#14100c'; g.lineWidth = 12; g.strokeRect(20, 20, w - 40, h - 40);
    g.fillStyle = '#14100c'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const H = (h - 70) / rows.reduce((a, r) => a + r[1], 0); let y = 38;
    for (const [t, s] of rows) { fit(g, t, H * s * .92, w - 110, 'semi-condensed'); g.fillText(t, w / 2, y + H * s / 2 + H * s * .05); y += H * s; }
  });
}
function pharmacyCard() {
  return canvasTex(1200, 675, (g, w, h) => {
    g.fillStyle = '#e9f0e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#0f5c49'; g.fillRect(0, 0, w * .36, h);
    g.fillStyle = '#fff'; g.fillRect(150, 140, 130, 390 * .333); g.fillStyle = '#e9f0e6';
    g.fillStyle = '#0f5c49'; g.fillRect(0, 0, w * .36, h); g.fillStyle = '#e9f0e6'; g.fillRect(180, 210, 70, 250); g.fillRect(90, 300, 250, 70);
    g.fillStyle = '#12362d'; g.textBaseline = 'middle';
    ['Billing', 'Stock', 'Customer credit', 'Supplier dues', 'Profit and loss'].forEach((t, i) => { type(g, 72, 800, 'condensed'); g.fillText(t, w * .42, 92 + i * 122); g.fillRect(w * .42, 150 + i * 122, w * .5, i < 4 ? 3 : 0); });
  });
}
function filmCard() {
  return canvasTex(1200, 675, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#5a1710'); s.addColorStop(.42, '#d9531e'); s.addColorStop(.66, '#ffb347'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(w * .66, h * .5, 170, 0, 7); g.fill();
    const o = g.createLinearGradient(0, h * .64, 0, h); o.addColorStop(0, '#b3401c'); o.addColorStop(1, '#2a0d12'); g.fillStyle = o; g.fillRect(0, h * .64, w, h);
    for (let i = 0; i < 60; i++) { const y = h * (.65 + i * .0058), a = 170 * (1 - i / 75); g.fillStyle = `rgba(255,216,140,${.5 - i * .007})`; g.fillRect(w * .66 - a + Math.sin(i * 2.1) * 26, y, a * 2, 2.4); }
    g.fillStyle = '#1d0a0d'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .5); g.bezierCurveTo(w * .12, h * .46, w * .2, h * .55, w * .31, h * .56); g.lineTo(w * .36, h * .6); g.lineTo(w * .33, h * .74); g.lineTo(w * .4, h); g.fill();
    g.fillStyle = '#ffeecb'; g.textBaseline = 'alphabetic'; type(g, 150, 800, 'condensed'); g.fillText('हनुमान', 60, 180);
    type(g, 46, 700, 'semi-condensed'); g.fillText('The leap, part one', 64, 246);
  });
}
const SKILLS = [['FRONTEND', 'React', 'Next.js', 'JavaScript', 'Tailwind CSS'], ['3D', 'Three.js', 'GSAP', 'ScrollTrigger', 'Lenis'], ['BACKEND', 'Node.js', 'Express', 'MongoDB', 'JWT'], ['AI', 'OpenAI API', 'Google Flow', 'Gemini', 'Prompting']];
function crateFace([head, ...rows], i) {
  return canvasTex(640, 640, (g, w, h) => {
    const pal = [['#e9dcbd', '#14100c'], ['#f6c50e', '#14100c'], ['#1c5c63', '#f4ead6'], ['#c9472b', '#fff3dc']][i];
    g.fillStyle = pal[0]; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.10)'; for (let y = 0; y < h; y += 80) g.fillRect(0, y, w, 3);
    g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 26; g.strokeRect(13, 13, w - 26, h - 26);
    g.fillStyle = pal[1]; g.textBaseline = 'middle'; fit(g, head, 170, w - 120, 'condensed'); g.fillText(head, 58, 150);
    rows.forEach((r, k) => { type(g, 66, 700, 'semi-condensed'); g.fillText(r, 60, 290 + k * 84); });
  });
}
const glowTex = () => canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });

// ---------- shaders ----------
const NOISE = `float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export async function createScene(canvas, anchors, onProgress) {
  const small = () => innerWidth <= 820;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  let dpr = Math.min(devicePixelRatio || 1, small() ? 1.5 : 1.75);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 900);
  const U = { t: { value: 0 }, off: { value: 0 }, time: { value: 0 } };   // dawn 0..1, distance travelled, clock

  // Textures from the page's own project images
  const loader = new THREE.TextureLoader();
  const coaches = anchors.filter((a) => a.kind === 'coach');
  let done = 0; const total = coaches.length + 1;
  const tick = () => onProgress(++done / total);
  await Promise.all([document.fonts.load(`800 60px Anek`, 'A'), document.fonts.load(`800 60px Anek`, 'पि')]).catch(() => {}); tick();
  const screens = await Promise.all(coaches.map(async (a) => {
    let t; if (a.el.dataset.img) { t = await loader.loadAsync(a.el.dataset.img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; } else t = pharmacyCard();
    tick(); return t;
  }));

  // ---------- sky ----------
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 40, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float t,time,off;varying vec3 d;${NOISE}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);
      vec3 n=mix(vec3(.030,.150,.180),vec3(.003,.018,.030),pow(smoothstep(0.,.55,y),.6));
      vec3 m=mix(vec3(.62,.20,.13),vec3(.035,.06,.11),pow(smoothstep(0.,.5,y),.55));
      vec3 b=mix(vec3(1.,.60,.30),vec3(.24,.47,.60),pow(smoothstep(0.,.55,y),.62));
      vec3 c=t<.5?mix(n,m,t*2.):mix(m,b,t*2.-1.);
      vec2 g=vec2(atan(v.x,-v.z)*120.,v.y*140.);float s=h2(floor(g));vec2 q=fract(g)-.5;
      c+=step(.982,s)*smoothstep(.05+.1*fract(s*913.),.0,length(q))*(.5+.5*sin(time*(1.+s*3.)+s*90.))*1.3*(1.-smoothstep(0.,.45,t))*smoothstep(.02,.2,y);
      vec3 md=normalize(vec3(-.17,.235,-1.));float a=dot(v,md);
      float disc=smoothstep(.99935,.99952,a);c=mix(c,vec3(1.,.95,.80)*(1.05-.22*n2(v.xy*46.)),disc*(1.-smoothstep(.1,.45,t)));
      c+=vec3(.55,.62,.5)*pow(max(a,0.),420.)*.22*(1.-t);
      vec3 sd=normalize(vec3(-.045,mix(-.10,.205,smoothstep(.45,1.,t)),-1.));float e=dot(v,sd);
      c=mix(c,vec3(1.5,1.18,.72),smoothstep(.99885,.9991,e)*step(.4,t));
      c+=vec3(1.,.48,.16)*pow(max(e,0.),26.)*.55*smoothstep(.3,1.,t);
      float cl=n2(vec2(v.x*7.+off*.002,v.y*42.))*.6+n2(vec2(v.x*17.+off*.003,v.y*90.))*.4;
      c+=smoothstep(.52,.86,cl)*smoothstep(.02,.1,y)*(1.-smoothstep(.2,.42,y))*mix(vec3(.02,.05,.055),vec3(.5,.24,.14),t);
      gl_FragColor=vec4(c,1.);${END}}` }));
  sky.renderOrder = -10; scene.add(sky);

  // ---------- hills: three moving silhouettes ----------
  const hills = [[-175, 900, 46, .16, .012, 0, .62], [-105, 620, 27, .42, .021, 7, .3], [-52, 380, 10.5, 1, .05, 19, .0]].map(([z, w, hgt, par, fr, seed, haze], i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hgt), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { t: U.t, off: U.off, time: U.time, par: { value: par }, fr: { value: fr }, seed: { value: seed }, haze: { value: haze }, near: { value: i === 2 ? 1 : 0 }, cx: { value: 0 }, sz: { value: new THREE.Vector2(w, hgt) } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float t,off,time,par,fr,seed,haze,near,cx;uniform vec2 sz;varying vec2 u;${NOISE}
      void main(){float x=(u.x-.5)*sz.x+cx+off*par;float a=n1(x*fr+seed)*.62+n1(x*fr*2.7+seed*3.)*.25+n1(x*fr*8.+seed)*.08;
        a=mix(a,smoothstep(.12,.72,a),.65*(1.-near));
        if(near>.5)a=.30+.22*n1(x*.09+seed)+.24*pow(n1(x*.55),2.)+.10*n1(x*2.3)+.05*n1(x*7.);
        a=.12+a*.84;float px=fwidth(u.y)*1.2;float k=1.-smoothstep(a-px,a+px,u.y);if(k<.01)discard;
        float d=u.y/a;
        vec3 n=mix(vec3(.006,.036,.043),vec3(.028,.125,.145),haze);n+=vec3(.0,.028,.032)*(1.-d)*(1.-near);
        vec3 mm=mix(vec3(.022,.024,.035),vec3(.24,.10,.10),haze);
        vec3 b=mix(vec3(.07,.075,.07),vec3(.62,.38,.29),haze);b+=vec3(.34,.17,.07)*(1.-d)*(1.-near*.7);
        vec3 c=t<.5?mix(n,mm,t*2.):mix(mm,b,t*2.-1.);
        if(near>.5){vec2 g=vec2(x*.55,u.y*sz.y*1.5);vec2 id=floor(g);float h=h2(id+seed);float on=step(.955,h)*step(u.y,.27)*step(.10,u.y)*step(.45,n1(floor(x*.045)+3.));
          c+=on*smoothstep(.42,.05,length(fract(g)-.5))*vec3(1.4,.74,.26)*(1.-smoothstep(.55,.9,t));}
        gl_FragColor=vec4(c,k);${END}}` }));
    m.position.set(0, hgt / 2 - .5, z); m.renderOrder = -9 + i; m.userData.w = w; scene.add(m); return m;
  });

  // ---------- water ----------
  const water = new Reflector(new THREE.PlaneGeometry(700, 330), {
    textureWidth: 512, textureHeight: 512, clipBias: .002, multisample: 0,
    shader: { name: 'Water', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, t: { value: 0 }, off: { value: 0 }, time: { value: 0 } },
      vertexShader: 'uniform mat4 textureMatrix;varying vec4 r;varying vec3 w;void main(){r=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D tDiffuse;uniform float t,off,time;varying vec4 r;varying vec3 w;${NOISE}
      void main(){vec2 p=vec2(w.x+off,w.z);float dist=distance(w,cameraPosition);float f=1./(1.+dist*.035);
        float a=n2(p*vec2(.35,1.6)+vec2(time*.25,time*.5)),b=n2(p*vec2(1.3,4.6)-vec2(time*.3,time*.8)),c=n2(p*vec2(.06,.25)+time*.05);
        vec2 uv=r.xy/r.w;uv.x+=(a-.5)*.020*f+(b-.5)*.010*f;uv.y+=((a-.5)*.075+(b-.5)*.045)*f;
        vec3 q=texture2D(tDiffuse,uv).rgb;float fr=pow(1.-clamp(normalize(cameraPosition-w).y,0.,1.),2.2);
        vec3 deep=mix(vec3(.002,.020,.026),vec3(.16,.15,.14),t);
        vec3 col=mix(deep,q,mix(.36,.92,fr))+ (b*a)*mix(vec3(.004,.012,.013),vec3(.05,.03,.015),t)*f;
        col*=mix(.82,1.05,c);gl_FragColor=vec4(col,1.);${END}}` } });
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0, -115); scene.add(water);

  // ---------- light ----------
  const hemi = new THREE.HemisphereLight(0x6fa9b0, 0x0a1512, .9), moon = new THREE.DirectionalLight(0xbfe3df, 1.5), key = new THREE.DirectionalLight(0xffcf9a, .55);
  moon.position.set(-30, 40, 34); key.position.set(18, 9, 40); scene.add(hemi, moon, key, moon.target, key.target);

  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: C(c), roughness: .75, metalness: .1, ...o });
  const M = { stone: mat('#4a4a45', { roughness: 1 }), iron: mat('#1b1c1e', { roughness: .6, metalness: .5 }), rail: mat('#7f8a8c', { roughness: .35, metalness: .9 }), roof: mat('#59605f'), dark: mat('#0b0c0d'), cream: mat('#d9c596'), maroon: mat('#6d211b'), slab: mat('#5a5751', { roughness: 1 }), wood: mat('#6b4526', { roughness: .95 }) };
  const box = (w, h, d, m, x = 0, y = 0, z = 0, p = scene) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const gtex = glowTex();
  const glow = (color, s, x, y, z, p, o = .8, sy = s) => { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, color, blending: THREE.AdditiveBlending, transparent: true, opacity: o, depthWrite: false })); g.scale.set(s, sy, 1); g.position.set(x, y, z); p.add(g); return g; };

  // ---------- bridge, rails and passing masts ----------
  const SPAN = 6.4, arch = new THREE.Shape(); arch.moveTo(-SPAN / 2, -.6); arch.lineTo(-SPAN / 2, 1.5); arch.lineTo(SPAN / 2, 1.5); arch.lineTo(SPAN / 2, -.6); arch.lineTo(SPAN / 2 - .5, -.6);
  arch.absellipse(0, -.1, SPAN / 2 - .5, 1.15, 0, Math.PI, false); arch.lineTo(-SPAN / 2, -.6);
  const ag = new THREE.ExtrudeGeometry(arch, { depth: 4.2, bevelEnabled: false, curveSegments: 18 }); ag.translate(0, 0, -2.1);
  const arches = new THREE.InstancedMesh(ag, M.stone, 46), masts = new THREE.Group(), mx = new THREE.Matrix4();
  for (let i = 0; i < 46; i++) arches.setMatrixAt(i, mx.makeTranslation((i - 23) * SPAN, 0, 0)); arches.frustumCulled = false; scene.add(arches);
  const track = new THREE.Group(); scene.add(track);
  box(300, .22, 4.6, M.stone, 0, 1.6, 0, track); [-.85, .85].forEach((z) => box(300, .14, .1, M.rail, 0, 1.82, z, track));
  for (let i = 0; i < 12; i++) { const x = (i - 6) * 17; box(.16, 7.6, .16, M.iron, x, 5.4, -2.7, masts); box(.1, .1, 3, M.iron, x, 8.6, -1.4, masts); }
  box(300, .035, .035, M.iron, 0, 8.45, 0, track); scene.add(masts);

  // ---------- train ----------
  const train = new THREE.Group(); scene.add(train);
  const sideMap = coachSide(false), sideLight = coachSide(true), L = 12.6, H = 3.94, W = 2.9, FLOOR = 2.72;
  const roofShape = new THREE.Shape(); roofShape.moveTo(-W / 2, 0); roofShape.bezierCurveTo(-W / 2, .62, -W / 4, .82, 0, .82); roofShape.bezierCurveTo(W / 4, .82, W / 2, .62, W / 2, 0);
  const roofG = new THREE.ExtrudeGeometry(roofShape, { depth: L, bevelEnabled: false, curveSegments: 10 }); roofG.rotateY(Math.PI / 2); roofG.translate(-L / 2, 0, 0);
  const wheelG = new THREE.CylinderGeometry(.46, .46, .16, 22); wheelG.rotateX(Math.PI / 2);
  const wheels = [];
  const bogie = (x, p) => { box(3, .36, 2, M.iron, x, 2.32, 0, p); [-.95, .95].forEach((d) => [1.02, -1.02].forEach((z) => { const w = new THREE.Mesh(wheelG, M.iron); w.position.set(x + d, 2.32, z); p.add(w); wheels.push(w); if (z > 0) { box(.62, .05, .03, M.roof, 0, 0, .09, w); box(.05, .62, .03, M.roof, 0, 0, .09, w); } })); };
  function coach(i, name, screenTex, tint) {
    const g = new THREE.Group(); g.position.x = i * GAP; train.add(g);
    box(L, H, W - .04, tint ? mat(tint) : M.maroon, 0, FLOOR + H / 2, 0, g);
    const sm = new THREE.MeshStandardMaterial({ map: sideMap, emissiveMap: sideLight, emissive: 0xffffff, emissiveIntensity: 1.35, roughness: .6, metalness: .15, color: tint ? C(tint === '#123c44' ? '#5f9aa3' : '#fff') : C('#fff') });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(L, H), sm); s.position.set(0, FLOOR + H / 2, W / 2); g.add(s);
    const r = new THREE.Mesh(roofG, M.roof); r.position.y = FLOOR + H; g.add(r);
    box(L - .3, .42, 2.5, M.dark, 0, FLOOR - .2, 0, g); box(3.2, .7, 2.2, M.iron, 0, FLOOR - .5, 0, g); bogie(-4.1, g); bogie(4.1, g);
    if (i) box(GAP - L + .1, 3, 1.7, M.dark, -GAP / 2, FLOOR + 1.7, 0, g);
    const sw = 5.5, shh = sw * 9 / 16, sy = FLOOR + .27 + shh / 2;
    box(sw + .24, shh + .24, .1, M.dark, 0, sy, W / 2 + .03, g);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(sw, shh), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false })); scr.position.set(0, sy, W / 2 + .1); g.add(scr);
    glow(0xffc98a, 13, 0, sy, W / 2 - .3, g, .16, 8);
    const nt = canvasTex(1024, 72, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#f6d36a'; c.textAlign = 'center'; c.textBaseline = 'middle'; type(c, 62, 800, 'expanded'); if (c.measureText(name).width > w - 20) fit(c, name, 62, w - 20); c.fillText(name, w / 2, h / 2 + 5); });
    const np = new THREE.Mesh(new THREE.PlaneGeometry(5.6, .39), new THREE.MeshBasicMaterial({ map: nt, transparent: true })); np.position.set(0, FLOOR + H - .23, W / 2 + .02); g.add(np);
    return scr;
  }
  coaches.forEach((a, i) => { a.x = i * GAP; a.screen = coach(i, a.el.dataset.name, screens[i]); });
  let n = coaches.length;
  const cinema = anchors.find((a) => a.kind === 'cinema'); cinema.x = n * GAP; cinema.screen = coach(n, 'CINEMA', filmCard(), '#123c44'); n++;

  // open wagon with the skills crate
  const wagon = new THREE.Group(); wagon.position.x = n * GAP; train.add(wagon);
  box(L, .34, W, M.iron, 0, FLOOR, 0, wagon); box(L, .12, W + .04, M.wood, 0, FLOOR + .22, 0, wagon); bogie(-4.1, wagon); bogie(4.1, wagon);
  [-1, 1].forEach((s) => { box(.18, 1.1, W, M.iron, s * (L / 2 - .1), FLOOR + .7, 0, wagon); for (let k = 0; k < 3; k++) { box(1.1, .9, 1.4, M.wood, s * (3.7 + k * .75), FLOOR + .72, -.3 + k * .16, wagon).rotation.y = k * .2; } });
  const crate = new THREE.Mesh(new THREE.BoxGeometry(3.5, 3.5, 3.5), [1, 3, -1, -2, 0, 2].map((f) => f >= 0 ? new THREE.MeshStandardMaterial({ map: crateFace(SKILLS[f], f), roughness: .8, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 }) : M.wood));
  crate.position.set(0, FLOOR + 2.75, .1); wagon.add(crate); glow(0xffc98a, 11, 0, FLOOR + 2.6, -2.4, wagon, .28);
  const lamp = new THREE.PointLight(0xffd9a0, 60, 16, 1.7); lamp.position.set(-1.5, FLOOR + 4.4, 7); wagon.add(lamp);
  const skills = anchors.find((a) => a.kind === 'crate'); skills.x = n * GAP; n++;

  // diesel engine
  const engine = new THREE.Group(); const EX = n * GAP + .4; engine.position.x = EX; train.add(engine);
  { const p = new THREE.Shape(); p.moveTo(-6.4, 0); p.lineTo(-6.4, 3.7); p.quadraticCurveTo(-6.3, 3.95, -6, 3.95); p.lineTo(4.1, 3.95); p.quadraticCurveTo(4.5, 3.95, 4.75, 3.6); p.lineTo(5.5, 2.35); p.lineTo(6.35, 2.1); p.quadraticCurveTo(6.6, 2, 6.6, 1.6); p.lineTo(6.6, 0);
    const g = new THREE.ExtrudeGeometry(p, { depth: W - .2, bevelEnabled: true, bevelSize: .08, bevelThickness: .1, bevelSegments: 3 }); g.translate(0, 0, -(W - .2) / 2);
    const b = new THREE.Mesh(g, mat('#c8391d', { roughness: .45, metalness: .25 })); b.position.y = FLOOR - .1; engine.add(b);
    const z = W / 2 + .1; box(12.6, .5, .04, M.cream, 0, FLOOR + 1.15, z, engine); box(12.6, .09, .05, M.dark, 0, FLOOR + 1.5, z, engine);
    for (let i = 0; i < 5; i++) for (let k = 0; k < 6; k++) box(1.25, .05, .05, M.dark, -5.2 + i * 1.6, FLOOR + 2 + k * .22, z, engine);
    const lit = new THREE.MeshBasicMaterial({ color: 0xffc36b }); box(1.1, .95, .05, lit, 3.55, FLOOR + 2.75, z, engine); box(.09, .95, .07, M.dark, 3.55, FLOOR + 2.75, z, engine);
    const ws = box(.05, 1.0, 2.1, lit, 5.14, FLOOR + 2.92, 0, engine); ws.rotation.z = .54;
    box(13, .4, 2.6, M.dark, 0, FLOOR - .25, 0, engine); bogie(-4.1, engine); bogie(4.1, engine); box(.5, .5, 2.6, M.cream, 6.5, FLOOR - .25, 0, engine); box(12, .22, 1.8, M.roof, -1, FLOOR + 3.95, 0, engine);
    [-.55, .55].forEach((d) => { box(.1, .34, .34, new THREE.MeshBasicMaterial({ color: 0xfff3d0 }), 6.72, FLOOR + 1.55, d, engine); glow(0xffe2a8, 5, 6.95, FLOOR + 1.55, d, engine, .75); });
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4.6, 30, 28, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: U.t }, vertexShader: 'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t;varying float v;void main(){gl_FragColor=vec4(vec3(1.,.82,.5)*pow(v,2.4)*.22*(1.-t*.85),1.);}' }));
    beam.rotation.z = Math.PI / 2; beam.position.set(21.7, FLOOR + 1.1, 0); engine.add(beam); }

  // ---------- platform and boards ----------
  const boards = anchors.filter((a) => a.kind === 'board'), end = anchors.find((a) => a.kind === 'end'), B0 = EX + 22, BG = 17;
  end.x = B0 + BG * boards.length + 9;
  const platform = new THREE.Group(); scene.add(platform);
  const plen = end.x - EX + 34, pcx = EX + 11 + plen / 2; box(plen, 2.5, 7, M.slab, pcx, 1.15, -5.9, platform); box(plen, .03, .28, new THREE.MeshStandardMaterial({ color: 0xf6c50e, roughness: .8 }), pcx, 2.42, -2.7, platform);
  function board(x, tex, w, h, y) {
    const g = new THREE.Group(); g.position.set(x, 2.4, -4.6); platform.add(g);
    box(w + .24, h + .24, .16, M.dark, 0, y, -.1, g); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .5, roughness: .7 })); p.position.set(0, y, 0); g.add(p);
    [-1, 1].forEach((s) => box(.2, y + h / 2 + .2, .2, M.cream, s * (w / 2 - .4), (y + h / 2 + .2) / 2, -.28, g)); glow(0xffd873, w * 2.2, 0, y, -.4, g, .16, h * 3);
  }
  boards.forEach((a, i) => { a.x = B0 + i * BG; board(a.x, boardTex([[a.el.dataset.board, 1]], 1024, 300), 7.6, 2.23, 3); });
  board(end.x, boardTex([['अगला स्टेशन', .8], ['आपका प्रोजेक्ट', 1.15], ['YOUR PROJECT', 1]], 1024, 560), 8.6, 4.7, 3.7);
  for (let x = EX + 14; x < end.x + 30; x += BG / 2) { const k = Math.round((x - EX - 14) / (BG / 2)); if (k % 2 === 0) { box(.13, 5, .13, M.iron, x, 4.9, -7.6, platform); box(1, .12, .4, M.iron, x, 7.4, -7.3, platform); glow(0xffd08a, 4.6, x, 7.2, -7, platform, .7); } }
  [end.x - 9.5, end.x + 9].forEach((x) => { box(3, .12, .7, M.wood, x, 3.1, -5.6, platform); box(3, .6, .08, M.wood, x, 3.6, -5.95, platform); [-1.2, 1.2].forEach((d) => box(.12, .7, .6, M.iron, x + d, 2.75, -5.6, platform)); });

  // fireflies over the water
  const FN = 90, fp = new Float32Array(FN * 3), fs = new Float32Array(FN); for (let i = 0; i < FN; i++) { fp[i * 3] = (Math.random() - .5) * 70; fp[i * 3 + 1] = .4 + Math.random() * 3.4; fp[i * 3 + 2] = 2.6 + Math.random() * 13; fs[i] = Math.random(); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('s', new THREE.BufferAttribute(fs, 1));
  const flies = new THREE.Points(fg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, px: { value: 1 }, cx: { value: 0 } }, vertexShader: 'attribute float s;uniform float time,off,px,cx;varying float a;void main(){vec3 p=position;p.x=mod(p.x-off*.7-cx+35.,70.)-35.+cx;p.y+=sin(time*.8+s*40.)*.35;p.z+=cos(time*.5+s*60.)*.4;a=pow(.5+.5*sin(time*(1.+s)+s*70.),3.);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*90./-m.z;}', fragmentShader: 'uniform float t;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.86,.35)*smoothstep(.5,.0,d)*a*(1.-smoothstep(.4,.8,t)),1.);}' }));
  flies.frustumCulled = false; scene.add(flies);

  // ---------- camera poses, one per section ----------
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  let vw = 1, vh = 1;
  function pose(a) {                                                   // p: position, l: look at, sx/sy: where the subject sits on screen
    const m = small(), tan = Math.tan(THREE.MathUtils.degToRad(17)), asp = vw / vh;
    const need = (w, base) => Math.max(base, w / (2 * tan * asp));
    switch (a.kind) {
      case 'hero': return m ? { p: V(EX + 25, 2.8, 27), l: V(EX + .4, 5.2, 0), sx: 0, sy: -.05 } : { p: V(EX + 27, 2.6, 33), l: V(EX - 17, 8.4, 0), sx: 0, sy: 0 };
      case 'about': return m ? { p: V(-24, 3, 21), l: V(4, 5, 0), sx: 0, sy: .14 } : { p: V(-19, 2.2, 15), l: V(9, 4.6, 0), sx: .1, sy: 0 };
      case 'coach': { const d = need(m ? 7.1 : 13.2, m ? 18 : 14); return { p: V(a.x + (m ? 0 : -2.6), 4.1, d + 1.4), l: V(a.x, 4.45, 0), sx: m ? 0 : .185, sy: m ? .2 : 0 }; }
      case 'cinema': { const d = need(m ? 6.9 : 11.4, m ? 18 : 12); return { p: V(a.x + (m ? 0 : 3.4), 4.2, d + 1.4), l: V(a.x, 4.4, 0), sx: m ? 0 : .2, sy: m ? .2 : 0 }; }
      case 'crate': { const d = need(m ? 7.6 : 12.4, m ? 18 : 13); return { p: V(a.x + (m ? 0 : -2), 5.6, d + 1.4), l: V(a.x, 5, 0), sx: m ? 0 : .2, sy: m ? .23 : 0 }; }
      case 'board': { const d = need(m ? 9.2 : 15, 15); return { p: V(a.x - (m ? 0 : 4), 3.4, d - 3), l: V(a.x, 5.5, -4.6), sx: m ? 0 : .19, sy: m ? .2 : 0 }; }
      default: { const d = need(m ? 10.5 : 21, m ? 27 : 21); return { p: V(a.x - (m ? 0 : 5), 3.1, d - 2), l: V(a.x, 6.2, -4.6), sx: m ? 0 : .2, sy: m ? .27 : 0 }; }
    }
  }
  function layout() {
    vw = innerWidth; vh = innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(vw, vh, false); camera.aspect = vw / vh; flies.material.uniforms.px.value = dpr;
    const r = small() ? .45 : .6; water.getRenderTarget().setSize(Math.round(vw * dpr * r), Math.round(vh * dpr * r));
    for (const a of anchors) { const b = a.el.getBoundingClientRect(); a.y = Math.max(0, b.top + scrollY + (small() ? b.height - vh : b.height / 2 - vh / 2)); a.h = b.height; if (a.kind === 'hero') a.y = 0; a.pose = pose(a); }
    const last = anchors[anchors.length - 1]; last.y = document.documentElement.scrollHeight - vh;
  }

  // ---------- frame ----------
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, cur = { p: V(0, 0, 0), l: V(0, 0, 0), sx: 0, sy: 0 }, ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { ptr.tx = e.clientX / innerWidth - .5; ptr.ty = e.clientY / innerHeight - .5; } }, { passive: true });
  let prev = 0, dawnState = null, slow = 0, frames = 0;
  function frame(now) {
    const dt = Math.min(.05, (now - prev) / 1000 || 0); const raw = now - prev; prev = now;
    const y = scrollY; let i = 0; while (i < anchors.length - 2 && y > anchors[i + 1].y) i++;
    const a = anchors[i], b = anchors[i + 1], hold = .24, k = clamp((y - a.y) / Math.max(1, b.y - a.y)), e = smooth(clamp((k - hold * .8) / (1 - hold * 1.6)));
    const f = i + e;
    cur.p.lerpVectors(a.pose.p, b.pose.p, e); cur.l.lerpVectors(a.pose.l, b.pose.l, e); cur.sx = lerp(a.pose.sx, b.pose.sx, e); cur.sy = lerp(a.pose.sy, b.pose.sy, e);
    if (i === 0) { const s = Math.sin(e * Math.PI); cur.p.z += s * 14; cur.p.y += s * 3; }                         // swing wide past the train

    const fb = anchors.indexOf(boards[0]), fe = anchors.length - 1;
    const dawn = clamp((f - fb + .6) / (fe - fb + .6)), speed = still ? 0 : 1 - smooth(clamp((f - fb + 1.6) / 1.6));
    U.t.value = dawn; U.time.value += still ? 0 : dt; U.off.value += speed * dt * 15;
    train.position.x = smooth(clamp((f - fe + 1) / 1)) * (end.x - EX - 21);
    wheels.forEach((w) => { w.rotation.z = -(U.off.value + train.position.x) / .46; });

    ptr.x += (ptr.tx - ptr.x) * .05; ptr.y += (ptr.ty - ptr.y) * .05;
    camera.position.set(cur.p.x + ptr.x * 1.3, Math.max(1, cur.p.y - ptr.y * .7), cur.p.z); camera.lookAt(cur.l);
    camera.setViewOffset(vw, vh, -cur.sx * vw, cur.sy * vh, vw, vh);
    if (!still) train.position.y = Math.sin(now * .011) * .012 * speed;

    const cx = camera.position.x; sky.position.set(cx, 0, camera.position.z); water.position.x = cx;
    hills.forEach((h) => { h.position.x = cx; h.material.uniforms.cx.value = cx * 1; });
    arches.position.x = track.position.x = Math.round(cx / SPAN) * SPAN; arches.position.x -= U.off.value % SPAN;
    masts.position.x = Math.round(cx / 17) * 17 - (U.off.value % 17); masts.visible = cx < EX + 4 || i < fb - 2;
    flies.material.uniforms.cx.value = cx;
    const wu = water.material.uniforms; wu.t.value = dawn; wu.off.value = U.off.value; wu.time.value = U.time.value;
    [moon, key].forEach((l, j) => { l.position.x = cx + (j ? 18 : -30); l.target.position.set(cx, 4, 0); });
    hemi.intensity = lerp(.9, 1.7, dawn); hemi.color.set(0x6fa9b0).lerp(C('#ffd9b0'), dawn); moon.intensity = lerp(1.5, .5, dawn); key.intensity = lerp(.55, 2.1, dawn);
    crate.rotation.y = -skills.turn * Math.PI * 1.5 + ptr.x * .35 + .22; crate.position.y = FLOOR + 2.75 + (still ? 0 : Math.sin(now * .0011) * .1);
    const d = dawn > (small() ? .7 : .92); if (d !== dawnState) document.documentElement.classList.toggle('dawn', dawnState = d);
    renderer.render(scene, camera);
    if (++frames > 40 && raw < 400) { slow = slow * .95 + raw * .05; if (slow > 27 && dpr > .8) { dpr = Math.max(.75, dpr * .82); slow = 14; frames = 0; layout(); } }   // keep it smooth on slower devices
  }
  skills.turn = 0; layout(); frame(0);
  return { frame, layout, skills, renderer };
}
