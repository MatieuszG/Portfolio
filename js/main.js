// ============================================================================
//  Scena 3D: ciemny pokój, lampa, biurko i monitor CRT.
//  Ekran monitora to prawdziwy HTML (os.js) ustawiony w 3D przez CSS3DRenderer.
//  WebGL rysuje monitor i "wycina dziurę" w miejscu ekranu, przez którą widać HTML.
// ============================================================================
import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from './config.js';
import { createOS, SCREEN_W, SCREEN_H } from './os.js';

const params = new URLSearchParams(location.search);
const SKIP = params.has('skip');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.title = `${CONFIG.profile.name} – Portfolio`;

const hint = document.getElementById('hint');
const skipBtn = document.getElementById('skip');

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

if (params.has('flat') || !hasWebGL()) startFlat(); else start3D();

// ----------------------------------------------------------------------------
//  Tryb płaski (bez 3D) – przydatny przy edycji treści albo gdy brak WebGL
// ----------------------------------------------------------------------------
function startFlat() {
  document.body.classList.add('flat');
  skipBtn.hidden = true;
  const wrap = document.createElement('div');
  wrap.id = 'flat';
  const os = createOS();
  wrap.append(os.el);
  document.body.append(wrap);
  const fit = () => {
    const k = Math.min(innerWidth / SCREEN_W, innerHeight / SCREEN_H) * 0.96;
    os.el.style.transform = `scale(${k})`;
  };
  fit(); addEventListener('resize', fit);
  SKIP ? os.skip() : os.powerOn();
}

