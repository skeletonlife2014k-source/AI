/**
 * AetherMind — neural-core.js
 * Three.js 3D Neural Network Visualization
 * The living, breathing consciousness at the heart of AetherMind
 */

class NeuralCore {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.width = this.container.clientWidth;
    this.height = this.container.clientHeight;
    this.nodes = [];
    this.connections = [];
    this.pulses = [];
    this.state = "idle"; // idle | thinking | responding | awakening
    this.themeColors = {
      primary: new THREE.Color(0x00d4ff),
      secondary: new THREE.Color(0x8b5cf6),
      accent: new THREE.Color(0xf59e0b),
      energy: new THREE.Color(0xffffff),
      bg: new THREE.Color(0x000408),
    };
    this.mouseX = 0;
    this.mouseY = 0;
    this.time = 0;
    this.energyLevel = 0.3;

    this._init();
    this._buildNeuralNetwork();
    this._setupLights();
    this._startRenderLoop();
    this._bindEvents();
  }

  // ─── Scene Setup ────────────────────────────────────────────────────────────
  _init() {
    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.container.appendChild(this.renderer.domElement);

    // Scene
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x000814, 0.035);

    // Camera
    this.camera = new THREE.PerspectiveCamera(
      60,
      this.width / this.height,
      0.1,
      200
    );
    this.camera.position.set(0, 0, 22);

    // Core group (rotates independently)
    this.coreGroup = new THREE.Group();
    this.scene.add(this.coreGroup);

    // Outer group (slow ambient rotation)
    this.outerGroup = new THREE.Group();
    this.scene.add(this.outerGroup);
  }

  // ─── Neural Network Construction ────────────────────────────────────────────
  _buildNeuralNetwork() {
    const NODE_COUNT = 80;
    const RADIUS = 7.5;

    // ── Node geometry (shared) ──────────────────────────────────────────────
    const nodeSizes = [0.06, 0.10, 0.16, 0.22]; // hub nodes are larger

    for (let i = 0; i < NODE_COUNT; i++) {
      const isHub = i < 12;
      const isSuperHub = i < 4;

      // Fibonacci sphere distribution for even spread
      const phi = Math.acos(1 - (2 * (i + 0.5)) / NODE_COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;

      const r = isSuperHub
        ? RADIUS * 0.35
        : isHub
        ? RADIUS * 0.6
        : RADIUS * (0.7 + Math.random() * 0.3);

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      const size = isSuperHub
        ? nodeSizes[3]
        : isHub
        ? nodeSizes[2]
        : nodeSizes[Math.floor(Math.random() * 2)];

      const geo = new THREE.SphereGeometry(size, 8, 8);
      const baseColor = isSuperHub
        ? this.themeColors.accent
        : isHub
        ? this.themeColors.secondary
        : this.themeColors.primary;

      const mat = new THREE.MeshBasicMaterial({
        color: baseColor,
        transparent: true,
        opacity: isSuperHub ? 1.0 : isHub ? 0.85 : 0.6 + Math.random() * 0.35,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);

      // Glow sphere
      const glowGeo = new THREE.SphereGeometry(size * 4, 8, 8);
      const glowMat = new THREE.MeshBasicMaterial({
        color: baseColor,
        transparent: true,
        opacity: 0.04,
        side: THREE.BackSide,
      });
      const glow = new THREE.Mesh(glowGeo, glowMat);
      glow.position.copy(mesh.position);

      this.coreGroup.add(mesh);
      this.coreGroup.add(glow);

      this.nodes.push({
        mesh,
        glow,
        isHub,
        isSuperHub,
        baseColor: baseColor.clone(),
        baseOpacity: mat.opacity,
        pulseOffset: Math.random() * Math.PI * 2,
        pulseSpeed: 0.4 + Math.random() * 1.2,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.002,
          (Math.random() - 0.5) * 0.002,
          (Math.random() - 0.5) * 0.002
        ),
        originalPos: new THREE.Vector3(x, y, z),
      });
    }

    // ── Connections ─────────────────────────────────────────────────────────
    this._buildConnections();

    // ── Central Orb ─────────────────────────────────────────────────────────
    this._buildCentralOrb();

    // ── Orbit Rings ─────────────────────────────────────────────────────────
    this._buildOrbitRings();

    // ── Ambient Particles ───────────────────────────────────────────────────
    this._buildAmbientParticles();
  }

  _buildConnections() {
    const nodes = this.nodes;
    const lineMat = new THREE.LineBasicMaterial({
      color: this.themeColors.primary,
      transparent: true,
      opacity: 0.12,
      vertexColors: false,
    });

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const nearCount = n.isHub ? 6 : 3;

      // Find nearest neighbors
      const distances = nodes
        .map((m, j) => ({
          j,
          d: n.mesh.position.distanceTo(m.mesh.position),
        }))
        .filter((x) => x.j !== i)
        .sort((a, b) => a.d - b.d);

      for (let k = 0; k < Math.min(nearCount, distances.length); k++) {
        const j = distances[k].j;
        const connectionId = [Math.min(i, j), Math.max(i, j)].join("-");
        if (this.connections.find((c) => c.id === connectionId)) continue;

        const geo = new THREE.BufferGeometry().setFromPoints([
          n.mesh.position.clone(),
          nodes[j].mesh.position.clone(),
        ]);

        const mat = lineMat.clone();
        mat.opacity = n.isHub ? 0.22 : 0.10;
        mat.color = n.isHub
          ? this.themeColors.secondary.clone()
          : this.themeColors.primary.clone();

        const line = new THREE.Line(geo, mat);
        this.coreGroup.add(line);

        this.connections.push({
          id: connectionId,
          line,
          mat,
          i,
          j,
          baseOpacity: mat.opacity,
          pulseOffset: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  _buildCentralOrb() {
    // Core sphere
    const coreGeo = new THREE.SphereGeometry(1.4, 32, 32);
    const coreMat = new THREE.MeshBasicMaterial({
      color: this.themeColors.accent,
      transparent: true,
      opacity: 0.85,
    });
    this.centralOrb = new THREE.Mesh(coreGeo, coreMat);
    this.coreGroup.add(this.centralOrb);

    // Layered glow halos
    [2.2, 3.4, 5.0].forEach((r, i) => {
      const geo = new THREE.SphereGeometry(r, 32, 32);
      const mat = new THREE.MeshBasicMaterial({
        color: i === 0 ? this.themeColors.accent : i === 1 ? this.themeColors.secondary : this.themeColors.primary,
        transparent: true,
        opacity: [0.06, 0.04, 0.02][i],
        side: THREE.BackSide,
        wireframe: i === 2,
      });
      const halo = new THREE.Mesh(geo, mat);
      this.coreGroup.add(halo);
      if (!this.halos) this.halos = [];
      this.halos.push({ mesh: halo, mat, baseOpacity: mat.opacity, phase: i });
    });
  }

  _buildOrbitRings() {
    const ringParams = [
      { radius: 9.5, tube: 0.018, color: this.themeColors.primary, opacity: 0.35, tilt: 0.4, speed: 0.15 },
      { radius: 11.0, tube: 0.012, color: this.themeColors.secondary, opacity: 0.25, tilt: -0.8, speed: -0.09 },
      { radius: 12.8, tube: 0.008, color: this.themeColors.accent, opacity: 0.2, tilt: 1.2, speed: 0.06 },
    ];

    this.rings = [];
    ringParams.forEach((p) => {
      const geo = new THREE.TorusGeometry(p.radius, p.tube, 8, 120);
      const mat = new THREE.MeshBasicMaterial({
        color: p.color,
        transparent: true,
        opacity: p.opacity,
      });
      const ring = new THREE.Mesh(geo, mat);
      ring.rotation.x = p.tilt;
      this.outerGroup.add(ring);
      this.rings.push({ mesh: ring, speed: p.speed, mat, baseOpacity: p.opacity });
    });
  }

  _buildAmbientParticles() {
    const count = 300;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 10 + Math.random() * 8;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: this.themeColors.primary,
      size: 0.08,
      transparent: true,
      opacity: 0.4,
      sizeAttenuation: true,
    });
    this.ambientParticles = new THREE.Points(geo, mat);
    this.outerGroup.add(this.ambientParticles);
  }

  // ─── Lights ──────────────────────────────────────────────────────────────────
  _setupLights() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.1);
    this.scene.add(ambient);
  }

  // ─── Pulse / Energy Effects ──────────────────────────────────────────────────
  spawnPulse(fromIndex, toIndex) {
    const n1 = this.nodes[fromIndex];
    const n2 = this.nodes[toIndex] || this.nodes[0];

    const pulse = {
      start: n1.mesh.position.clone(),
      end: n2.mesh.position.clone(),
      t: 0,
      speed: 0.02 + Math.random() * 0.03,
      color: Math.random() > 0.5 ? this.themeColors.primary.clone() : this.themeColors.secondary.clone(),
    };

    const geo = new THREE.SphereGeometry(0.12, 6, 6);
    const mat = new THREE.MeshBasicMaterial({
      color: pulse.color,
      transparent: true,
      opacity: 0.9,
    });
    pulse.mesh = new THREE.Mesh(geo, mat);
    this.coreGroup.add(pulse.mesh);
    this.pulses.push(pulse);
  }

  spawnBurst(count = 8) {
    const randomNodeIdx = Math.floor(Math.random() * this.nodes.length);
    for (let i = 0; i < count; i++) {
      const targetIdx = Math.floor(Math.random() * this.nodes.length);
      if (targetIdx !== randomNodeIdx) {
        this.spawnPulse(randomNodeIdx, targetIdx);
      }
    }
  }

  // ─── State Management ────────────────────────────────────────────────────────
  setState(state) {
    this.state = state;
    switch (state) {
      case "thinking":
        this.energyLevel = 0.9;
        this._setThemeColor("primary", 0x8b5cf6);
        break;
      case "responding":
        this.energyLevel = 0.75;
        this._setThemeColor("primary", 0x00d4ff);
        break;
      case "awakening":
        this.energyLevel = 1.0;
        this._setThemeColor("primary", 0xf59e0b);
        break;
      case "idle":
      default:
        this.energyLevel = 0.3;
        this._setThemeColor("primary", 0x00d4ff);
    }
  }

  _setThemeColor(key, hex) {
    this.themeColors[key].setHex(hex);
  }

  setTheme(theme) {
    const palettes = {
      void: { primary: 0x00d4ff, secondary: 0x8b5cf6, accent: 0xf59e0b },
      light: { primary: 0x0066cc, secondary: 0x5b21b6, accent: 0xd97706 },
      neon: { primary: 0x00ff88, secondary: 0xff006e, accent: 0xffe600 },
      elegant: { primary: 0xc0c0c0, secondary: 0x8b7355, accent: 0xd4af37 },
    };
    const p = palettes[theme] || palettes.void;
    Object.entries(p).forEach(([k, v]) => this.themeColors[k].setHex(v));
  }

  // ─── Render Loop ─────────────────────────────────────────────────────────────
  _startRenderLoop() {
    const animate = () => {
      this.animFrameId = requestAnimationFrame(animate);
      this._update();
      this.renderer.render(this.scene, this.camera);
    };
    animate();
  }

  _update() {
    this.time += 0.016;
    const t = this.time;
    const energy = this.energyLevel;

    // ── Camera gentle drift ────────────────────────────────────────────────
    this.camera.position.x += (this.mouseX * 3 - this.camera.position.x) * 0.02;
    this.camera.position.y += (this.mouseY * 2 - this.camera.position.y) * 0.02;
    this.camera.lookAt(0, 0, 0);

    // ── Core rotation ──────────────────────────────────────────────────────
    this.coreGroup.rotation.y += 0.0018 + energy * 0.004;
    this.coreGroup.rotation.x += 0.0007 + energy * 0.001;
    this.outerGroup.rotation.y -= 0.0005;
    this.outerGroup.rotation.z += 0.0003;

    // ── Orbit rings ─────────────────────────────────────────────────────────
    this.rings.forEach((r) => {
      r.mesh.rotation.z += r.speed * 0.016;
      r.mat.opacity = r.baseOpacity * (0.8 + 0.2 * Math.sin(t * 0.8 + r.speed));
    });

    // ── Node pulsing ────────────────────────────────────────────────────────
    this.nodes.forEach((n) => {
      const pulse =
        0.85 +
        0.15 * Math.sin(t * n.pulseSpeed + n.pulseOffset) +
        energy * 0.15 * Math.sin(t * 2.5 + n.pulseOffset);

      n.mesh.material.opacity = Math.min(1, n.baseOpacity * pulse * (0.7 + energy * 0.3));
      n.glow.material.opacity = 0.03 + energy * 0.05 + 0.02 * Math.sin(t + n.pulseOffset);
      n.mesh.material.color.copy(n.baseColor);

      // Subtle position drift (breathing)
      n.mesh.position.x = n.originalPos.x + Math.sin(t * 0.3 + n.pulseOffset) * 0.04;
      n.mesh.position.y = n.originalPos.y + Math.cos(t * 0.25 + n.pulseOffset) * 0.04;
      n.mesh.position.z = n.originalPos.z + Math.sin(t * 0.2 + n.pulseOffset) * 0.04;
      n.glow.position.copy(n.mesh.position);
    });

    // ── Connection flickering ────────────────────────────────────────────────
    this.connections.forEach((c) => {
      c.mat.opacity = c.baseOpacity * (0.6 + 0.4 * Math.sin(t * 0.7 + c.pulseOffset)) * (0.7 + energy * 0.3);
    });

    // ── Central orb pulsing ─────────────────────────────────────────────────
    if (this.centralOrb) {
      const orbPulse = 1 + 0.08 * Math.sin(t * 1.5) + energy * 0.15;
      this.centralOrb.scale.setScalar(orbPulse);
      this.centralOrb.material.opacity = 0.7 + energy * 0.25 + 0.05 * Math.sin(t * 2);
    }

    // ── Halos ───────────────────────────────────────────────────────────────
    if (this.halos) {
      this.halos.forEach((h) => {
        h.mat.opacity = h.baseOpacity * (1 + energy * 0.8 + 0.2 * Math.sin(t * 0.5 + h.phase));
      });
    }

    // ── Pulse particle movement ──────────────────────────────────────────────
    this.pulses = this.pulses.filter((p) => {
      p.t += p.speed;
      if (p.t >= 1) {
        this.coreGroup.remove(p.mesh);
        p.mesh.geometry.dispose();
        return false;
      }
      p.mesh.position.lerpVectors(p.start, p.end, p.t);
      p.mesh.material.opacity = Math.sin(p.t * Math.PI) * 0.9;
      return true;
    });

    // ── Spawn pulses based on energy ─────────────────────────────────────────
    if (Math.random() < 0.015 + energy * 0.06) {
      const from = Math.floor(Math.random() * this.nodes.length);
      const to = Math.floor(Math.random() * this.nodes.length);
      if (from !== to) this.spawnPulse(from, to);
    }

    // ── Ambient particle slow drift ──────────────────────────────────────────
    if (this.ambientParticles) {
      this.ambientParticles.rotation.y += 0.0002;
    }
  }

  // ─── Events ──────────────────────────────────────────────────────────────────
  _bindEvents() {
    window.addEventListener("resize", () => this._onResize());
    this.container.addEventListener("mousemove", (e) => {
      const rect = this.container.getBoundingClientRect();
      this.mouseX = ((e.clientX - rect.left) / this.width - 0.5) * 2;
      this.mouseY = -((e.clientY - rect.top) / this.height - 0.5) * 2;
    });
  }

  _onResize() {
    this.width = this.container.clientWidth;
    this.height = this.container.clientHeight;
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
  }

  destroy() {
    cancelAnimationFrame(this.animFrameId);
    this.renderer.dispose();
    this.container.removeChild(this.renderer.domElement);
  }
}

// Export
window.NeuralCore = NeuralCore;
