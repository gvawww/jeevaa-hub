/* ============================================================
   HIGHWAY / CONTROL ROOM SCENE
   A persistent 3D road runs behind the whole page. A low-poly
   truck drives forward as the page scrolls; warehouse gates
   (career stops) light up as the truck reaches them.
   Built entirely from primitives — no external 3D model files.
   ============================================================ */

(function () {
  const canvas = document.getElementById('scene-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmall = window.innerWidth < 720;

  // ---------- renderer / scene / camera ----------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0e1420, 18, 70);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 3.4, 8);
  camera.lookAt(0, 0.6, -10);

  // ---------- lights ----------
  // Shadows are real-time-costly and this scene renders continuously behind
  // the whole page, so keep them for desktop and skip on small/mobile screens
  // to protect scroll frame rate — materials still look fine without them.
  const useShadows = !isSmall;
  renderer.shadowMap.enabled = useShadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene.add(new THREE.HemisphereLight(0x8fa4ff, 0x0a0d14, 0.65));
  const key = new THREE.DirectionalLight(0xbfd0ff, 1.05);
  key.position.set(-7, 11, 6);
  key.castShadow = useShadows;
  key.shadow.mapSize.set(useShadows ? 1024 : 256, useShadows ? 1024 : 256);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 40;
  key.shadow.camera.left = -12;
  key.shadow.camera.right = 12;
  key.shadow.camera.top = 12;
  key.shadow.camera.bottom = -12;
  key.shadow.bias = -0.0025;
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x6ea8ff, 0.4);
  rim.position.set(6, 4, -6);
  scene.add(rim);

  const amberGlow = new THREE.PointLight(0xff7a29, 2.4, 15);
  amberGlow.position.set(0, 2.2, 6.5);
  scene.add(amberGlow);

  // ---------- helper: soft paint gradient texture ----------
  function gradientTexture(hexTop, hexBottom, w = 32, h = 128) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, hexTop);
    g.addColorStop(1, hexBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // ---------- road ----------
  const ROAD_LEN = 240;
  const roadGeo = new THREE.PlaneGeometry(9, ROAD_LEN, 1, 60);
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x161c28, roughness: 0.95 });
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.z = -ROAD_LEN / 2 + 6;
  road.receiveShadow = useShadows;
  scene.add(road);

  // lane markings
  const laneGroup = new THREE.Group();
  const dashGeo = new THREE.PlaneGeometry(0.18, 1.4);
  const dashMat = new THREE.MeshBasicMaterial({ color: 0x3d5aff });
  const DASH_COUNT = 70;
  for (let i = 0; i < DASH_COUNT; i++) {
    const dash = new THREE.Mesh(dashGeo, dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0, 0.01, 5 - i * 3.2);
    laneGroup.add(dash);
  }
  scene.add(laneGroup);

  // shoulder grid (ground either side, faint)
  const grid = new THREE.GridHelper(240, 60, 0x22314f, 0x161c28);
  grid.position.y = -0.02;
  scene.add(grid);

  // ---------- semi-realistic truck, built entirely from primitives ----------
  function buildTruck() {
    const g = new THREE.Group();

    // materials
    const cabPaint = new THREE.MeshStandardMaterial({
      map: gradientTexture('#8FB4FF', '#2F4BFF'),
      roughness: 0.28, metalness: 0.55,
    });
    const trailerPaint = new THREE.MeshStandardMaterial({
      map: gradientTexture('#F4F6FA', '#C7CCDA'),
      roughness: 0.32, metalness: 0.4,
    });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xdfe4ee, roughness: 0.12, metalness: 1 });
    const darkTrim = new THREE.MeshStandardMaterial({ color: 0x14161d, roughness: 0.55, metalness: 0.4 });
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0x9fd0ff, roughness: 0.06, metalness: 0.2,
      transparent: true, opacity: 0.55, clearcoat: 1, clearcoatRoughness: 0.1,
    });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x0d0e12, roughness: 0.85, metalness: 0.05 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xc9ced9, roughness: 0.2, metalness: 0.9 });
    const headlightMat = new THREE.MeshStandardMaterial({ color: 0xfff2cf, emissive: 0xffdca0, emissiveIntensity: 1.6, roughness: 0.3 });
    const tailMat = new THREE.MeshStandardMaterial({ color: 0xff3b3b, emissive: 0xff2b2b, emissiveIntensity: 1.3, roughness: 0.3 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xff7a29, emissive: 0xff7a29, emissiveIntensity: 0.35, roughness: 0.4 });

    function mesh(geo, mat, x, y, z, cast = true) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      if (cast && useShadows) { m.castShadow = true; m.receiveShadow = true; }
      g.add(m);
      return m;
    }

    // ---- chassis rail (low, connects cab to trailer) ----
    mesh(new THREE.BoxGeometry(1.28, 0.16, 3.7), darkTrim, 0, 0.34, -0.35);

    // ---- CAB ----
    const cabLower = mesh(new THREE.BoxGeometry(1.48, 0.85, 1.35), cabPaint, 0, 0.82, 1.35);
    const cabRoof = mesh(new THREE.BoxGeometry(1.4, 0.42, 1.1), cabPaint, 0, 1.42, 1.5);
    // roof deflector (slanted air fairing)
    const deflector = mesh(new THREE.BoxGeometry(1.36, 0.34, 0.5), cabPaint, 0, 1.78, 1.15);
    deflector.rotation.x = -0.42;
    // hood, sloped down toward the grille
    const hood = mesh(new THREE.BoxGeometry(1.44, 0.62, 0.9), cabPaint, 0, 0.6, 2.15);
    hood.rotation.x = 0.12;
    // grille
    mesh(new THREE.BoxGeometry(1.2, 0.42, 0.08), darkTrim, 0, 0.5, 2.62);
    mesh(new THREE.BoxGeometry(1.32, 0.1, 0.1), chrome, 0, 0.34, 2.64);
    // bumper
    mesh(new THREE.BoxGeometry(1.5, 0.2, 0.22), chrome, 0, 0.2, 2.66);
    // windshield + side glass
    const wind = mesh(new THREE.BoxGeometry(1.28, 0.5, 0.06), glass, 0, 1.28, 1.98, false);
    wind.rotation.x = -0.14;
    mesh(new THREE.BoxGeometry(0.06, 0.42, 0.9), glass, -0.72, 1.1, 1.45, false);
    mesh(new THREE.BoxGeometry(0.06, 0.42, 0.9), glass, 0.72, 1.1, 1.45, false);
    // headlights + turn signals
    [-0.62, 0.62].forEach(x => {
      mesh(new THREE.BoxGeometry(0.22, 0.16, 0.06), headlightMat, x, 0.55, 2.68);
      mesh(new THREE.BoxGeometry(0.1, 0.08, 0.06), stripeMat, x * 1.08, 0.4, 2.68);
    });
    // mirrors
    [-0.78, 0.78].forEach(x => {
      const arm = mesh(new THREE.BoxGeometry(0.05, 0.05, 0.3), darkTrim, x, 1.25, 1.9);
      mesh(new THREE.BoxGeometry(0.08, 0.28, 0.16), darkTrim, x + (x > 0 ? 0.1 : -0.1), 1.2, 1.95);
    });
    // fuel tank + exhaust
    const tank = mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.1, 14), chrome, -0.72, 0.42, 0.4);
    tank.rotation.z = Math.PI / 2;
    const exhaust = mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.7, 10), chrome, 0.78, 1.1, 1.55);
    mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 10), darkTrim, 0.78, 2.0, 1.55);

    // ---- TRAILER / CARGO BOX ----
    const trailer = mesh(new THREE.BoxGeometry(1.56, 1.62, 3.9), trailerPaint, 0, 1.1, -1.7);
    // rear door seam
    mesh(new THREE.BoxGeometry(1.58, 1.62, 0.03), darkTrim, 0, 1.1, -3.66);
    // reflective route stripe wrapping the trailer
    mesh(new THREE.BoxGeometry(1.59, 0.14, 3.9), stripeMat, 0, 0.62, -1.7);
    // underride guard
    mesh(new THREE.BoxGeometry(1.4, 0.14, 0.1), darkTrim, 0, 0.28, -3.55);
    // tail lights
    [-0.68, 0.68].forEach(x => {
      mesh(new THREE.BoxGeometry(0.14, 0.34, 0.05), tailMat, x, 1.0, -3.67);
    });
    // mud flaps behind rear wheels
    [-0.78, 0.78].forEach(x => {
      mesh(new THREE.BoxGeometry(0.32, 0.36, 0.04), darkTrim, x, 0.26, -3.05);
    });

    // ---- WHEELS (tire + chrome rim per position) ----
    const wheelPositions = [
      [-0.86, 0.36, 1.3], [0.86, 0.36, 1.3],     // front steer axle
      [-0.86, 0.36, -0.35], [0.86, 0.36, -0.35], // drive axle
      [-0.86, 0.36, -2.55], [0.86, 0.36, -2.55], // trailer axle 1
      [-0.86, 0.36, -3.15], [0.86, 0.36, -3.15], // trailer axle 2
    ];
    const tireGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.32, 18);
    const rimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.34, 12);
    wheelPositions.forEach(([x, y, z]) => {
      const tire = mesh(tireGeo, tireMat, x, y, z);
      tire.rotation.z = Math.PI / 2;
      const rimM = mesh(rimGeo, rimMat, x, y, z);
      rimM.rotation.z = Math.PI / 2;
      // fender arch
      mesh(new THREE.BoxGeometry(0.1, 0.16, 0.5), darkTrim, x > 0 ? 0.95 : -0.95, 0.72, z, false);
    });

    // soft contact shadow blob (fake AO under the truck)
    const blobTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const ctx = c.getContext('2d');
      const grd = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
      grd.addColorStop(0, 'rgba(0,0,0,0.45)');
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grd; ctx.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    const blob = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 5.6),
      new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })
    );
    blob.rotation.x = -Math.PI / 2;
    blob.position.set(0, 0.015, -0.9);
    g.add(blob);

    g.scale.set(0.82, 0.82, 0.82);
    g.position.set(0.9, 0, 5.5);
    return g;
  }
  const truck = buildTruck();
  scene.add(truck);

  // ---------- warehouse gates (career stops) ----------
  const gateData = [
    { label: 'DATA ENGINEER', z: -18 },
    { label: 'BA / DESIGNER', z: -46 },
    { label: 'SUPPLY CHAIN', z: -74 },
    { label: 'ASSOC. PM', z: -102 },
  ];
  const gates = [];
  gateData.forEach(({ label, z }, i) => {
    const gGroup = new THREE.Group();
    const postMat = new THREE.MeshStandardMaterial({ color: 0x232b3f, roughness: 0.8 });
    const beamMat = new THREE.MeshStandardMaterial({ color: 0x232b3f, roughness: 0.8, emissive: 0x000000 });

    [-4.6, 4.6].forEach(x => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5, 0.35), postMat);
      post.position.set(x, 2.5, z);
      gGroup.add(post);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.4, 0.4), beamMat);
    beam.position.set(0, 5, z);
    gGroup.add(beam);

    const glowGeo = new THREE.PlaneGeometry(9.5, 0.4);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xff7a29, transparent: true, opacity: 0 });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.set(0, 5, z + 0.25);
    gGroup.add(glow);

    scene.add(gGroup);
    gates.push({ mesh: gGroup, glow, beamMat, z, label, lit: false });
  });

  // ---------- resize ----------
  function onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  // ---------- scroll-driven state ----------
  let targetZ = 5.5;
  let currentZ = 5.5;
  const DRIVE_DEPTH = 118; // total forward travel across full page scroll

  function getScrollProgress() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    return max > 0 ? Math.min(window.scrollY / max, 1) : 0;
  }

  function updateFromScroll() {
    const p = getScrollProgress();
    targetZ = 5.5 - p * DRIVE_DEPTH;
    window.__driveProgress = p;
  }
  window.addEventListener('scroll', updateFromScroll, { passive: true });
  updateFromScroll();

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();

    // smooth follow
    currentZ += (targetZ - currentZ) * (reduceMotion ? 1 : 0.06);
    truck.position.z = currentZ;

    // gentle bob + sway
    const t = clock.elapsedTime;
    truck.position.y = Math.sin(t * 3) * 0.02;
    truck.rotation.z = Math.sin(t * 1.6) * 0.015;

    // camera chases the truck
    camera.position.z = truck.position.z + 8;
    camera.position.y = 3.4 + Math.sin(t * 2) * 0.03;
    camera.lookAt(truck.position.x * 0.4, 0.6, truck.position.z - 10);

    // lane dashes stream past
    laneGroup.children.forEach(dash => {
      dash.position.z = ((dash.position.z + 2000) % (DASH_COUNT * 3.2)) - DASH_COUNT * 3.2 / 2 + truck.position.z + 5.5 - 5.5;
    });

    // gate lighting based on proximity to truck
    gates.forEach(g => {
      const dist = truck.position.z - g.z;
      const shouldLight = dist > -6 && dist < 40;
      const targetOpacity = shouldLight ? 0.9 : 0;
      g.glow.material.opacity += (targetOpacity - g.glow.material.opacity) * 0.08;
      const emissiveTarget = shouldLight ? 0.6 : 0;
      g.beamMat.emissive.setHex(0xff7a29);
      g.beamMat.emissiveIntensity += (emissiveTarget - g.beamMat.emissiveIntensity) * 0.08;
    });

    amberGlow.position.z = truck.position.z + 3;

    renderer.render(scene, camera);
  }
  animate();

  // ---------- expose progress + gate reach events for HUD ----------
  window.__sceneGates = gates;
})();