// ----------------------------------------------------------------------------
//  Tryb 3D
// ----------------------------------------------------------------------------
function start3D() {
  // ---- wymiary (metry) ----
  const SCR_W = 0.32, SCR_H = SCR_W * SCREEN_H / SCREEN_W;  // ekran 4:3
  const SCR_Y = 0.275, SCR_Z = -0.020, SCR_R = 0.010;        // środek ekranu, wcięcie, zaokrąglenie rogów
  const BEZ_W = 0.42, BEZ_H = 0.39, BEZ_Y = 0.265;           // obudowa przednia

  // ---- renderery ----
  const canvas = document.getElementById('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const cssRenderer = new CSS3DRenderer({ element: document.getElementById('css3d') });
  // niewidoczny "element kamery" CSS3D nie może przechwytywać kliknięć (zasłaniał górę ekranu)
  cssRenderer.domElement.querySelectorAll('div').forEach((d) => (d.style.pointerEvents = 'none'));
  const scene = new THREE.Scene();
  const cssScene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.01, 20);

  // ---- materiały ----
  const plastic = new THREE.MeshStandardMaterial({ color: 0xcfc6ae, roughness: 0.6 });
  const plasticDark = new THREE.MeshStandardMaterial({ color: 0xb5ab93, roughness: 0.65 });
  const black = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.4 });
  const wall = new THREE.MeshStandardMaterial({ color: 0x1b1c21, roughness: 0.95 });
  const desk = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.55 });

  const shadowy = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const smooth = (g) => { g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); return g; };

  // ---- pokój ----
  const deskMesh = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.05, 0.9), desk);
  deskMesh.position.set(0, -0.025, -0.12); deskMesh.receiveShadow = true; scene.add(deskMesh);
  const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), wall);
  wallMesh.position.set(0, 1.2, -0.58); wallMesh.receiveShadow = true; scene.add(wallMesh);

  // ---- monitor CRT ----
  const monitor = new THREE.Group();
  scene.add(monitor);

  // przednia ramka z otworem na ekran (wyciągnięty kształt z fazowaniem)
  const BEV = 0.006, BEV_T = 0.008, DEPTH = 0.04;
  const bezelShape = roundedRect(new THREE.Shape(), BEZ_W - 2 * BEV, BEZ_H - 2 * BEV, 0.022);
  bezelShape.holes.push(roundedRect(new THREE.Path(), SCR_W + 2 * BEV, SCR_H + 2 * BEV, SCR_R + BEV, 0, SCR_Y - BEZ_Y));
  const bezelGeo = smooth(new THREE.ExtrudeGeometry(bezelShape, { depth: DEPTH, bevelEnabled: true, bevelThickness: BEV_T, bevelSize: BEV, bevelSegments: 5, curveSegments: 12 }));
  const bezel = shadowy(new THREE.Mesh(bezelGeo, plastic));
  bezel.position.set(0, BEZ_Y, -(DEPTH + BEV_T));
  monitor.add(bezel);

  // tylna, zwężająca się obudowa kineskopu
  const casingGeo = new RoundedBoxGeometry(1, 1, 1, 5, 0.07);
  {
    const p = casingGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = z + 0.5;  // t: 0 = tył, 1 = przód
      p.setXYZ(i, x * THREE.MathUtils.lerp(0.25, 0.40, t), y * THREE.MathUtils.lerp(0.22, 0.37, t) + THREE.MathUtils.lerp(-0.012, 0, t), -0.045 - (1 - t) * 0.38);
    }
  }
  const casing = shadowy(new THREE.Mesh(smooth(casingGeo), plastic));
  casing.position.y = BEZ_Y;
  monitor.add(casing);
  // kratki wentylacyjne na tylnej ściance
  for (let i = 0; i < 7; i++) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.006, 0.004), black);
    v.position.set(0, BEZ_Y - 0.06 + i * 0.018, -0.426);
    monitor.add(v);
  }

  // podstawa i "szyja"
  const base = shadowy(new THREE.Mesh(new RoundedBoxGeometry(0.27, 0.022, 0.24, 3, 0.008), plasticDark));
  base.position.set(0, 0.011, -0.14);
  const neck = shadowy(new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.1, 0.14, 3, 0.012), plasticDark));
  neck.position.set(0, 0.06, -0.16);
  monitor.add(base, neck);

  // czarne tło za szkłem (żeby nigdy nie było widać szpar)
  const tube = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(new THREE.Shape(), SCR_W + 0.03, SCR_H + 0.03, 0.02)), black);
  tube.position.set(0, SCR_Y, SCR_Z - 0.004);
  monitor.add(tube);

  // "dziura" – wycina piksele WebGL, żeby było widać HTML pod spodem
  const screenShape = new THREE.ShapeGeometry(roundedRect(new THREE.Shape(), SCR_W, SCR_H, SCR_R), 8);
  const hole = new THREE.Mesh(screenShape, new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0, blending: THREE.NoBlending, side: THREE.DoubleSide }));
  hole.position.set(0, SCR_Y, SCR_Z);
  monitor.add(hole);

  // szkło: odbicie lampy, ciemniejsze brzegi, szary kolor wyłączonego kineskopu
  const glassMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uLamp: { value: 0 }, uPower: { value: 0 }, uSize: { value: new THREE.Vector2(SCR_W, SCR_H) } },
    vertexShader: `uniform vec2 uSize; varying vec2 vUv;
      void main(){ vUv = position.xy / uSize + 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uLamp, uPower; varying vec2 vUv;
      void main(){
        vec2 p = vUv - 0.5;
        float aOff = 0.96 * (1.0 - uPower);
        vec3 col = vec3(0.05, 0.056, 0.055) * uLamp * aOff; float a = aOff;          // wyłączony kineskop
        float e = smoothstep(0.32, 0.66, length(p * vec2(1.0, 1.2))) * 0.38;          // ciemne brzegi
        col *= (1.0 - e); a = e + a * (1.0 - e);
        float h = smoothstep(0.42, 0.0, length((vUv - vec2(0.3, 0.84)) * vec2(1.0, 1.7))) * 0.13 * uLamp; // odblask
        h += smoothstep(0.06, 0.0, abs(vUv.x + vUv.y * 0.35 - 0.95)) * 0.035 * uLamp;
        col = vec3(1.0) * h + col * (1.0 - h); a = h + a * (1.0 - h);
        gl_FragColor = vec4(col / max(a, 1e-4), a);
      }`,
  });
  const glass = new THREE.Mesh(screenShape, glassMat);
  glass.position.set(0, SCR_Y, SCR_Z + 0.003);
  glass.renderOrder = 2;
  monitor.add(glass);

  // przyciski, dioda, tabliczka na dolnej listwie
  const chinY = 0.105;
  const powerBtn = shadowy(new THREE.Mesh(new RoundedBoxGeometry(0.026, 0.014, 0.008, 2, 0.003), plasticDark));
  powerBtn.position.set(0.155, chinY, 0.001);
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x1a3a1a, emissive: 0x29ff5a, emissiveIntensity: 0 });
  const led = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.004, 16), ledMat);
  led.rotation.x = Math.PI / 2; led.position.set(0.127, chinY, 0.001);
  monitor.add(powerBtn, led);
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.012, 0.006, 0.004, 1, 0.0015), plasticDark);
    b.position.set(0.04 + i * 0.02, chinY, 0.0005); monitor.add(b);
  }
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.014), new THREE.MeshStandardMaterial({ map: badgeTexture(), roughness: 0.4, metalness: 0.3 }));
  badge.position.set(-0.13, chinY, 0.0008);
  monitor.add(badge);

  // ---- klawiatura ----
  const kb = new THREE.Group();
  kb.position.set(0, 0, 0.2); kb.rotation.x = 0.045;
  scene.add(kb);
  const kbBase = shadowy(new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.024, 0.15, 3, 0.006), plastic));
  kbBase.position.y = 0.014; kb.add(kbBase);
  const keyGeo = new RoundedBoxGeometry(0.0225, 0.011, 0.0225, 2, 0.003);
  const cols = 15, rows = 5;
  const keys = new THREE.InstancedMesh(keyGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 }), cols * rows);
  keys.castShadow = true; keys.receiveShadow = true;
  const m4 = new THREE.Matrix4(), cLight = new THREE.Color(0xe6dfcc), cDark = new THREE.Color(0xa79f8c);
  let k = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (r === 4 && c >= 4 && c <= 10) continue;       // miejsce na spację
    m4.makeTranslation(-0.185 + c * 0.0264, 0.029, -0.055 + r * 0.0264);
    keys.setMatrixAt(k, m4);
    keys.setColorAt(k, (c === 0 || c === cols - 1 || r === 4) ? cDark : cLight);
    k++;
  }
  keys.count = k;
  kb.add(keys);
  const space = shadowy(new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.011, 0.0225, 2, 0.003), new THREE.MeshStandardMaterial({ color: 0xe6dfcc, roughness: 0.55 })));
  space.position.set(-0.185 + 7 * 0.0264, 0.029, -0.055 + 4 * 0.0264);
  kb.add(space);

  // ---- mysz, podkładka, kabel ----
  const pad = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.003, 0.18, 2, 0.001), new THREE.MeshStandardMaterial({ color: 0x1d2a3a, roughness: 0.9 }));
  pad.position.set(0.34, 0.0015, 0.2); pad.receiveShadow = true;
  const mouse = shadowy(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), plastic));
  mouse.scale.set(0.03, 0.018, 0.05); mouse.position.set(0.34, 0.003, 0.21);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.34, 0.01, 0.16), new THREE.Vector3(0.33, 0.004, 0.08), new THREE.Vector3(0.26, 0.004, -0.06), new THREE.Vector3(0.14, 0.004, -0.3), new THREE.Vector3(0.06, 0.004, -0.45),
  ]), 40, 0.0022, 6), new THREE.MeshStandardMaterial({ color: 0xcfc7b2, roughness: 0.7 }));
  cable.castShadow = true;
  scene.add(pad, mouse, cable);

  // ---- kubek i dyskietki ----
  const mugMat = new THREE.MeshStandardMaterial({ color: 0x7a1f1f, roughness: 0.35 });
  const mug = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.033, 0.095, 32), mugMat));
  mug.position.set(-0.4, 0.0475, 0.05);
  const handle = shadowy(new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 12, 24, Math.PI), mugMat));
  handle.rotation.z = -Math.PI / 2; handle.position.set(-0.4 - 0.036, 0.0475, 0.05);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.031, 32), new THREE.MeshStandardMaterial({ color: 0x1e120a, roughness: 0.15 }));
  coffee.rotation.x = -Math.PI / 2; coffee.position.set(-0.4, 0.0955, 0.05);
  scene.add(mug, handle, coffee);
  ['#1f2b44', '#2b2b2b', '#5a1f22'].forEach((c, i) => {
    const d = shadowy(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.0033, 0.094), new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 })));
    d.position.set(-0.33 + i * 0.004, 0.0017 + i * 0.0034, 0.26 - i * 0.003); d.rotation.y = 0.35 + i * 0.12;
    scene.add(d);
  });

  // ---- światła ----
  const hemi = new THREE.HemisphereLight(0x9a9488, 0x2a1d14, 0);
  scene.add(hemi);
  const LAMP_POS = new THREE.Vector3(0.28, 1.6, 0.5), LAMP_TARGET = new THREE.Vector3(0, 0.08, -0.06);
  const lamp = new THREE.SpotLight(0xffdcae, 0, 0, 0.42, 0.6, 2);
  lamp.position.copy(LAMP_POS); lamp.target.position.copy(LAMP_TARGET);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(2048, 2048);
  lamp.shadow.bias = -0.0002; lamp.shadow.normalBias = 0.01;
  lamp.shadow.camera.near = 0.5; lamp.shadow.camera.far = 3;
  scene.add(lamp, lamp.target);
  const LAMP_MAX = 5.5;

  const screenLight = new THREE.PointLight(0xc4d6f2, 0, 1.2, 2);
  screenLight.position.set(0, SCR_Y - 0.04, 0.22);
  scene.add(screenLight);

  // widoczny snop światła
  const beamLen = LAMP_POS.distanceTo(LAMP_TARGET);
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uOpacity: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ vUv = uv; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uOpacity; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ float edge = pow(abs(dot(vN, vV)), 2.2); float fall = pow(vUv.y, 2.0);
        gl_FragColor = vec4(vec3(1.0, 0.86, 0.68), uOpacity * edge * fall); }`,
  });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(Math.tan(0.42) * beamLen * 0.85, beamLen, 48, 1, true), beamMat);
  beam.position.copy(LAMP_POS).add(LAMP_TARGET).multiplyScalar(0.5);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), LAMP_POS.clone().sub(LAMP_TARGET).normalize());
  scene.add(beam);

  // kurz w świetle
  const DUST = 220, dustPos = new Float32Array(DUST * 3), dustSeed = [];
  const dir = LAMP_TARGET.clone().sub(LAMP_POS);
  for (let i = 0; i < DUST; i++) {
    const t = 0.15 + Math.random() * 0.75, r = Math.tan(0.42) * beamLen * t * 0.7 * Math.sqrt(Math.random()), a = Math.random() * Math.PI * 2;
    const p = LAMP_POS.clone().addScaledVector(dir, t);
    dustSeed.push({ x: p.x + Math.cos(a) * r, y: p.y, z: p.z + Math.sin(a) * r, ph: Math.random() * 100, sp: 0.2 + Math.random() * 0.5 });
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({ size: 0.004, map: dotTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe4c0, opacity: 0 });
  scene.add(new THREE.Points(dustGeo, dustMat));

  // ---- ekran HTML ----
  let screenPower = 0, screenPowerTarget = 0, desktopReady = false;
  const os = createOS({
    onPower: (on) => { screenPowerTarget = on ? 1 : 0; },
    onReady: () => {
      desktopReady = true; skipBtn.hidden = true;
      if (CONFIG.camera.showHint && !focused) { hint.textContent = matchMedia('(hover: none)').matches ? 'Dotknij ekranu, aby przybliżyć' : CONFIG.camera.focusOn === 'click' ? 'Kliknij ekran, aby przybliżyć' : 'Najedź kursorem na ekran, aby przybliżyć'; hint.classList.add('show'); setTimeout(() => hint.classList.remove('show'), 7000); }
    },
  });
  // Scena CSS jest w jednostkach 1000x większych (milimetry zamiast metrów) – przy metrach liczby w CSS
  // są tak skrajne, że przeglądarka źle wykrywa kliknięcia przy krawędziach ekranu.
  const CSS_K = 1000;
  const cssCamera = new THREE.PerspectiveCamera();
  const screenObj = new CSS3DObject(os.el);
  screenObj.scale.setScalar((SCR_W / SCREEN_W) * CSS_K);
  screenObj.position.set(0, SCR_Y, SCR_Z).multiplyScalar(CSS_K);
  cssScene.add(screenObj);

  // ---- kamera ----
  const fovT = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  function overviewPose() {
    const d = Math.max(0.34 / fovT(), 0.42 / (fovT() * camera.aspect), 0.95);
    return { pos: new THREE.Vector3(0, 0.25 + d * 0.2, d), look: new THREE.Vector3(0, 0.22, 0) };
  }
  function focusPose() {
    const m = 1.07, d = Math.max((SCR_H * m) / 2 / fovT(), (SCR_W * m) / 2 / (fovT() * camera.aspect));
    return { pos: new THREE.Vector3(0, SCR_Y, SCR_Z + d), look: new THREE.Vector3(0, SCR_Y, SCR_Z) };
  }
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
  {
    const o = overviewPose();
    if (SKIP) { camPos.copy(o.pos); camLook.copy(o.look); }
    else { camPos.copy(o.pos).multiplyScalar(1.35).add(new THREE.Vector3(0, 0.15, 0)); camLook.copy(o.look); }
  }
  let focused = false, camRate = SKIP ? 3 : 0.45;
  const mouseN = new THREE.Vector2();
  addEventListener('pointermove', (e) => { mouseN.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); });

  function setFocus(on) {
    if (focused === on) return;
    focused = on; camRate = 3.2;
    hint.classList.remove('show');
    document.body.classList.toggle('focused', on);
  }
  let leaveTimer = 0;
  const screenEl = os.el;
  screenEl.addEventListener('pointerenter', (e) => { clearTimeout(leaveTimer); if (e.pointerType === 'mouse' && CONFIG.camera.focusOn === 'hover' && lampStarted) setFocus(true); });
  screenEl.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && CONFIG.camera.focusOn === 'hover') leaveTimer = setTimeout(() => setFocus(false), 260); });
  screenEl.addEventListener('pointerdown', () => { if (lampStarted) setFocus(true); });
  cssRenderer.domElement.addEventListener('pointerdown', (e) => { if (!screenEl.contains(e.target)) setFocus(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setFocus(false); });

  // ---- intro ----
  let lampStarted = false, lampT0 = 0, lampLevel = 0;
  const FLICKER = [[0, 0], [0.05, 0.85], [0.1, 0.05], [0.2, 0.65], [0.26, 0.12], [0.33, 0], [0.52, 1]];
  const flicker = CONFIG.intro.lampFlicker && !REDUCED;
  function lampAt(t) {
    if (!lampStarted) return 0;
    if (!flicker) return Math.min(1, t / 0.35);
    let v = 0; for (const [kt, kv] of FLICKER) if (t >= kt) v = kv;
    return v;
  }
  const timers = [];
  function startLamp() { if (lampStarted) return; lampStarted = true; lampT0 = performance.now() / 1000; camRate = Math.max(camRate, 0.45); }
  function skipIntro() {
    timers.forEach(clearTimeout);
    if (!lampStarted) { lampStarted = true; lampT0 = performance.now() / 1000 - 10; }
    else lampT0 = Math.min(lampT0, performance.now() / 1000 - 10);
    camRate = 2.5;
    os.skip();
  }
  skipBtn.addEventListener('click', skipIntro);

  // ---- rozmiar okna ----
  function resize() {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
    cssRenderer.setSize(innerWidth, innerHeight);
  }
  resize(); addEventListener('resize', resize);

  // ---- pętla ----
  const clock = new THREE.Clock();
  let first = true;
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05), now = performance.now() / 1000, time = clock.elapsedTime;

    // lampa
    lampLevel = lampAt(now - lampT0);
    lamp.intensity = LAMP_MAX * lampLevel;
    hemi.intensity = 0.16 * lampLevel;
    beamMat.uniforms.uOpacity.value = 0.11 * lampLevel;
    dustMat.opacity = 0.55 * lampLevel;
    glassMat.uniforms.uLamp.value = lampLevel;

    // ekran
    screenPower += (screenPowerTarget - screenPower) * (1 - Math.exp(-6 * dt));
    glassMat.uniforms.uPower.value = screenPower;
    screenLight.intensity = 0.09 * screenPower * (0.94 + 0.06 * Math.sin(time * 52) * Math.sin(time * 3.1));
    ledMat.emissiveIntensity = screenPowerTarget ? 2.2 : 0;
    ledMat.color.setHex(screenPowerTarget ? 0x2bd45a : 0x1a3a1a);

    // kurz
    for (let i = 0; i < DUST; i++) {
      const s = dustSeed[i];
      dustPos[i * 3] = s.x + Math.sin(time * s.sp + s.ph) * 0.03;
      dustPos[i * 3 + 1] = s.y + Math.sin(time * s.sp * 0.7 + s.ph * 2) * 0.05;
      dustPos[i * 3 + 2] = s.z + Math.cos(time * s.sp * 0.8 + s.ph) * 0.03;
    }
    dustGeo.attributes.position.needsUpdate = true;

    // kamera
    const pose = focused ? focusPose() : overviewPose();
    if (!focused && !REDUCED) pose.pos.add(new THREE.Vector3(mouseN.x * 0.06, -mouseN.y * 0.035, 0));
    const kCam = 1 - Math.exp(-camRate * dt);
    camPos.lerp(pose.pos, kCam); camLook.lerp(pose.look, kCam);
    camera.position.copy(camPos); camera.lookAt(camLook);

    renderer.render(scene, camera);
    cssCamera.fov = camera.fov; cssCamera.aspect = camera.aspect; cssCamera.near = camera.near * CSS_K; cssCamera.far = camera.far * CSS_K;
    cssCamera.updateProjectionMatrix();
    cssCamera.position.copy(camera.position).multiplyScalar(CSS_K); cssCamera.quaternion.copy(camera.quaternion);
    cssCamera.updateMatrixWorld();
    cssRenderer.render(cssScene, cssCamera);

    if (first) {   // scena gotowa – startujemy intro dopiero teraz, więc ładowanie "chowa się" w ciemności
      first = false;
      if (SKIP) skipIntro();
      else {
        timers.push(setTimeout(startLamp, CONFIG.intro.darknessBefore));
        timers.push(setTimeout(() => os.powerOn(), CONFIG.intro.darknessBefore + CONFIG.intro.monitorOnAfter));
        timers.push(setTimeout(() => { if (!desktopReady) skipBtn.classList.add('show'); }, 800));
      }
    }
  });

  // ------------------------------------------------------------ pomocnicze
  function roundedRect(s, w, h, r, cx = 0, cy = 0) {
    const x = cx - w / 2, y = cy - h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function woodTexture() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#4a3222'; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 260; i++) {
      const y = Math.random() * c.height, a = Math.random() * 0.18;
      g.strokeStyle = Math.random() < 0.5 ? `rgba(20,10,4,${a})` : `rgba(140,96,60,${a * 0.7})`;
      g.lineWidth = 0.5 + Math.random() * 2.5;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= c.width; x += 64) g.lineTo(x, y + Math.sin(x * 0.004 + i) * 6);
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }
  function badgeTexture() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 84;
    const g = c.getContext('2d');
    g.fillStyle = '#c9c1ab'; g.fillRect(0, 0, 512, 84);
    g.fillStyle = '#4c4840'; g.font = 'bold 52px Arial, sans-serif'; g.textBaseline = 'middle';
    g.fillText('PV-1500', 14, 44);
    g.font = '30px Arial, sans-serif'; g.fillText('COLOR', 300, 46);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }
  function dotTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  }
}
