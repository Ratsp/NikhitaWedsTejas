/* Real-time 3D illustrations for the event cards (three.js).
   Each card's .ev-art gets a canvas; the inline SVG stays as the fallback
   when WebGL or the CDN is unavailable. Loops run only while a card is on screen. */
(async () => {
  const hosts = [...document.querySelectorAll(".ev-art[data-3d]")];
  if (!hosts.length) return;
  let THREE, RoomEnvironment;
  try {
    THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/+esm");
    ({ RoomEnvironment } = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js/+esm"));
  } catch { return; }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;
  const V = (x, y) => new THREE.Vector2(x, y);

  const metal = (color, roughness = 0.25) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });
  const matte = (color, roughness = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });
  const lathe = (pts, seg = 72) => new THREE.LatheGeometry(pts.map(([x, y]) => V(x, y)), seg);
  const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
  const rot = (m, x = 0, y = 0, z = 0) => { m.rotation.set(x, y, z); return m; };

  // soft contact shadow so objects sit on the card instead of floating
  function shadow(r, opacity = 0.35) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, `rgba(30,15,8,${opacity})`); grd.addColorStop(1, "rgba(30,15,8,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    const m = mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.002; return m;
  }

  /* ---------- साखरपुडा: interlocked rings, solitaire ---------- */
  function rings() {
    const root = new THREE.Group(), g = new THREE.Group();
    const a = mesh(new THREE.TorusGeometry(0.62, 0.085, 40, 120), metal(0xf0c06a, 0.16), -0.32, 0, 0);
    a.rotation.x = 1.15;                      // tilted through b: the two links interlock
    const b = new THREE.Group(); b.position.x = 0.32;
    b.add(mesh(new THREE.TorusGeometry(0.62, 0.07, 40, 120), metal(0xf6dcae, 0.14)));
    const seat = mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.12, 6), metal(0xf6dcae, 0.14), 0, 0.71, 0);
    const gem = mesh(lathe([[0, -0.15], [0.17, 0.02], [0.12, 0.08], [0, 0.09]], 8),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0, clearcoat: 1, ior: 2.4, flatShading: true, envMapIntensity: 2.5 }), 0, 0.9, 0);
    b.add(seat, gem);
    g.add(a, b); g.position.y = 0.78; root.add(g, shadow(1.3));
    // velvet cushion
    const cushion = mesh(new THREE.SphereGeometry(1, 64, 32), matte(0x6a0d1f, 1), 0, 0.06, 0);
    cushion.scale.set(1.1, 0.3, 0.62); root.add(cushion);
    return { root, cam: [0, 1.15, 4.6], look: [0, 0.75, 0], tick(t) {
      g.rotation.y = Math.sin(t * 0.45) * 0.55;
      g.position.y = 0.8 + Math.sin(t * 1.1) * 0.035;
      gem.rotation.y = t * 0.8;
    } };
  }

  const builders = { rings };

  function mount(host) {
    const canvas = document.createElement("canvas");
    canvas.className = "ill3d";
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" }); }
    catch { return; }                                           // no WebGL: keep the SVG
    host.appendChild(canvas);
    host.classList.add("is-3d");
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
    const key = new THREE.DirectionalLight(0xfff1d6, 1.6); key.position.set(3, 5, 4);
    scene.add(key, new THREE.HemisphereLight(0xfff6e6, 0x5a3020, 0.5));
    const { root, cam, look, tick } = builders[host.dataset["3d"]]();
    scene.add(root);
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(...cam); camera.lookAt(...look);

    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    const clock = new THREE.Clock();
    const frame = () => { tick(clock.getElapsedTime()); renderer.render(scene, camera); };
    resize(); frame();
    new ResizeObserver(() => { resize(); frame(); }).observe(host);
    if (reduce) return;                                         // reduced motion: one still frame
    new IntersectionObserver(([e]) => renderer.setAnimationLoop(e.isIntersecting ? frame : null)).observe(host);
  }

  // build each scene only when its card is about to scroll in
  const lazy = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { lazy.unobserve(e.target); mount(e.target); }
  }), { rootMargin: "300px 0px" });
  hosts.forEach((h) => lazy.observe(h));
})();
