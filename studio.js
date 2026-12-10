import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const $ = (id) => document.getElementById(id);
const API_URL = "https://opengpubenchmarks.com/api/v1/gpus.json";
const state = {
  renderer: null, scene: null, camera: null, controls: null, rig: null,
  exploded: false, parts: [], fans: [], particleField: null,
  gpuTest: false, gpuStart: 0, gpuFrames: [], lastFrame: 0,
  gpuData: null, games: [], selectedGpu: null
};

function text(id, value) {
  const node = $(id);
  if (node) node.textContent = value;
}
function selectedOption(id) {
  const el = $(id);
  return el && el.selectedIndex >= 0 ? el.options[el.selectedIndex].textContent.trim() : "";
}
function metal(color, roughness, metalness) {
  return new THREE.MeshStandardMaterial({
    color: color, roughness: roughness === undefined ? 0.35 : roughness,
    metalness: metalness === undefined ? 0.7 : metalness
  });
}
function addPart(name, group, spread) {
  group.userData.closedPosition = group.position.clone();
  group.userData.spreadPosition = spread.clone();
  group.userData.partName = name;
  state.parts.push(group);
  state.rig.add(group);
}
function fan(x, y, z, radius, color) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.035, 8, 40),
    new THREE.MeshStandardMaterial({ color: 0x373c45, metalness: 0.8, roughness: 0.25, emissive: color, emissiveIntensity: 0.14 })
  );
  group.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.18, radius * 0.18, 0.08, 24), metal(0x20252d, 0.25, 0.8));
  hub.rotation.x = Math.PI / 2;
  group.add(hub);
  const blades = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.2, radius * 0.65, 0.035), metal(0x747b85, 0.4, 0.5));
    blade.position.y = radius * 0.42;
    blade.rotation.z = i * Math.PI * 2 / 5;
    blades.add(blade);
  }
  group.add(blades);
  const glow = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.78, 0.018, 6, 40), new THREE.MeshBasicMaterial({ color: color }));
  glow.position.z = 0.045;
  group.add(glow);
  state.fans.push(blades);
  return group;
}
function createRig() {
  state.rig = new THREE.Group();
  state.rig.rotation.y = -0.12;
  state.scene.add(state.rig);

  const chassis = new THREE.Group();
  const steel = metal(0x252a32, 0.3, 0.83);
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x94a69c, roughness: 0.12, metalness: 0.15,
    transparent: true, opacity: 0.17, side: THREE.DoubleSide, depthWrite: false
  });
  const shell = new THREE.Mesh(new THREE.BoxGeometry(3.5, 4.6, 2.05), [steel, steel, steel, steel, glass, steel]);
  chassis.add(shell);
  chassis.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(3.52, 4.62, 2.07)),
    new THREE.LineBasicMaterial({ color: 0xd6b36a, transparent: true, opacity: 0.55 })
  ));
  const gold = new THREE.MeshStandardMaterial({ color: 0xd6b36a, metalness: 0.9, roughness: 0.22 });
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.035, 0.035), gold);
  topTrim.position.set(0, 2.11, 1.03);
  chassis.add(topTrim);
  const bottomTrim = topTrim.clone();
  bottomTrim.position.y = -2.11;
  chassis.add(bottomTrim);
  addPart("Chassis", chassis, new THREE.Vector3(0, 0, -0.2));

  const boardGroup = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.25, 3.4, 0.11), metal(0x1d2e28, 0.45, 0.6));
  board.position.z = 0.5;
  boardGroup.add(board);
  boardGroup.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.27, 3.42, 0.115)),
    new THREE.LineBasicMaterial({ color: 0x58d69a, transparent: true, opacity: 0.4 })
  ));
  addPart("Motherboard", boardGroup, new THREE.Vector3(-1.15, 0, -0.1));

  const cpuGroup = new THREE.Group();
  const socket = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.14), metal(0x83898e, 0.3, 0.8));
  socket.position.set(-0.22, 0.55, 0.65);
  cpuGroup.add(socket);
  const cpu = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.13), metal(0x282c34, 0.2, 0.82));
  cpu.position.set(-0.22, 0.55, 0.79);
  cpuGroup.add(cpu);
  const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.16, 40), metal(0x343a43, 0.24, 0.8));
  pump.rotation.x = Math.PI / 2;
  pump.position.set(-0.22, 0.55, 0.9);
  cpuGroup.add(pump);
  const pumpRing = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.02, 8, 40), new THREE.MeshBasicMaterial({ color: 0xb58be8 }));
  pumpRing.position.set(-0.22, 0.55, 1);
  cpuGroup.add(pumpRing);
  addPart("CPU and cooler", cpuGroup, new THREE.Vector3(-0.2, 1.15, 1.2));

  const gpuGroup = new THREE.Group();
  const gpuBody = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.42, 0.64), metal(0x343a43, 0.28, 0.78));
  gpuBody.position.set(0.1, -0.52, 0.93);
  gpuGroup.add(gpuBody);
  const gpuTrim = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.045, 0.58), gold);
  gpuTrim.position.set(0.1, -0.28, 0.93);
  gpuGroup.add(gpuTrim);
  for (let i = 0; i < 3; i++) {
    const f = fan(-0.7 + i * 0.78, -0.52, 1.28, 0.15, 0xd6b36a);
    f.scale.setScalar(0.48);
    gpuGroup.add(f);
  }
  addPart("Graphics card", gpuGroup, new THREE.Vector3(0, -0.9, 1.25));

  const ramGroup = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const stick = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.03, 0.13), metal(0x292f37, 0.25, 0.75));
    stick.position.set(0.85 + i * 0.22, 0.62, 0.78);
    ramGroup.add(stick);
    const light = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.82, 0.035), new THREE.MeshBasicMaterial({ color: i ? 0xb58be8 : 0x58d69a }));
    light.position.set(0.85 + i * 0.22, 0.62, 0.87);
    ramGroup.add(light);
  }
  addPart("Memory", ramGroup, new THREE.Vector3(1.1, 1.2, 1.2));

  const fanGroup = new THREE.Group();
  fanGroup.add(fan(-1.05, 1.22, 0.92, 0.4, 0x58d69a));
  fanGroup.add(fan(-1.05, 0, 0.92, 0.4, 0xb58be8));
  fanGroup.add(fan(-1.05, -1.22, 0.92, 0.4, 0xd6b36a));
  addPart("Case fans", fanGroup, new THREE.Vector3(-1.5, 0, 1.4));

  const psuGroup = new THREE.Group();
  const psu = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.62, 0.8), metal(0x242a32, 0.4, 0.75));
  psu.position.set(0.08, -1.82, 0.54);
  psuGroup.add(psu);
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.045, 0.025), new THREE.MeshBasicMaterial({ color: 0xd6b36a }));
  badge.position.set(0.08, -1.82, 0.95);
  psuGroup.add(badge);
  addPart("Power supply", psuGroup, new THREE.Vector3(0.1, -2.1, 1.2));

  const rearFan = fan(1.43, 1.55, 0.35, 0.35, 0xb58be8);
  rearFan.scale.setScalar(0.78);
  state.rig.add(rearFan);

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.65, 0.06, 80), metal(0x161a21, 0.44, 0.7));
  plinth.position.y = -2.58;
  state.rig.add(plinth);
  const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.018, 8, 80), new THREE.MeshBasicMaterial({ color: 0xd6b36a, transparent: true, opacity: 0.7 }));
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = -2.54;
  state.rig.add(plinthRing);

  const goldLight = new THREE.PointLight(0xd6b36a, 5, 9);
  goldLight.position.set(3.5, 3.2, 4.4);
  state.scene.add(goldLight);
  const greenLight = new THREE.PointLight(0x58d69a, 3.2, 7);
  greenLight.position.set(-3, 0.5, 3.2);
  state.scene.add(greenLight);
  const purpleLight = new THREE.PointLight(0xb58be8, 2.5, 7);
  purpleLight.position.set(0, 3, -3);
  state.scene.add(purpleLight);
}
function createParticleField() {
  const group = new THREE.Group();
  const geometry = new THREE.IcosahedronGeometry(0.055, 0);
  const material = new THREE.MeshStandardMaterial({ color: 0x58d69a, emissive: 0x16432b, emissiveIntensity: 0.35, metalness: 0.4, roughness: 0.3 });
  const count = 420;
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const angle = i * Math.PI * 2 / count;
    const radius = 3 + (i % 5) * 0.18;
    dummy.position.set(Math.cos(angle) * radius, Math.sin(i * 1.7) * 2.35, Math.sin(angle) * radius * 0.72);
    dummy.rotation.set(angle, i * 0.17, i * 0.31);
    dummy.scale.setScalar(0.5 + (i % 5) * 0.1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  group.add(mesh);
  group.visible = false;
  state.scene.add(group);
  state.particleField = group;
}
function init3D() {
  const stage = $("pc3d-stage");
  if (!stage) return;
  try {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    stage.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, stage.clientWidth / stage.clientHeight, 0.1, 60);
    camera.position.set(7, 5.1, 8.5);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, -0.1, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 6;
    controls.maxDistance = 15;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;
    scene.add(new THREE.HemisphereLight(0xdce7ef, 0x242029, 2.2));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);
    const purpleRim = new THREE.DirectionalLight(0xb58be8, 1.05);
    purpleRim.position.set(-5, 4, -5);
    scene.add(purpleRim);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), metal(0x0b0e13, 0.8, 0.2));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.65;
    scene.add(floor);
    const grid = new THREE.GridHelper(18, 36, 0x6c5a3d, 0x30343c);
    grid.position.y = -2.63;
    grid.material.transparent = true;
    grid.material.opacity = 0.15;
    scene.add(grid);
    state.renderer = renderer;
    state.scene = scene;
    state.camera = camera;
    state.controls = controls;
    createRig();
    createParticleField();
    const resize = () => {
      const width = Math.max(1, stage.clientWidth);
      const height = Math.max(1, stage.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    new ResizeObserver(resize).observe(stage);
    resize();
    text("pc3d-status", "");
    $("pc3d-status")?.classList.add("hidden");
    $("viewer-reset")?.addEventListener("click", reset3D);
    $("viewer-explode")?.addEventListener("click", toggleExplode);
    requestAnimationFrame(render3D);
  } catch (error) {
    console.error("3D viewer failed:", error);
    text("pc3d-status", "3D preview needs WebGL 2. Try a supported, updated browser.");
  }
}
function reset3D() {
  if (!state.camera || !state.controls) return;
  state.camera.position.set(7, 5.1, 8.5);
  state.controls.target.set(0, -0.1, 0);
  state.controls.update();
  state.controls.autoRotate = true;
  state.exploded = false;
  $("viewer-explode").textContent = "Exploded view";
  state.parts.forEach((part) => { part.userData.exploded = false; });
}
function toggleExplode() {
  state.exploded = !state.exploded;
  $("viewer-explode").textContent = state.exploded ? "Close exploded view" : "Exploded view";
  state.parts.forEach((part) => { part.userData.exploded = state.exploded; });
  state.controls.autoRotate = !state.exploded;
}
function render3D(now) {
  requestAnimationFrame(render3D);
  if (!state.renderer) return;
  const delta = state.lastFrame ? now - state.lastFrame : 16.67;
  state.lastFrame = now;
  state.fans.forEach((item) => { item.rotation.z += state.gpuTest ? 0.16 : 0.025; });
  state.parts.forEach((part) => {
    const target = part.userData.exploded ? part.userData.spreadPosition : part.userData.closedPosition;
    part.position.lerp(target, 0.08);
  });
  if (state.gpuTest && state.particleField) {
    const elapsed = now - state.gpuStart;
    state.particleField.visible = true;
    state.particleField.rotation.y += 0.007;
    state.particleField.rotation.x = Math.sin(elapsed / 900) * 0.12;
    if (elapsed > 1000 && delta > 0 && delta < 150) state.gpuFrames.push(delta);
    if (elapsed > 11000) finishGpuTest();
  }
  state.controls?.update();
  state.renderer.render(state.scene, state.camera);
}
function updateViewerText() {
  const ids = {
    cpu: "viewer-cpu-name", gpu: "viewer-gpu-name", motherboard: "viewer-board-name",
    memory: "viewer-memory-name", storage: "viewer-storage-name", psu: "viewer-psu-name",
    case: "viewer-case-name", cooler: "viewer-cooler-name"
  };
  Object.keys(ids).forEach((key) => text(ids[key], selectedOption(key) || "Select component"));
  text("game-selected-gpu-name", selectedOption("gpu") || "Select GPU in PC Builder");
}
function startGpuTest() {
  if (!state.renderer || !state.particleField) {
    text("gpu-bench-status", "WebGL 2 is unavailable in this browser. The 3D test cannot run.");
    return;
  }
  if (state.gpuTest) return;
  state.gpuTest = true;
  state.gpuStart = performance.now();
  state.gpuFrames = [];
  $("run-gpu-bench").disabled = true;
  text("gpu-bench-score", "…");
  text("gpu-bench-low", "1% low: testing");
  text("gpu-bench-frame", "Frame time: testing");
  text("gpu-bench-status", "Rendering a browser 3D workload. Keep this tab visible until it finishes.");
}
function finishGpuTest() {
  state.gpuTest = false;
  if (state.particleField) state.particleField.visible = false;
  $("run-gpu-bench").disabled = false;
  const samples = state.gpuFrames.filter((value) => Number.isFinite(value) && value > 0);
  if (samples.length < 20) {
    text("gpu-bench-status", "Not enough visible frames were recorded. Keep this tab active and try again.");
    return;
  }
  const average = samples.reduce((sum, value) => sum + value, 0) / samples.length;
  const sorted = samples.slice().sort((a, b) => a - b);
  const p99 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.99))];
  text("gpu-bench-score", Math.round(1000 / average).toLocaleString("en-IN"));
  text("gpu-bench-low", "1% low: " + Math.round(1000 / p99) + " FPS");
  text("gpu-bench-frame", "Frame time: " + average.toFixed(1) + " ms");
  text("gpu-bench-status", "Completed · " + samples.length.toLocaleString("en-IN") + " visible frames · browser render test");
}
async function runCpuTest() {
  const button = $("run-cpu-bench");
  if (button.disabled) return;
  button.disabled = true;
  text("cpu-bench-score", "…");
  text("cpu-bench-duration", "Test: running");
  text("cpu-bench-checksum", "Checksum: running");
  text("cpu-bench-status", "Running a short single-thread JavaScript calculation workload…");
  let seed = 0x12345678;
  let ops = 0;
  const start = performance.now();
  while (performance.now() - start < 3000) {
    const sliceEnd = performance.now() + 30;
    while (performance.now() < sliceEnd) {
      seed = Math.imul(seed ^ (seed >>> 13), 1664525) + 1013904223;
      seed ^= seed >>> 16;
      ops++;
    }
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
  const elapsed = performance.now() - start;
  text("cpu-bench-score", (ops / (elapsed / 1000) / 1000000).toFixed(2));
  text("cpu-bench-duration", "Test: " + (elapsed / 1000).toFixed(2) + " sec");
  text("cpu-bench-checksum", "Checksum: " + (seed >>> 0).toString(16).toUpperCase());
  text("cpu-bench-status", "Completed · JavaScript throughput, one browser thread");
  button.disabled = false;
}
function normalName(value) {
  return String(value || "").toLowerCase()
    .replace(/\b(nvidia|amd|geforce|radeon|graphics|card|desktop|founders|edition|gaming|video|gpu)\b/g, " ")
    .replace(/\b\d+\s?gb\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}
function safeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function gameSummaries(gpu) {
  const official = Array.isArray(gpu?.official?.game_summaries) ? gpu.official.game_summaries : [];
  const community = Array.isArray(gpu?.community?.game_summaries) ? gpu.community.game_summaries : [];
  return official.concat(community).filter((record) =>
    record && record.benchmark_type === "game" && record.game_type !== "synthetic" &&
    record.synthetic !== true && Number(record.avg_fps ?? record.metrics?.avg_fps) > 0
  );
}
function findGpu(data, partName, partId) {
  const target = normalName(partName);
  const candidates = (data.gpus || []).filter((gpu) => {
    const name = normalName(gpu?.identity?.name || gpu?.name || "");
    return name && (name === target || name.startsWith(target + " ") || target.startsWith(name + " "));
  });
  const idVram = String(partId || "").match(/(?:^|-)(\d+)gb(?:-|$)/i);
  const wantedVram = idVram ? Number(idVram[1]) : null;
  candidates.sort((a, b) => {
    const aVram = Number(a?.memory?.capacity_gb || 0);
    const bVram = Number(b?.memory?.capacity_gb || 0);
    const aMatch = wantedVram && aVram === wantedVram ? 1 : 0;
    const bMatch = wantedVram && bVram === wantedVram ? 1 : 0;
    const aRuns = Number(a?.official?.run_count || 0) + Number(a?.community?.run_count || 0);
    const bRuns = Number(b?.official?.run_count || 0) + Number(b?.community?.run_count || 0);
    return (bMatch - aMatch) || (bRuns - aRuns);
  });
  return candidates[0] || null;
}
async function loadGameData() {
  if (state.gpuData) return state.gpuData;
  text("game-data-status", "LOADING PUBLISHED RESULTS");
  try {
    const response = await fetch(API_URL, { cache: "no-cache" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    if (!Array.isArray(data.gpus)) throw new Error("Invalid GPU data feed");
    state.gpuData = data;
    const date = data?._source?.generated_at ? new Date(data._source.generated_at).toLocaleDateString("en-IN") : "date not provided";
    text("game-data-status", "DATASET UPDATED " + date.toUpperCase());
    return data;
  } catch (error) {
    console.error("Game FPS data unavailable:", error);
    text("game-data-status", "SOURCE UNAVAILABLE");
    showGameMessage("Published benchmark data could not be loaded.", "Check the internet connection and reopen this section. No FPS values are fabricated.");
    throw error;
  }
}
function showGameMessage(title, description) {
  const panel = $("game-result");
  panel.innerHTML = '<div class="game-empty"><span class="game-empty-icon">▹</span><strong>' + safeHtml(title) + '</strong><p>' + safeHtml(description || "") + '</p></div>';
}
function selectedGameRecords() {
  return state.games.filter((record) => {
    const resolution = String(record.resolution || record.metrics?.resolution || "").toLowerCase();
    const preset = String(record.graphics_preset || record.metrics?.graphics_preset || "").toLowerCase();
    return record.game_id === $("game-select").value &&
      resolution === $("game-resolution").value.toLowerCase() &&
      preset === $("game-preset").value.toLowerCase();
  });
}
function fillPresets() {
  const game = $("game-select").value;
  const resolution = $("game-resolution").value;
  const presets = Array.from(new Set(state.games.filter((r) =>
    r.game_id === game && String(r.resolution || r.metrics?.resolution || "").toLowerCase() === resolution.toLowerCase()
  ).map((r) => r.graphics_preset || r.metrics?.graphics_preset).filter(Boolean))).sort();
  const select = $("game-preset");
  select.replaceChildren();
  presets.forEach((preset) => select.add(new Option(preset, preset)));
  select.disabled = !presets.length;
  if (presets.includes("High")) select.value = "High";
  else if (presets.length) select.selectedIndex = 0;
}
function valueRange(record, mainKey, rangeKey) {
  const range = record[rangeKey] || record.metrics?.[rangeKey];
  const value = Number(record[mainKey] ?? record.metrics?.[mainKey]);
  if (Array.isArray(range) && range.length === 2) {
    const low = Math.min(Number(range[0]), Number(range[1]));
    const high = Math.max(Number(range[0]), Number(range[1]));
    if (Number.isFinite(low) && Number.isFinite(high) && Math.abs(high - low) > 0.1) return Math.round(low) + "–" + Math.round(high) + " FPS";
  }
  return Number.isFinite(value) ? Math.round(value) + " FPS" : "Not reported";
}
function renderGame() {
  const records = selectedGameRecords();
  if (!records.length) {
    showGameMessage("No matching measured game run.", "Try another resolution or preset. Pixetronics does not estimate or invent missing game results.");
    return;
  }
  records.sort((a, b) => {
    const official = Number(b.source === "official") - Number(a.source === "official");
    return official || Number(b.run_count || 1) - Number(a.run_count || 1) || String(b.date || "").localeCompare(String(a.date || ""));
  });
  const r = records[0];
  const average = valueRange(r, "avg_fps", "avg_fps_range");
  const low = valueRange(r, "p1_low", "p1_low_range");
  const details = [
    ["Test CPU", r.testbench_name || r.cpu || "Not listed"],
    ["Preset", r.graphics_preset || ""],
    ["Upscaling", r.upscaling || "Not listed"],
    ["Test date", r.date || "Not provided"],
    ["Result type", r.source === "community" ? "Community result" : "Official result"],
    ["GPU tested", r.gpu_name || state.selectedGpu?.identity?.name || ""]
  ];
  const detailHtml = details.map((item) => '<div><span>' + safeHtml(item[0]) + '</span><strong>' + safeHtml(item[1]) + '</strong></div>').join("");
  $("game-result").innerHTML =
    '<div class="game-result-card">' +
      '<div class="game-result-primary"><span>Published average FPS</span><strong>' + safeHtml(average.replace(" FPS", "")) + '</strong><small>' + safeHtml(r.game || "Selected game") + ' · ' + safeHtml(r.resolution || "") + '</small></div>' +
      '<div class="game-metric"><span>1% low</span><strong>' + safeHtml(low) + '</strong></div>' +
      '<div class="game-metric"><span>Recorded runs</span><strong>' + Number(r.run_count || 1).toLocaleString("en-IN") + '</strong></div>' +
      '<div class="game-result-details">' + detailHtml + '</div>' +
    '</div><p class="game-warning">Measured on the source test PC. This is not a live reading from your device or an exact prediction for your selected full build.</p>';
}
function refreshGpu() {
  const gpuSelect = $("gpu");
  const name = selectedOption("gpu");
  text("game-selected-gpu-name", name || "Select GPU in PC Builder");
  if (!state.gpuData || !name) return;
  const record = findGpu(state.gpuData, name, gpuSelect?.value);
  state.selectedGpu = record;
  state.games = record ? gameSummaries(record) : [];
  const select = $("game-select");
  const names = new Map();
  state.games.forEach((item) => { if (item.game_id && !names.has(item.game_id)) names.set(item.game_id, item.game || item.game_id); });
  const ids = Array.from(names.keys()).sort((a, b) => names.get(a).localeCompare(names.get(b)));
  select.replaceChildren();
  ids.forEach((id) => select.add(new Option(names.get(id), id)));
  select.disabled = !ids.length;
  $("game-resolution").disabled = !ids.length;
  if (!record) {
    $("game-preset").replaceChildren(new Option("No matching GPU data", ""));
    $("game-preset").disabled = true;
    showGameMessage("No direct GPU match was found.", "The selected family is not mapped to a source test model. Choose another GPU; we will not substitute another model's score.");
    return;
  }
  if (!ids.length) {
    $("game-preset").replaceChildren(new Option("No published game runs", ""));
    $("game-preset").disabled = true;
    showGameMessage("No game runs are published for this GPU.", "The source may add results later.");
    return;
  }
  select.selectedIndex = 0;
  fillPresets();
  renderGame();
}
async function openGameExplorer() {
  try {
    await loadGameData();
    refreshGpu();
  } catch (_) {
    // The status panel already explains the error and keeps the rest of the page usable.
  }
}
function initMenu() {
  const links = Array.from(document.querySelectorAll(".sidebar-nav a[href^='#']"));
  const targets = links.map((link) => $(link.hash.slice(1))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) links.forEach((link) => link.classList.toggle("active", link.hash === "#" + visible.target.id));
    }, { rootMargin: "-15% 0px -68% 0px", threshold: [0, 0.1, 0.3] });
    targets.forEach((target) => observer.observe(target));
  }
  links.forEach((link) => {
    link.addEventListener("click", () => {
      if (link.hash === "#game-fps") openGameExplorer();
      if (link.hash === "#studio3d") updateViewerText();
    });
  });
}
function initBuildIntegration() {
  const form = $("build-form");
  if (!form) return;
  form.addEventListener("change", (event) => {
    if (event.target && event.target.tagName === "SELECT") {
      updateViewerText();
      if (event.target.id === "gpu" && state.gpuData) refreshGpu();
    }
  });
  const observer = new MutationObserver(updateViewerText);
  observer.observe(form, { childList: true, subtree: true });
  updateViewerText();
}
function initGameControls() {
  $("game-select")?.addEventListener("change", () => { fillPresets(); renderGame(); });
  $("game-resolution")?.addEventListener("change", () => { fillPresets(); renderGame(); });
  $("game-preset")?.addEventListener("change", renderGame);
}
function init() {
  init3D();
  initMenu();
  initBuildIntegration();
  initGameControls();
  $("run-gpu-bench")?.addEventListener("click", startGpuTest);
  $("run-cpu-bench")?.addEventListener("click", runCpuTest);
  window.addEventListener("beforeunload", () => {
    state.renderer?.dispose();
    state.controls?.dispose();
  });
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
