/* =========================================================
   THREE.JS + GLSL SHADER 3D CYBERSECURITY ENGINE
   1. Hero Interactive 3D Holographic Cyber Vault + Shield
   2. 3D Global Cyber Threat Radar Globe (Live Attack Arcs)
   ========================================================= */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const THEME_HEX = {
  acid: 0xc8ff00,
  phosphor: 0x00f5a0,
  laser: 0xff2e4c,
  cobalt: 0x3b82f6,
};

function getCurrentAccentHex() {
  const t = document.documentElement.dataset.theme || "acid";
  return THEME_HEX[t] || 0xc8ff00;
}

/* =========================================================
   GLSL SHADERS FOR HOLOGRAPHIC ENERGY SHIELD (FRESNEL + RIPPLE)
   ========================================================= */
const SHIELD_VERT = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SHIELD_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uHitColor;
  uniform float uTime;
  uniform vec3 uHitPoint;
  uniform float uHitAge;
  uniform float uFirewall;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    float fresnel = pow(1.0 - max(dot(vNormalWorld, vViewDir), 0.0), 2.8);
    float scan = sin(vLocalPos.y * 28.0 - uTime * 3.2) * 0.5 + 0.5;
    float grid = smoothstep(0.92, 1.0, scan) * 0.16;

    // Shockwave ripple expanding from impact point on sphere
    float dist = distance(vLocalPos, normalize(uHitPoint));
    float waveRadius = uHitAge * 2.2;
    float ring = exp(-pow((dist - waveRadius) * 14.0, 2.0)) * max(0.0, 1.0 - uHitAge * 0.9);
    float flash = exp(-dist * 5.0) * max(0.0, 1.0 - uHitAge * 2.2);

    vec3 baseCol = mix(uColor, uHitColor, clamp(ring * 1.4 + flash, 0.0, 1.0));
    float alpha = (fresnel * 0.62 + grid) * (0.35 + 0.65 * uFirewall) + ring * 0.85 + flash * 0.6;
    gl_FragColor = vec4(baseCol, clamp(alpha, 0.0, 0.95));
  }
`;

/* =========================================================
   1. HERO 3D HOLOGRAPHIC CYBER VAULT
   ========================================================= */
export function initCyberVault({ canvas, sfx, onStats }) {
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.6, 6.9);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.rotateSpeed = 0.65;

  // Lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambient);

  const keyLight = new THREE.PointLight(getCurrentAccentHex(), 18, 24);
  keyLight.position.set(4.5, 4.2, 5);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x38bdf8, 12, 22);
  rimLight.position.set(-5, -3, -4);
  scene.add(rimLight);

  // Master vault group (positioned slightly right on desktop)
  const vaultRoot = new THREE.Group();
  scene.add(vaultRoot);

  // 1) Inner Glowing Cryptographic Core (SHA-256 Octahedron)
  const coreGeo = new THREE.OctahedronGeometry(0.88, 1);
  const coreMat = new THREE.MeshStandardMaterial({
    color: getCurrentAccentHex(),
    emissive: getCurrentAccentHex(),
    emissiveIntensity: 0.72,
    roughness: 0.2,
    metalness: 0.85,
    flatShading: true,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  vaultRoot.add(coreMesh);

  const coreWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.06, 0)),
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 })
  );
  coreMesh.add(coreWire);

  // 2) 8 Explodable Armor Vault Segments (Octants around the core)
  const segments = [];
  const segDirs = [
    [1, 1, 1], [-1, 1, 1], [1, -1, 1], [-1, -1, 1],
    [1, 1, -1], [-1, 1, -1], [1, -1, -1], [-1, -1, -1],
  ];

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x10131d,
    emissive: getCurrentAccentHex(),
    emissiveIntensity: 0.08,
    metalness: 0.9,
    roughness: 0.24,
  });
  const armorEdgeMat = new THREE.LineBasicMaterial({
    color: getCurrentAccentHex(),
    transparent: true,
    opacity: 0.72,
  });

  const segGeo = new THREE.BoxGeometry(0.76, 0.76, 0.76);
  const segEdgesGeo = new THREE.EdgesGeometry(segGeo);

  segDirs.forEach(([sx, sy, sz]) => {
    const dir = new THREE.Vector3(sx, sy, sz).normalize();
    const grp = new THREE.Group();
    const box = new THREE.Mesh(segGeo, armorMat);
    const edges = new THREE.LineSegments(segEdgesGeo, armorEdgeMat);
    grp.add(box, edges);

    const restPos = dir.clone().multiplyScalar(0.95);
    const explodePos = dir.clone().multiplyScalar(2.05);
    grp.position.copy(restPos);
    vaultRoot.add(grp);
    segments.push({ grp, restPos, explodePos, dir });
  });

  // 3) Counter-rotating Gyroscopic Security Rings
  const ringMat1 = new THREE.MeshBasicMaterial({
    color: getCurrentAccentHex(),
    transparent: true,
    opacity: 0.55,
  });
  const ringMat2 = new THREE.MeshBasicMaterial({
    color: 0xf4f4f0,
    transparent: true,
    opacity: 0.25,
  });

  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.016, 12, 96), ringMat1);
  ring1.rotation.x = Math.PI * 0.38;
  vaultRoot.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.012, 12, 96), ringMat2);
  ring2.rotation.y = Math.PI * 0.28;
  ring2.rotation.x = -Math.PI * 0.22;
  vaultRoot.add(ring2);

  const ring3 = new THREE.Mesh(new THREE.TorusGeometry(2.68, 0.008, 8, 64), ringMat1);
  ring3.rotation.z = Math.PI * 0.15;
  vaultRoot.add(ring3);

  // 4) Outer Holographic Energy Shield (Custom GLSL Shader + Geodesic Wireframe)
  const shieldUniforms = {
    uColor: { value: new THREE.Color(getCurrentAccentHex()) },
    uHitColor: { value: new THREE.Color(0xff2e4c) },
    uTime: { value: 0 },
    uHitPoint: { value: new THREE.Vector3(0, 1, 0) },
    uHitAge: { value: 9.0 },
    uFirewall: { value: 1.0 },
  };

  const shieldGeo = new THREE.IcosahedronGeometry(2.52, 4);
  const shieldMat = new THREE.ShaderMaterial({
    uniforms: shieldUniforms,
    vertexShader: SHIELD_VERT,
    fragmentShader: SHIELD_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
  const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
  vaultRoot.add(shieldMesh);

  const shieldWireMat = new THREE.LineBasicMaterial({
    color: getCurrentAccentHex(),
    transparent: true,
    opacity: 0.18,
  });
  const shieldWire = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.54, 2)),
    shieldWireMat
  );
  vaultRoot.add(shieldWire);

  // 5) Floating Orbital Data Particles
  const pCount = 220;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const r = 2.85 + Math.random() * 2.2;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pPos[i * 3 + 1] = r * Math.cos(ph);
    pPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: getCurrentAccentHex(),
    size: 0.045,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
  });
  const starField = new THREE.Points(pGeo, pMat);
  vaultRoot.add(starField);

  // 6) Attack Lasers & Deflection Sparks
  const missiles = [];
  const sparks = [];
  const laserGeo = new THREE.CylinderGeometry(0.018, 0.032, 0.9, 6);
  laserGeo.rotateX(Math.PI / 2);
  const sparkGeo = new THREE.OctahedronGeometry(0.045, 0);

  let isExploded = false;
  let explodeFactor = 0;
  let firewallActive = true;
  let underAttack = false;
  let attackTimer = 0;
  let blockedCount = 0;
  let rootUnlocked = false;

  function spawnMissile() {
    const dir = new THREE.Vector3(
      (Math.random() - 0.5) * 2,
      (Math.random() - 0.5) * 1.4,
      (Math.random() - 0.5) * 2
    ).normalize();
    const startPos = dir.clone().multiplyScalar(8.5);
    const mat = new THREE.MeshBasicMaterial({ color: 0xff2e4c });
    const mesh = new THREE.Mesh(laserGeo, mat);
    mesh.position.copy(startPos);
    mesh.lookAt(0, 0, 0);
    vaultRoot.add(mesh);
    missiles.push({ mesh, dir, dist: 8.5, speed: 0.24 + Math.random() * 0.12 });
    if (sfx) sfx.playLaser();
  }

  function spawnSparks(localPos) {
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(
        sparkGeo,
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff2e4c : getCurrentAccentHex(), transparent: true, opacity: 1 })
      );
      m.position.copy(localPos);
      const vel = localPos.clone().normalize().add(
        new THREE.Vector3((Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.6)
      ).multiplyScalar(0.09);
      vaultRoot.add(m);
      sparks.push({ mesh: m, vel, life: 1.0 });
    }
  }

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    // Frame the full 3D Holographic Vault cleanly inside the viewport on desktop & mobile
    if (w > 980) {
      vaultRoot.position.set(2.15, 0.08, 0);
      controls.target.set(0.75, 0.05, 0);
      camera.position.set(0, 0.55, 8.4);
    } else {
      vaultRoot.position.set(0, 0.35, 0);
      controls.target.set(0, 0.2, 0);
      camera.position.set(0, 0.4, 9.8);
    }
  }
  resize();
  window.addEventListener("resize", resize);

  // Animation loop + FPS tracking
  let last = performance.now();
  let fCount = 0;
  let fTime = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - last) / 1000);
    const rawDt = Math.max(1, now - last);
    last = now;

    fCount++;
    fTime += rawDt;
    if (fTime >= 350) {
      const fps = Math.min(120, Math.round((fCount * 1000) / fTime));
      if (onStats) onStats({ fps, blockedCount });
      fCount = 0;
      fTime = 0;
    }

    shieldUniforms.uTime.value += dt;
    shieldUniforms.uHitAge.value += dt * 1.35;
    shieldUniforms.uFirewall.value += ((firewallActive ? 1 : 0) - shieldUniforms.uFirewall.value) * 0.1;

    // Smooth Explode animation
    const targetExp = isExploded ? 1 : 0;
    explodeFactor += (targetExp - explodeFactor) * 0.085;
    segments.forEach((s, idx) => {
      s.grp.position.lerpVectors(s.restPos, s.explodePos, explodeFactor);
      s.grp.rotation.x = explodeFactor * 0.45 * (idx % 2 ? 1 : -1);
      s.grp.rotation.y = explodeFactor * 0.55 * (idx % 3 ? 1 : -1);
    });

    // Core & rings continuous rotation
    const speedBoost = rootUnlocked ? 2.4 : (isExploded ? 1.8 : 1.0);
    coreMesh.rotation.y += dt * 0.85 * speedBoost;
    coreMesh.rotation.x += dt * 0.55 * speedBoost;
    const pulse = 1 + Math.sin(now * 0.004) * 0.07 + explodeFactor * 0.25;
    coreMesh.scale.setScalar(pulse);

    ring1.rotation.z += dt * 0.42 * speedBoost;
    ring1.rotation.y += dt * 0.22;
    ring2.rotation.z -= dt * 0.34 * speedBoost;
    ring2.rotation.x += dt * 0.18;
    ring3.rotation.y -= dt * 0.28;
    shieldWire.rotation.y += dt * 0.09;
    starField.rotation.y -= dt * 0.05;

    // Attack waves
    if (underAttack) {
      attackTimer += dt;
      if (attackTimer > 0.26) {
        attackTimer = 0;
        spawnMissile();
      }
    }

    // Update attack missiles
    const hitRadius = firewallActive ? 2.52 : 1.15;
    for (let i = missiles.length - 1; i >= 0; i--) {
      const m = missiles[i];
      m.dist -= m.speed;
      m.mesh.position.copy(m.dir).multiplyScalar(m.dist);
      if (m.dist <= hitRadius) {
        const impact = m.dir.clone().multiplyScalar(hitRadius);
        shieldUniforms.uHitPoint.value.copy(m.dir);
        shieldUniforms.uHitAge.value = 0.0;
        spawnSparks(impact);
        if (sfx) sfx.playShieldHit();
        blockedCount++;
        vaultRoot.remove(m.mesh);
        m.mesh.material.dispose();
        missiles.splice(i, 1);
      }
    }

    // Update sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.mesh.position.add(sp.vel);
      sp.life -= dt * 2.2;
      sp.mesh.material.opacity = Math.max(0, sp.life);
      sp.mesh.scale.setScalar(Math.max(0.01, sp.life));
      if (sp.life <= 0) {
        vaultRoot.remove(sp.mesh);
        sp.mesh.material.dispose();
        sparks.splice(i, 1);
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  return {
    setTheme(themeName) {
      const hex = THEME_HEX[themeName] || 0xc8ff00;
      keyLight.color.setHex(hex);
      coreMat.color.setHex(hex);
      coreMat.emissive.setHex(hex);
      armorMat.emissive.setHex(hex);
      armorEdgeMat.color.setHex(hex);
      ringMat1.color.setHex(hex);
      shieldWireMat.color.setHex(hex);
      pMat.color.setHex(hex);
      shieldUniforms.uColor.value.setHex(hex);
    },
    toggleExplode(forceState) {
      isExploded = typeof forceState === "boolean" ? forceState : !isExploded;
      if (sfx) sfx.playExplode(isExploded);
      return isExploded;
    },
    toggleAttack(forceState) {
      underAttack = typeof forceState === "boolean" ? forceState : !underAttack;
      if (underAttack) spawnMissile();
      return underAttack;
    },
    burstAttack(count = 5) {
      for (let i = 0; i < count; i++) {
        setTimeout(() => spawnMissile(), i * 110);
      }
    },
    toggleFirewall() {
      firewallActive = !firewallActive;
      shieldWire.visible = firewallActive;
      return firewallActive;
    },
    triggerRootUnlock() {
      rootUnlocked = true;
      isExploded = true;
      underAttack = false;
      coreMat.emissiveIntensity = 1.65;
      if (sfx) sfx.playRootUnlocked();
    },
  };
}

/* =========================================================
   2. 3D GLOBAL CYBER THREAT RADAR GLOBE
   ========================================================= */
const CITIES = [
  { name: "Tashkent, UZ", lat: 41.31, lon: 69.28, home: true },
  { name: "Frankfurt, DE", lat: 50.11, lon: 8.68 },
  { name: "London, UK", lat: 51.51, lon: -0.13 },
  { name: "New York, US", lat: 40.71, lon: -74.01 },
  { name: "San Francisco, US", lat: 37.77, lon: -122.42 },
  { name: "Tokyo, JP", lat: 35.68, lon: 139.69 },
  { name: "Singapore, SG", lat: 1.35, lon: 103.82 },
  { name: "Seoul, KR", lat: 37.57, lon: 126.98 },
  { name: "Sydney, AU", lat: -33.87, lon: 151.21 },
  { name: "Sao Paulo, BR", lat: -23.55, lon: -46.63 },
  { name: "Dubai, AE", lat: 25.2, lon: 55.27 },
  { name: "Amsterdam, NL", lat: 52.37, lon: 4.9 },
];

const ATTACK_TYPES = [
  { id: "ddos", label: "DDoS", color: 0xff2e4c, hex: "#ff2e4c", port: "443/UDP" },
  { id: "ssh", label: "SSH Brute", color: 0xfbbf24, hex: "#fbbf24", port: "22/TCP" },
  { id: "sqli", label: "SQLi / Web", color: 0x38bdf8, hex: "#38bdf8", port: "80/HTTP" },
  { id: "zeroday", label: "Zero-Day", color: 0xd946ef, hex: "#d946ef", port: "8443/TLS" },
];

// Simplified approximate landmass bounding boxes for dotted Earth continents
const LAND_BOXES = [
  // North America
  [15, 70, -165, -55], [25, 55, -130, -60],
  // South America
  [-55, 12, -82, -34], [-35, 5, -75, -36],
  // Europe
  [36, 70, -10, 42], [45, 62, 0, 35],
  // Africa
  [-35, 36, -17, 51], [-20, 20, -10, 40],
  // Asia + Central Asia
  [8, 72, 42, 145], [20, 55, 55, 135], [35, 48, 55, 85],
  // Australia
  [-40, -10, 113, 154],
  // Greenland / UK / Japan
  [60, 82, -55, -18], [30, 45, 129, 146],
];

function isApproxLand(lat, lon) {
  for (let i = 0; i < LAND_BOXES.length; i++) {
    const [la1, la2, lo1, lo2] = LAND_BOXES[i];
    if (lat >= la1 && lat <= la2 && lon >= lo1 && lon <= lo2) {
      // Organic noise breakup for natural coastline silhouette
      const n = Math.sin(lat * 0.23 + lon * 0.14) * Math.cos(lon * 0.19 - lat * 0.11);
      if (n > -0.35) return true;
    }
  }
  return false;
}

function latLonToVec3(lat, lon, r) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

export function initThreatGlobe({ canvas, onThreatLog }) {
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 1.35, 5.4);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.75;

  const globeGroup = new THREE.Group();
  // Rotate initial view toward Central Asia / Europe
  globeGroup.rotation.y = -2.2;
  scene.add(globeGroup);

  const R = 1.95;

  // Dark translucent core sphere
  const earthCore = new THREE.Mesh(
    new THREE.SphereGeometry(R * 0.985, 36, 36),
    new THREE.MeshBasicMaterial({ color: 0x05070d, transparent: true, opacity: 0.92 })
  );
  globeGroup.add(earthCore);

  // Subtle lat/lon wireframe grid
  const gridWireMat = new THREE.MeshBasicMaterial({
    color: getCurrentAccentHex(),
    wireframe: true,
    transparent: true,
    opacity: 0.08,
  });
  const earthWire = new THREE.Mesh(new THREE.SphereGeometry(R * 0.992, 24, 18), gridWireMat);
  globeGroup.add(earthWire);

  // Dotted Landmass Points (Fibonacci sphere filtered by approximate continents)
  const landCoords = [];
  const totalSamples = 2400;
  const gAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < totalSamples; i++) {
    const y = 1 - (i / (totalSamples - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = gAngle * i;
    const x = Math.cos(th) * rad;
    const z = Math.sin(th) * rad;
    const lat = Math.asin(y) * (180 / Math.PI);
    const lon = Math.atan2(z, -x) * (180 / Math.PI) - 180;
    const normLon = ((lon + 540) % 360) - 180;
    if (isApproxLand(lat, normLon)) {
      const v = latLonToVec3(lat, normLon, R);
      landCoords.push(v.x, v.y, v.z);
    }
  }
  const landGeo = new THREE.BufferGeometry();
  landGeo.setAttribute("position", new THREE.Float32BufferAttribute(landCoords, 3));
  const landMat = new THREE.PointsMaterial({
    color: getCurrentAccentHex(),
    size: 0.036,
    transparent: true,
    opacity: 0.85,
  });
  globeGroup.add(new THREE.Points(landGeo, landMat));

  // City Nodes & Tashkent Home Beacon
  const homeRingGeo = new THREE.RingGeometry(0.05, 0.095, 24);
  const homeRingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  let homeBeacon = null;

  CITIES.forEach((c) => {
    const pos = latLonToVec3(c.lat, c.lon, R * 1.008);
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(c.home ? 0.048 : 0.028, 10, 10),
      new THREE.MeshBasicMaterial({ color: c.home ? 0xffffff : getCurrentAccentHex() })
    );
    dot.position.copy(pos);
    globeGroup.add(dot);

    if (c.home) {
      homeBeacon = new THREE.Mesh(homeRingGeo, homeRingMat);
      homeBeacon.position.copy(pos.clone().multiplyScalar(1.01));
      homeBeacon.lookAt(pos.clone().multiplyScalar(2));
      globeGroup.add(homeBeacon);
    }
  });

  // Animated 3D Bezier Threat Arcs
  const arcs = [];
  let activeFilter = "all";
  let paused = false;

  function spawnArc() {
    const pool = activeFilter === "all" ? ATTACK_TYPES : ATTACK_TYPES.filter((a) => a.id === activeFilter);
    const atk = pool[Math.floor(Math.random() * pool.length)] || ATTACK_TYPES[0];

    const srcIdx = Math.floor(Math.random() * CITIES.length);
    let dstIdx = Math.floor(Math.random() * CITIES.length);
    if (dstIdx === srcIdx) dstIdx = (dstIdx + 1) % CITIES.length;

    const src = CITIES[srcIdx];
    const dst = CITIES[dstIdx];

    const p0 = latLonToVec3(src.lat, src.lon, R * 1.01);
    const p2 = latLonToVec3(dst.lat, dst.lon, R * 1.01);
    const mid = p0.clone().add(p2).multiplyScalar(0.5);
    const dist = p0.distanceTo(p2);
    mid.normalize().multiplyScalar(R + 0.35 + dist * 0.28);

    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
    const pts = curve.getPoints(44);
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    geo.setDrawRange(0, 2);

    const mat = new THREE.LineBasicMaterial({
      color: atk.color,
      transparent: true,
      opacity: 0.92,
    });
    const line = new THREE.Line(geo, mat);
    globeGroup.add(line);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    head.position.copy(p0);
    globeGroup.add(head);

    arcs.push({ line, head, curve, ptsCount: pts.length, progress: 0, speed: 0.015 + Math.random() * 0.014 });

    if (onThreatLog) {
      onThreatLog({
        type: atk.label,
        id: atk.id,
        hex: atk.hex,
        port: atk.port,
        src: src.name,
        dst: dst.name,
      });
    }
  }

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  // Seed initial arcs so globe looks alive immediately
  for (let i = 0; i < 4; i++) spawnArc();

  let spawnAcc = 0;
  let last = performance.now();

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (homeBeacon) {
      const s = 1 + ((now * 0.002) % 1.4);
      homeBeacon.scale.setScalar(s);
      homeRingMat.opacity = Math.max(0, 1 - (s - 1) / 1.4);
    }

    if (!paused) {
      spawnAcc += dt;
      if (spawnAcc > 0.72 && arcs.length < 14) {
        spawnAcc = 0;
        spawnArc();
      }

      for (let i = arcs.length - 1; i >= 0; i--) {
        const a = arcs[i];
        a.progress += a.speed;
        if (a.progress <= 1) {
          const count = Math.max(2, Math.floor(a.progress * a.ptsCount));
          a.line.geometry.setDrawRange(0, count);
          a.head.position.copy(a.curve.getPoint(Math.min(1, a.progress)));
        } else {
          a.head.visible = false;
          a.line.material.opacity -= dt * 1.4;
          if (a.line.material.opacity <= 0.02) {
            globeGroup.remove(a.line);
            globeGroup.remove(a.head);
            a.line.geometry.dispose();
            a.line.material.dispose();
            a.head.geometry.dispose();
            a.head.material.dispose();
            arcs.splice(i, 1);
          }
        }
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(tick);

  return {
    setTheme(themeName) {
      const hex = THEME_HEX[themeName] || 0xc8ff00;
      landMat.color.setHex(hex);
      gridWireMat.color.setHex(hex);
    },
    setFilter(f) {
      activeFilter = f;
      spawnArc();
    },
    togglePause() {
      paused = !paused;
      controls.autoRotate = !paused;
      return paused;
    },
  };
}
