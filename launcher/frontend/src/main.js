// Crown launcher frontend — vanilla JS, no framework (keeps idle RAM tiny).
// Talks to the Rust side via Tauri's global invoke (withGlobalTauri).

const invoke = (cmd, args) => window.__TAURI__.core.invoke(cmd, args || {});
const $ = (id) => document.getElementById(id);
const els = {
  coreStatus: $("coreStatus"), corePath: $("corePath"),
  gamePath: $("gamePath"), coreOverride: $("coreOverride"),
  preset: $("preset"), resolution: $("resolution"), frameRate: $("frameRate"),
  pacing: $("pacing"), noMods: $("noMods"), highPriority: $("highPriority"), statusLine: $("statusLine"),
  upscalerSel: $("upscalerSel"), fgSel: $("fgSel"), fgGenSel: $("fgGenSel"),
  texDetailSel: $("texDetailSel"), texSharpSel: $("texSharpSel"), sharpenSel: $("sharpenSel"),
  displaySel: $("displaySel"), anisoSel: $("anisoSel"),
  rrToggle: $("rrToggle"), rawToggle: $("rawToggle"), fullReflToggle: $("fullReflToggle"),
  reflexSel: $("reflexSel"), vsyncSel: $("vsyncSel"), renderScaleSel: $("renderScaleSel"),
  drawSel: $("drawSel"), trafficSel: $("trafficSel"), crowdSel: $("crowdSel"),
  drawVal: $("drawVal"), trafficVal: $("trafficVal"), crowdVal: $("crowdVal"),
  perfOverlaySel: $("perfOverlaySel"),
  overlayThemeSel: $("overlayThemeSel"),
  batchPoolSel: $("batchPoolSel"),
  subrenderWorkersSel: $("subrenderWorkersSel"),
  pipelineWorkersSel: $("pipelineWorkersSel"),
  patchModsToggle: $("patchModsToggle"),
  savesDataDirIn: $("savesDataDirIn"),
  savesCandidates: $("savesCandidates"), panelKeySel: $("panelKeySel"), dlssPresetInput: $("dlssPresetInput"),
  ultrawideToggle: $("ultrawideToggle"), letterboxToggle: $("letterboxToggle"),
  hdrToggle: $("hdrToggle"), asyncToggle: $("asyncToggle"),
  streamSel: $("streamSel"), adaptiveToggle: $("adaptiveToggle"),
  hitchToggle: $("hitchToggle"), prepareModeSel: $("prepareModeSel"),
  rtSel: $("rtSel"),
  colorFilterSel: $("colorFilterSel"),
  dlssJitterSel: $("dlssJitterSel"),
  menuScaleSel: $("menuScaleSel"),
  panelScaleSel: $("panelScaleSel"),
  panelPosSel: $("panelPosSel"),
  overlayOpacitySel: $("overlayOpacitySel"),
  hdrPaperSel: $("hdrPaperSel"),
  warpReachSel: $("warpReachSel"),
  swapBuffersSel: $("swapBuffersSel"),
  presentInflightSel: $("presentInflightSel"),
  reflexSleepSel: $("reflexSleepSel"),
  slReflexSleepSel: $("slReflexSleepSel"),
  rrPresetSel: $("rrPresetSel"),
  rrHoldSel: $("rrHoldSel"),
  keepPipelinesSel: $("keepPipelinesSel"),
  inWorldWorkersSel: $("inWorldWorkersSel"),
  keptMipsSel: $("keptMipsSel"),
  dstorageCacheSel: $("dstorageCacheSel"),
  cardHeapSel: $("cardHeapSel"),
  geomChunkSel: $("geomChunkSel"),
  ramFloorSel: $("ramFloorSel"),
  dofToggle: $("dofToggle"),
  vignetteToggle: $("vignetteToggle"),
  aimVignetteToggle: $("aimVignetteToggle"),
  darkEdgesToggle: $("darkEdgesToggle"),
  heatHazeToggle: $("heatHazeToggle"),
  rainFixToggle: $("rainFixToggle"),
  weatherFixToggle: $("weatherFixToggle"),
  firstPersonToggle: $("firstPersonToggle"),
  warpFgToggle: $("warpFgToggle"),
  submitAheadToggle: $("submitAheadToggle"),
  reflexXefgToggle: $("reflexXefgToggle"),
  rrSpecToggle: $("rrSpecToggle"),
  rrInOrderToggle: $("rrInOrderToggle"),
  noTearingToggle: $("noTearingToggle"),
  lazyToggle: $("lazyToggle"),
  hideBannerToggle: $("hideBannerToggle"),
  thinPrioritySel: $("thinPrioritySel"),
  pipelineBannerSel: $("pipelineBannerSel"),
  dlssKeepSrSel: $("dlssKeepSrSel"),
  d3d12BgSel: $("d3d12BgSel"),
  keepMinFreeSel: $("keepMinFreeSel"),
  driverCacheWarmToggle: $("driverCacheWarmToggle"),
  bgEcoresToggle: $("bgEcoresToggle"),
  scriptGuardToggle: $("scriptGuardToggle"),
  helperEntryToggle: $("helperEntryToggle"),
  filledLevelsToggle: $("filledLevelsToggle"),
  cullFirstToggle: $("cullFirstToggle"),
  rtFastTraceToggle: $("rtFastTraceToggle"),
  gpuTimingToggle: $("gpuTimingToggle"),
  streamScoreToggle: $("streamScoreToggle"),
  rrCheckToggle: $("rrCheckToggle"),
  keepDrawnToggle: $("keepDrawnToggle"), keepWorldToggle: $("keepWorldToggle"),
  quadPrewarmToggle: $("quadPrewarmToggle"), preloadAllBtn: $("preloadAllBtn"),
  iniUpscalerModeSel: $("iniUpscalerModeSel"),
  iniTaaSel: $("iniTaaSel"),
  iniMotionBlurSel: $("iniMotionBlurSel"),
  iniMotionBlurLimitSel: $("iniMotionBlurLimitSel"),
  iniMotionBlurScaleSel: $("iniMotionBlurScaleSel"),
  iniGammaSel: $("iniGammaSel"),
  iniMenuKeySel: $("iniMenuKeySel"),
  iniFpFovSel: $("iniFpFovSel"),
  iniFrameWarpSel: $("iniFrameWarpSel"),
  iniPerfAlertsSel: $("iniPerfAlertsSel"),
  iniHdrPeakSel: $("iniHdrPeakSel"),
  iniHdrBrightSel: $("iniHdrBrightSel"),
  iniHdrBlackSel: $("iniHdrBlackSel"),
  directional_shadow_qualitySel: $("directional_shadow_qualitySel"),
  global_illumination_qualitySel: $("global_illumination_qualitySel"),
  lighting_qualitySel: $("lighting_qualitySel"),
  local_shadow_qualitySel: $("local_shadow_qualitySel"),
  mirror_qualitySel: $("mirror_qualitySel"),
  particle_qualitySel: $("particle_qualitySel"),
  reflection_qualitySel: $("reflection_qualitySel"),
  subsurface_scatter_qualitySel: $("subsurface_scatter_qualitySel"),
  tessellationSel: $("tessellationSel"),
  volumetrics_qualitySel: $("volumetrics_qualitySel"),
  water_qualitySel: $("water_qualitySel"),
  alpha_transmissionSel: $("alpha_transmissionSel"),
  bvh_qualitySel: $("bvh_qualitySel"),
  decal_qualitySel: $("decal_qualitySel"),
  deepsurface_qualitySel: $("deepsurface_qualitySel"),
  directional_screen_space_shadow_qualitySel: $("directional_screen_space_shadow_qualitySel"),
  fur_display_qualitySel: $("fur_display_qualitySel"),
  hair_simulation_qualitySel: $("hair_simulation_qualitySel"),
  pom_qualitySel: $("pom_qualitySel"),
  shadow_alpha_shadow_qualitySel: $("shadow_alpha_shadow_qualitySel"),
  shadow_alpha_tinted_shadowsSel: $("shadow_alpha_tinted_shadowsSel"),
  shadow_grass_shadowsSel: $("shadow_grass_shadowsSel"),
  shadow_long_shadowsSel: $("shadow_long_shadowsSel"),
  shadow_particle_shadowsSel: $("shadow_particle_shadowsSel"),
  shadow_soft_shadowsSel: $("shadow_soft_shadowsSel"),
  tree_qualitySel: $("tree_qualitySel"),
  imposter_qualitySel: $("imposter_qualitySel"),
  volumetrics_lighting_qualitySel: $("volumetrics_lighting_qualitySel"),
  water_lighting_qualitySel: $("water_lighting_qualitySel"),
  water_simulation_qualitySel: $("water_simulation_qualitySel"),
  water_surface_wave_sim_qualitySel: $("water_surface_wave_sim_qualitySel"),
  water_tessellation_qualitySel: $("water_tessellation_qualitySel"),
  world_height_shadow_qualitySel: $("world_height_shadow_qualitySel"),
  timecycle_qualitySel: $("timecycle_qualitySel"),
  texture_streaming_qualitySel: $("texture_streaming_qualitySel"),
  water_reflection_res_xSel: $("water_reflection_res_xSel"),
  water_reflection_res_ySel: $("water_reflection_res_ySel"),
  rainToggle: $("rainToggle"),
  placesStatus: $("placesStatus"), placesInstallBtn: $("placesInstallBtn"),
  savesStatus: $("savesStatus"),
  savesRefreshBtn: $("savesRefreshBtn"),
  savesOpenBtn: $("savesOpenBtn"),
  savesPickBtn: $("savesPickBtn"),
  propertiesStatus: $("propertiesStatus"),
  propertiesFilter: $("propertiesFilter"),
  propertiesSearch: $("propertiesSearch"),
  propertiesList: $("propertiesList"),
  errorScanBtn: $("errorScanBtn"), errorCopyBtn: $("errorCopyBtn"),
  errorCounts: $("errorCounts"), errorList: $("errorList"), errorReportOut: $("errorReportOut"),
  modsStatus: $("modsStatus"),
  modsOpenBtn: $("modsOpenBtn"),
  rainToggle2: $("rainToggle2"),
  logOut: $("logOut"), configOut: $("configOut"),
  everythingLogOut: $("everythingLogOut"),
  launchBtn: $("launchBtn"), stopBtn: $("stopBtn"), quitBtn: $("quitBtn"),
  runTimer: $("runTimer"), prepBarWrap: $("prepBarWrap"), prepBarFill: $("prepBarFill"), prepBarText: $("prepBarText"),
};

const PRESET_HINTS = {
  "3060-low-vram": {
    resolution: "1920x1080", frameRate: "60",
    text: "RTX 3060 low-VRAM: Series S profile at 1080p, 60 FPS cap. Maximum headroom for slideshow-free play on 16 GB RAM; raise the cap or resolution only if the overlay shows spare VRAM.",
  },
  "low-ram": {
    resolution: "1920x1080", frameRate: "30",
    text: "Low RAM (single stick): Series S at 1080p but capped to 30 FPS. The cap is the trick — steady streaming load, no VRAM/RAM spikes from uncapped frames. Turn mods off below if it still hitches.",
  },
  potato: {
    resolution: "1280x720", frameRate: "30",
    text: "Potato PC: Series S at 720p / 30 FPS — the 'turn everything down and it just runs' preset. Add mods-off below for maximum headroom on very weak machines.",
  },
  "series-s": {
    resolution: "", frameRate: "",
    text: "Series S profile with core-default resolution/cap. Good middle ground for the 3060 (12 GB).",
  },
  "series-x": {
    resolution: "", frameRate: "",
    text: "Series X profile: highest load. Watch VRAM in the F9 overlay on the 3060; drop back if you see hitching.",
  },
  smooth: {
    resolution: "1920x1080", frameRate: "120",
    text: "Good PCs: Series S at 1080p with a 120 FPS cap. On the 12 GB 3060, DLSS frame generation (F10 in-game) can push FPS higher still — watch VRAM in the overlay.",
    frame_generation: "2x", frame_generator: "dlss",
  },
  ultra: {
    resolution: "2560x1440", frameRate: "120",
    text: "Beast tuning: Series X profile at 1440p / 120 FPS for strong GPUs. If it stutters, drop to Smooth, keep frame pacing on, and Prepare shaders once.",
    frame_generation: "2x", frame_generator: "dlss",
  },
  ps5pro: {
    resolution: "", frameRate: "",
    text: "PS5 Pro look: Series X profile with every dial maxed — full textures, 150% draw distance and densities, ray reflections on. Built to look exactly like a PS5 Pro picture; expect stutter on a 3060. Drop to Ultra or Smooth for playable FPS.",
    upscaler: "dlss", texture_detail: "full", texture_sharpness: "sharp", sharpening: "1.0",
    draw_scale: "150", traffic_density: "150", crowd_density: "150",
    reflex: "boost", ray_reconstruction: true, raw_reflections: true, full_reflections: true,
    rt_mode: "hardware", weather_fix: true, first_person: false,
    depth_of_field: true, vignette: true, aim_vignette: true, dark_edges: true, heat_haze: true, rain_fix: true,
  },
  custom: {
    resolution: "", frameRate: "",
    text: "No console profile is passed to the core. Resolution/FPS fields still apply when filled in.",
  },
};

function applyPresetHint() {
  const hint = PRESET_HINTS[els.preset.value];
  $("presetHint").textContent = hint ? hint.text : "";
}

function presetShortLabel() {
  return els.preset.value === "ps5pro" ? "PS5 Pro look (Series X)" :
    els.preset.value === "series-x" || els.preset.value === "ultra" ? "Series X" :
    els.preset.value === "custom" ? "Custom" : "Series S";
}

// What the current mix came from ("Performance", a saved profile name…).
// Editing any dial afterwards flips it to Custom (see markCustom).
let settingsOrigin = "";
let settingsOriginBase = "";

function markOrigin(name) {
  settingsOrigin = name || "";
  settingsOriginBase = settingsOrigin;
}

function markCustom() {
  if (!settingsOrigin || settingsOrigin === "Custom") return;
  settingsOriginBase = settingsOrigin;
  settingsOrigin = "Custom";
  els.preset.value = "custom";
  refreshConsoleButtons();
}

function snapshotControls() {
  const snap = {};
  document.querySelectorAll("select, input").forEach((el) => {
    if (el.id) snap[el.id] = el.type === "checkbox" ? el.checked : el.value;
  });
  return snap;
}

function flashChangedControls(before) {
  document.querySelectorAll("select, input").forEach((el) => {
    if (!el.id || !(el.id in before)) return;
    const now = el.type === "checkbox" ? el.checked : el.value;
    if (now !== before[el.id]) {
      el.classList.remove("flash");
      void el.offsetWidth;
      el.classList.add("flash");
      setTimeout(() => el.classList.remove("flash"), 1700);
    }
  });
}

function profileStatus(msg, ok) {
  const el = $("profileStatus");
  if (el) { el.textContent = msg; el.className = "hint " + (ok ? "ok-line" : "warn-line"); }
}

function activeOriginText() {
  const base = presetShortLabel();
  if (settingsOrigin === "Custom") {
    return settingsOriginBase && settingsOriginBase !== "Custom"
      ? "Custom (edited from " + settingsOriginBase + ")" : "Custom";
  }
  return settingsOrigin || base;
}

function updateProfileSummary() {
  const res = els.resolution.value.trim() || "core default";
  const fps = els.frameRate.value.trim() ? els.frameRate.value.trim() + " FPS cap" : "no cap";
  $("profileSummary").textContent =
    "Active: " + activeOriginText() + " · " + res + " · " + fps + (els.pacing.checked ? " · pacing on" : " · pacing off") +
    (settingsOrigin === "Custom" ? " · pick a preset or quick profile to reset the mix" : "");
  updateLaunchSummary();
  updateHome();
}

// Rough VRAM estimate for the summary bar — deliberately a wide range,
// labelled rough. Resolution base, texture-detail & render-scale
// multipliers, FG / RR add-ons.
function updateLaunchSummary() {
  const el = $("launchSummary");
  if (!el) return;
  const hint = PRESET_HINTS[els.preset.value];
  const resText = els.resolution.value.trim() || (hint && hint.resolution) || "title default";
  let base = 4.2;
  if (/2160|4k/i.test(resText)) base = 9.5;
  else if (/1440/.test(resText)) base = 6.8;
  else if (/720/.test(resText)) base = 2.6;
  const tex = els.texDetailSel.value || "";
  if (/2 levels/i.test(tex)) base *= 0.55;
  else if (/1 level/i.test(tex)) base *= 0.75;
  else if (/full/i.test(tex)) base *= 1.1;
  const rsMult = { "1/2": 0.6, "2/3": 0.75, "3/4": 0.85, "5/6": 0.92, "7/8": 0.96, "9/10": 0.98 }[els.renderScaleSel.value || ""];
  if (rsMult) base *= rsMult;
  let est = base;
  if (els.fgSel.value && els.fgSel.value !== "off") est += 1.3;
  if (els.rrToggle.checked) est += 0.8;
  const lo = (est * 0.75).toFixed(1), hi = (est * 1.25).toFixed(1);
  const up = els.upscalerSel.value ? els.upscalerSel.value.toUpperCase() : "core default upscaler";
  const fg = els.fgSel.value && els.fgSel.value !== "off" ? "FG " + els.fgSel.value : "FG off";
  el.textContent = "Next launch: " + presetShortLabel() + " · " + resText + " · " + up + " · " + fg +
    " — est. " + lo + "–" + hi + " GB VRAM (rough). Launch dials apply on launch; F10-live dials (densities, FG, gamma…) also tweak instantly in game with F10.";
}

// --- Home screen ---
function updateHome() {
  const gameLine = $("homeGameLine");
  if (!gameLine) return;
  const g = els.gamePath.value.trim();
  gameLine.textContent = g ? "🎮 " + g.split(/[\\/]/).pop() : "🎮 No game set yet — Settings → Game → Browse…";
  $("homeProfileLine").textContent = "Profile: " + activeOriginText();
  const sum = $("launchSummary");
  $("homeSummaryLine").textContent = sum ? sum.textContent : "";
  const byOrigin = { "Max FPS": "low", "Balanced": "balanced", "Quality": "quality", "Stable driving": "stable", "Rescue (low-FPS fix)": "rescue" };
  const activeSimple = byOrigin[settingsOrigin] || "";
  document.querySelectorAll(".simple-preset-btn").forEach((b) => {
    b.classList.toggle("active", b.getAttribute("data-simple") === activeSimple);
  });
}

const SIMPLE_PRESETS = {
  low: { profile: "maxfps", note: "Low — Potato 720p/30 console, FSR at ½ render scale, textures 2 levels down, draw/traffic/crowd 50%, mods off, RT off. Softest picture, highest FPS." },
  balanced: { profile: "balanced", note: "Balanced — RTX 3060 low-VRAM 1080p/60 Series S, DLSS, full textures, frame generation 2× (FSR auto on RTX 30-series). Good looks, strong headroom." },
  quality: { profile: "quality", note: "Quality visuals — Ultra console profile, DLSS + FG 2× (FSR auto on RTX 30-series), full textures, Ray Reconstruction + full reflections. Best looks; heaviest — expect lower FPS on a 3060." },
  stable: { profile: "stable", note: "Stable 30 FPS (fast-driving troubleshooting) — starts conservative, every dial has a job: 1080p/30 cap steadies streaming load; DLSS renders cheaper; textures 1 level down cuts nearest-texture VRAM ~75%; draw/traffic/crowd 50% halves spawn load; batch pool 24 + subrender 8 smooth prep; 2048 MB RAM floor stops copy thrash on one stick; title-default stream speed avoids pressure spikes. No unofficial tweaks — raise ONE dial at a time and re-run the performance check." },
  rescue: { profile: "rescue", note: "Rescue — survival mix for ~12 FPS: Low-RAM 1080p/30 base, DLSS render 2/3, FSR FG 2×, textures 2 down, densities 35%, mods off, RAM floor. Raise dials back one at a time once stable." },
};

function applySimplePreset(key) {
  const sp = SIMPLE_PRESETS[key];
  if (!sp) return;
  const note = $("simplePresetNote");
  if (note) note.textContent = sp.note;
  applyQuickProfile(sp.profile);
}

// --- Fast-loading modes (storage/memory/streaming only; visuals untouched) ---
const LOADING_MODES = {
  default: {
    note: "Loading: Title default — every streaming/memory dial back to the core’s own defaults. Safest baseline; change one dial at a time from here.",
    fields: { streamSel: "", adaptiveToggle: false, keptMipsSel: "", ramFloorSel: "", driverCacheWarmToggle: false, filledLevelsToggle: false, cullFirstToggle: false, keepDrawnToggle: false, keepWorldToggle: false, quadPrewarmToggle: false, lazyToggle: false, keepPipelinesSel: "", gpuTimingToggle: false },
  },
  fast: {
    note: "Fast loading: Soft texture-stream speed (upgrades sooner when memory allows), adaptive mips on, 1024 MB kept mips, 2048 MB RAM floor for GPU copies. Visuals unchanged — this only speeds asset arrival. On a single 16 GB stick, watch the RAM tile in System.",
    fields: { streamSel: "soft", adaptiveToggle: true, keptMipsSel: "1024", ramFloorSel: "2048" },
  },
  preloaded: {
    note: "Preloaded: load-everything combo — streaming limit off, adaptive mips, 2048 MB kept mips, driver-cache warm, all preload switches on. First launch is slow (run Prepare shaders Full first!) and it holds a lot of RAM — risky on 16 GB. The game itself must live on an SSD for this to pay off.",
    fields: { prepareModeSel: "full", lazyToggle: false, keepPipelinesSel: "all", streamSel: "off", adaptiveToggle: true, keptMipsSel: "2048", driverCacheWarmToggle: true, filledLevelsToggle: true, cullFirstToggle: true, keepDrawnToggle: true, keepWorldToggle: true, quadPrewarmToggle: true, gpuTimingToggle: false },
  },
};

function applyLoadingMode(key) {
  const mode = LOADING_MODES[key];
  if (!mode) return;
  const note = $("simplePresetNote");
  if (note) note.textContent = mode.note;
  const before = snapshotControls();
  const beforeSettings = collect();
  for (const [id, val] of Object.entries(mode.fields)) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (el.type === "checkbox") el.checked = !!val; else el.value = val;
  }
  syncSliderLabels();
  flashChangedControls(before);
  markCustom();
  save();
  updateProfileSummary();
  showChangeSummary("Loading mode", beforeSettings, collect());
  document.querySelectorAll(".loading-mode-btn").forEach((b) => {
    b.classList.toggle("active", b.getAttribute("data-loading") === key);
  });
}

// --- Pre-launch health check ---
async function runHealthCheck() {
  const list = $("healthCheckList");
  if (!list) return;
  list.textContent = "Checking…";
  const lines = [];
  let s = null;
  try { s = await invoke("setup_status", { coreOverride: els.coreOverride.value.trim() }); } catch (e) {}
  let ram = null;
  try { ram = await invoke("ram_info"); } catch (e) {}
  const fmtGb = (v) => (v && v > 0 ? v.toFixed(1) + " GB" : "?");
  if (s) {
    lastSetupStatus = s;
    updateSysTiles();
    lines.push((s.core_found ? "✓ Core: present beside the launcher" : "✗ Core: not found — place crown.exe (or vodka.exe) beside crown-launcher.exe"));
    lines.push(s.game_path ? "✓ Game files: found (" + s.game_path + ")" : "⚠ Game not set/found — Settings → Game → Browse… or Find my game");
    if (s.game_drive_media === "HDD") {
      lines.push("⚠ Storage: the game is on a hard drive (HDD). Fast driving and texture streaming suffer badly on spinning disks — moving the game folder to an SSD is usually the single biggest loading fix. Crown will never move your files for you.");
    } else if (s.game_drive_media) {
      lines.push("✓ Storage: game drive is " + s.game_drive_media + " — good for streaming.");
    }
    lines.push("💾 Disk space: core drive " + fmtGb(s.core_free_gb) + " free · C: " + fmtGb(s.system_free_gb) + " free" +
      (s.system_free_gb > 0 && s.system_free_gb < 20 ? " — ⚠ keep ~20 GB free on C: for the pagefile" : ""));
    lines.push((s.missing_runtime && s.missing_runtime.length)
      ? "⚠ Runtime folders missing beside the core: " + s.missing_runtime.join(", ") + " — use Repair runtimes below"
      : "✓ Runtime folders beside the core: present");
    lines.push(s.game_running
      ? "⚠ The game is ALREADY RUNNING (its process was found) — close it before launching again, or saves/settings will fight."
      : "✓ Game process: not running");
    try {
      const mods = await invoke("list_mods");
      const on = mods.filter((m) => m.enabled).length;
      lines.push("🧩 Mods: " + mods.length + " .asi file(s) in the mods folder, " + on + " enabled" +
        (els.noMods.checked ? " — but “No mods” is ON, so the core skips them this launch" : ""));
    } catch (e) {}
    if (ram && ram.total_mb > 0) {
      lines.push("🧠 RAM: " + formatBytes(ram.free_mb * 1048576) + " free of " + formatBytes(ram.total_mb * 1048576) +
        (ram.free_mb < 4096 ? " — ⚠ close heavy apps before launching" : ""));
    }
    $("healthRepairBtn").hidden = !(s.missing_runtime && s.missing_runtime.length);
  } else {
    lines.push("Health check could not read the setup — try Refresh in Settings → Game.");
  }
  list.textContent = lines.join("\n");
}

// --- Mod testing ---
async function launchWithoutModsTest() {
  if (!els.noMods.checked) {
    const before = collect();
    els.noMods.checked = true;
    markCustom();
    await save();
    updateProfileSummary();
    showChangeSummary("Mod test (mods OFF)", before, collect());
    setStatus("Mods are OFF for this test launch. If the crash stops, re-enable one mod at a time in the Mods tab to find the culprit.");
  }
  els.launchBtn.click();
}

async function refreshModList() {
  const list = $("modTestList");
  if (!list) return;
  let mods = [];
  try { mods = await invoke("list_mods"); } catch (e) { list.textContent = "Could not list mods: " + e; return; }
  modListCache = mods;
  list.innerHTML = "";
  if (!mods.length) { list.textContent = "No .asi mods found in the mods folder beside the core."; renderModCombo(); return; }
  for (const m of mods) {
    const row = document.createElement("div");
    row.className = "mod-row";
    const left = document.createElement("span");
    left.className = "mod-name";
    left.textContent = m.name.replace(/\.disabled$/, "") + " (" + m.size_mb.toFixed(1) + " MB)";
    if (m.recent) {
      const b = document.createElement("span");
      b.className = "badge-recent";
      b.textContent = "recent";
      left.appendChild(b);
    }
    if (!m.enabled) {
      const b = document.createElement("span");
      b.className = "badge-off";
      b.textContent = "disabled";
      left.appendChild(b);
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "small";
    btn.textContent = m.enabled ? "Disable" : "Enable";
    btn.addEventListener("click", async () => {
      modChangeSnapshot = mods.map((x) => ({ name: x.name, enabled: x.enabled }));
      try {
        const msg = await invoke("set_mod_enabled", { name: m.name, enabled: !m.enabled });
        setStatus(msg + (m.enabled ? " — test-launch to see if the crash stops." : " — back on."));
        await refreshModList();
      } catch (e) { setStatus("Mod toggle failed: " + e); }
    });
    row.appendChild(left);
    row.appendChild(btn);
    list.appendChild(row);
  }
  renderModCombo();
}

// --- Before/after summary + Undo ---
let preChangeSnapshot = null;
try {
  const savedPrev = localStorage.getItem("crown.prevSettings");
  if (savedPrev) preChangeSnapshot = JSON.parse(savedPrev);
} catch (e) {}
const SETTINGS_LABELS = {
  preset: "Console preset", resolution: "Resolution", frame_rate: "FPS cap",
  upscaler: "Upscaler", frame_generation: "Frame generation", frame_generator: "FG generator",
  texture_detail: "Texture detail", texture_sharpness: "Texture sharpness", render_scale: "Render scale",
  draw_scale: "Draw distance", traffic_density: "Traffic density", crowd_density: "Crowd density",
  no_mods: "Mods", sharpening: "Sharpening", aniso: "Anisotropy", ray_reconstruction: "Ray Reconstruction",
  host_ram_floor_mb: "RAM floor", frame_batch_pool: "Frame batch pool", subrender_workers: "Subrender workers",
  stream_speed: "Texture streaming speed", adaptive_mips: "Adaptive texture limits", rt_mode: "RT mode",
  depth_of_field: "Depth of field", frame_pacing: "Frame pacing", high_priority: "Game priority",
  overlay_theme: "F9/F10 colors",
};
const PRESET_VALUE_NAMES = {
  potato: "Potato PC", "low-ram": "Low RAM", "3060-low-vram": "RTX 3060 Low VRAM",
  "series-s": "Series S", "series-x": "Series X", smooth: "Smooth", ultra: "Ultra",
  ps5pro: "PS5 Pro look", custom: "Custom",
};
function fmtSettingValue(key, v) {
  if (v === "" || v === undefined || v === null) return "(default)";
  if (v === true) return "on";
  if (v === false) return "off";
  if (key === "preset") return PRESET_VALUE_NAMES[v] || String(v);
  return String(v);
}
function diffSettings(before, after) {
  const parts = [];
  for (const k of Object.keys(after)) {
    if (JSON.stringify(before[k]) !== JSON.stringify(after[k])) {
      const label = SETTINGS_LABELS[k] || k.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
      parts.push(label + ": " + fmtSettingValue(k, before[k]) + " → " + fmtSettingValue(k, after[k]));
    }
  }
  return parts;
}
function showChangeSummary(title, before, after) {
  const bar = $("changeSummaryBar");
  if (!bar) return;
  const diffs = diffSettings(before, after);
  preChangeSnapshot = before;
  try { localStorage.setItem("crown.prevSettings", JSON.stringify(before)); } catch (e) {}
  if (diffs.length) {
    pendingChange = { title: title, before: before, after: after, diffs: diffs.slice(0, 12), createdAt: Date.now(), state: "awaiting-launch" };
    if (modChangeSnapshot) pendingChange.modSnapshot = modChangeSnapshot;
    savePendingChange();
  }
  renderCrashRecovery();
  $("changeSummaryText").textContent = diffs.length
    ? title + " changed " + diffs.length + " setting(s): " + diffs.slice(0, 8).join(" · ") +
      (diffs.length > 8 ? " · +" + (diffs.length - 8) + " more (pink flashes show them)" : "")
    : title + ": no effective changes.";
  bar.hidden = false;
  $("undoSettingsBtn").hidden = !diffs.length;
}

// --- Plain-English problem explanations (scanner) ---
const PROBLEM_EXPLAIN = [
  ["commit limit was only", "Likely the Windows pagefile is still small (custom size not Set, or no restart yet). Safe next step: Virtual Memory → Custom 16384/32768 on C: → Set → restart Windows, then relaunch."],
  ["commit headroom was only", "The game ran out of commit headroom while streaming. Safe next step: bigger C: pagefile (16/32 GB) plus a Windows restart."],
  ["ram free", "Background apps (browser!) are eating the single RAM stick. Safe next step: close heavy apps, then Launch with the Rescue profile."],
  ["produced 0.0 ms", "That frame-generation tech can't run on this GPU. Safe next step: pick FSR generators — or tap Rescue, it sets FSR FG for you."],
  ["hitch lines", "Long-frame spikes (mostly shader/streaming stalls). Safe next step: Prepare shaders (Full) once, keep ~20 GB free on C:, avoid alt-tabbing on first drives."],
  ["not found beside the launcher", "The core exe is missing next to Crown. Safe next step: put crown.exe (or vodka.exe) in the same folder as crown-launcher.exe."],
  ["game folder not set", "Crown doesn't know where the game is. Safe next step: Settings → Game → Browse… or Find my game."],
  ["runtime folders missing", "GPU runtime DLL folders beside the core are gone. Safe next step: the Repair runtimes button (downloads official files)."],
  ["free on the core drive", "Streaming needs fast free space. Safe next step: free up space on that drive (aim 20 GB+)."],
  ["free on the system drive", "Windows needs room for the pagefile on C:. Safe next step: free ~20 GB on C:."],
];
function explainProblem(p) {
  const low = String(p).toLowerCase();
  for (const [needle, tip] of PROBLEM_EXPLAIN) {
    if (low.includes(needle)) return tip;
  }
  return "Safe next step: try the Rescue profile, then Scan again — or copy the report and ask in chat.";
}

// --- System "at a glance" tiles ---
let lastSetupStatus = null;
async function updateSysTiles() {
  const tSetup = $("tileSetup");
  if (!tSetup) return;
  const s = lastSetupStatus;
  const ready = s && s.core_found && s.game_path && !(s.missing_runtime || []).length;
  tSetup.textContent = !s ? "…" : ready ? "✓ Ready" : "⚠ Setup";
  tSetup.style.color = s && !ready ? "var(--warn)" : "";
  const r = lastErrorReport;
  $("tileLog").textContent = r ? (r.errors.length + " err · " + (r.hitch_count || 0) + " hitch") : "—";
  $("tileNext").textContent = presetShortLabel();
  try {
    const ram = await invoke("ram_info");
    if (ram && ram.total_mb > 0) $("tileRam").textContent = formatBytes(ram.free_mb * 1048576) + " free";
  } catch (e) { /* advisory */ }
}

// --- 60-second performance check ---
const PERF_CHECKS_KEY = "crown.perfChecks";
let perfCheckState = null;
function loadPerfChecks() {
  try { return JSON.parse(localStorage.getItem(PERF_CHECKS_KEY) || "[]"); } catch (e) { return []; }
}
function renderPerfChecks() {
  const listEl = $("perfCheckList");
  if (!listEl) return;
  const checks = loadPerfChecks();
  listEl.innerHTML = "";
  const fmt = (c) => {
    const dt = c.avgDt ? " · avg frame " + c.avgDt + " ms · worst " + c.worstDt + " ms" : " · no long frames (smooth ✓)";
    const mem = (c.vramGb ? " · VRAM ~" + c.vramGb + " GB" : "") + (c.ramFreeMinGb ? " · RAM free min " + c.ramFreeMinGb + " GB" : "") + (c.crashLines ? " · ⚠ " + c.crashLines + " crash line(s)" : "");
    return c.when + " · " + c.label + " · " + c.secs + "s · " + c.hitches + " long frames (" + c.perMin + "/min)" + dt + mem;
  };
  const reversed = checks.slice().reverse();
  reversed.forEach((c, idx) => {
    const d = document.createElement("div");
    d.className = "perf-row";
    let text = fmt(c);
    const prev = reversed[idx + 1];
    if (prev) {
      const dPer = prev.perMin ? Math.round(((c.perMin - prev.perMin) / prev.perMin) * 100) : 0;
      text += " · vs previous: long frames/min " + (dPer > 0 ? "+" : "") + dPer + "%" +
        (c.avgDt && prev.avgDt ? " · avg frame " + (c.avgDt - prev.avgDt).toFixed(0) + " ms" : "");
    }
    d.textContent = text;
    listEl.appendChild(d);
  });
}
async function togglePerfCheck() {
  const btn = $("perfCheckBtn");
  const live = $("perfCheckLive");
  if (perfCheckState) { finishPerfCheck(); return; }
  let running = false;
  try { running = await invoke("is_running"); } catch (e) { /* advisory */ }
  if (!running) {
    if (live) live.textContent = "Launch the game first (Play), get to your test spot, then Start check.";
    return;
  }
  const label = [presetShortLabel(), els.resolution.value.trim() || "default res", els.upscalerSel.value || "default upscaler", els.fgSel.value ? "FG " + els.fgSel.value + "/" + (els.fgGenSel.value || "auto") : "FG off"].join(" · ");
  perfCheckState = { startedAt: Date.now(), seen: new Set(), seenCrash: new Set(), dts: [], vrams: [], ramFrees: [], crashLines: 0, label, timer: null };
  btn.textContent = "⏹ Stop check";
  if (live) live.textContent = "Recording… play your usual route for 60 s.";
  const tick = async () => {
    if (!perfCheckState) return;
    try {
      const raw = await invoke("read_log", { lines: 3000 });
      const text = String(raw).replace(/\x1b\[[0-9;]*m/g, "");
      for (const line of text.split("\n")) {
        const lowLine = line.toLowerCase();
        if (lowLine.includes("panic") || lowLine.includes("fatal") || lowLine.includes("access violation")) {
          const cts = line.slice(0, 24);
          if (!perfCheckState.seenCrash.has(cts)) { perfCheckState.seenCrash.add(cts); perfCheckState.crashLines++; }
          continue;
        }
        if (!line.includes("hitch:")) continue;
        const ts = line.slice(0, 24);
        if (perfCheckState.seen.has(ts)) continue;
        perfCheckState.seen.add(ts);
        const m = line.match(/dt_ms=([\d.]+)/);
        if (m) perfCheckState.dts.push(parseFloat(m[1]));
      }
      try { const v = await invoke("running_vram"); if (typeof v === "number" && v > 0) perfCheckState.vrams.push(v); } catch (e) {}
      try { const r = await invoke("ram_info"); if (r && r.free_mb > 0) perfCheckState.ramFrees.push(r.free_mb); } catch (e) {}
      const secs = Math.round((Date.now() - perfCheckState.startedAt) / 1000);
      if (live) live.textContent = "Recording… " + secs + "s · " + perfCheckState.dts.length + " long frames so far";
      if (secs >= 60) finishPerfCheck();
    } catch (e) { /* advisory */ }
  };
  perfCheckState.timer = setInterval(tick, 2000);
  tick();
}
function finishPerfCheck() {
  const st = perfCheckState;
  if (!st) return;
  clearInterval(st.timer);
  perfCheckState = null;
  const btn = $("perfCheckBtn");
  if (btn) btn.textContent = "▶ Start 60s check";
  const secs = Math.max(1, Math.round((Date.now() - st.startedAt) / 1000));
  const dts = st.dts;
  const avg = dts.length ? dts.reduce((a, b) => a + b, 0) / dts.length : null;
  const rec = {
    when: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    label: st.label, secs,
    hitches: dts.length,
    perMin: +(dts.length / secs * 60).toFixed(1),
    avgDt: avg ? +avg.toFixed(1) : null,
    worstDt: dts.length ? +Math.max(...dts).toFixed(1) : null,
    vramGb: st.vrams && st.vrams.length ? +(st.vrams.reduce((a, b) => a + b, 0) / st.vrams.length / 1024).toFixed(1) : null,
    ramFreeMinGb: st.ramFrees && st.ramFrees.length ? +(Math.min(...st.ramFrees) / 1024).toFixed(1) : null,
    crashLines: st.crashLines || 0,
  };
  const checks = loadPerfChecks();
  checks.push(rec);
  try { localStorage.setItem(PERF_CHECKS_KEY, JSON.stringify(checks.slice(-6))); } catch (e) {}
  renderPerfChecks();
  const live = $("perfCheckLive");
  if (live) live.textContent = "Check saved: " + rec.hitches + " long frames in " + secs + "s (" + rec.perMin + "/min)" +
    (rec.avgDt ? " · avg " + rec.avgDt + " ms · worst " + rec.worstDt + " ms" : " · no long frames — smooth ✓") +
    (rec.crashLines ? " ⚠ " + rec.crashLines + " crash line(s) during the check — see the crash summary in System." : "") +
    ". Change one thing, re-run the same spot, compare below.";
}

// --- Benchmark route test-and-tune loop + crash recovery + mod combos ---
// Same route/duration/settings -> baseline -> one dial at a time -> plain
// verdicts. A crash in a launched run that followed a settings change
// offers a one-click revert to the snapshot saved before that change.
const PENDING_CHANGE_KEY = "crown.pendingChange";
const LAST_GOOD_SETTINGS_KEY = "crown.lastKnownGoodSettings";
const LAST_GOOD_MODS_KEY = "crown.lastKnownGoodMods";
const BENCH_ROUTE_KEY = "crown.benchRoute";
const BENCH_RUNS_KEY = "crown.benchRuns";
const BENCH_ACTIVE_KEY = "crown.benchActive";
const MOD_COMBO_KEY = "crown.modComboState";
function lsGet(key, def) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch (e) { return def; }
}
function lsSet(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
function lsDel(key) { try { localStorage.removeItem(key); } catch (e) {} }
function stripAnsiText(t) { return String(t).replace(/\x1b\[[0-9;]*m/g, ""); }
function avgOf(arr) { return arr && arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null; }
function pctOf(arr, p) {
  if (!arr || !arr.length) return null;
  const sorted = arr.slice().sort((a, b) => a - b);
  const i = Math.min(sorted.length - 1, Math.max(0, Math.floor((p / 100) * sorted.length)));
  return +sorted[i].toFixed(1);
}
function settingsDiffFiltered(before, after) {
  if (!before || !after) return [];
  const b = Object.assign({}, before), a = Object.assign({}, after);
  for (const k of ["game_path", "core_override", "saves_data_dir", "matrix_rain"]) { delete b[k]; delete a[k]; }
  // Editing any dial flips the preset selector to "custom" (origin marking,
  // not a graphics change) — don't count that as a second change.
  if (a.preset === "custom") { delete b.preset; delete a.preset; }
  return diffSettings(b, a);
}
function parseFpsFromLine(line) {
  let m = line.match(/\bfps=([0-9]+(?:\.[0-9]+)?)/i);
  if (m) return parseFloat(m[1]);
  m = line.match(/([0-9]+(?:\.[0-9]+)?)\s*fps\b/i);
  if (m && /ms\/frame|interval/.test(line)) return parseFloat(m[1]);
  m = line.match(/\bfps\s+([0-9]+(?:\.[0-9]+)?)/i);
  if (m && /ms\/frame|interval|frame/i.test(line)) return parseFloat(m[1]);
  return null;
}
function numAfterKey(line, key) {
  const m = line.match(new RegExp("(?:^|\\s)" + key + "=(-?[0-9]+(?:\\.[0-9]+)?)"));
  return m ? parseFloat(m[1]) : null;
}
async function currentModsSnapshot() {
  try { const mods = await invoke("list_mods"); if (mods && mods.length) modListCache = mods; return mods || []; }
  catch (e) { return modListCache || []; }
}
function baseModName(name) { return String(name).replace(/\.disabled$/, ""); }
function modsEnabledNames(mods) { return (mods || []).filter((m) => m.enabled).map((m) => baseModName(m.name)); }

// Crash-recovery state
let pendingChange = lsGet(PENDING_CHANGE_KEY, null);
let lastKnownGoodSettings = lsGet(LAST_GOOD_SETTINGS_KEY, null);
let lastKnownGoodMods = lsGet(LAST_GOOD_MODS_KEY, null);
let lastSavedSettings = null;
let suppressNextPending = false;
let activeLaunchAt = null;
let intentionalStop = false;
let modListCache = [];
let modChangeSnapshot = null;

function savePendingChange() {
  if (pendingChange) lsSet(PENDING_CHANGE_KEY, pendingChange); else lsDel(PENDING_CHANGE_KEY);
}
function renderCrashRecovery() {
  const bar = $("crashRecoveryBar");
  if (!bar) return;
  const show = !!(pendingChange && pendingChange.state === "crashed" && pendingChange.before);
  bar.hidden = !show;
  const modsBtn = $("crashRestoreModsBtn");
  if (modsBtn) modsBtn.hidden = !show || !(pendingChange && (pendingChange.modSnapshot || pendingChange.lastGoodMods));
  if (!show) return;
  const diffs = (pendingChange.diffs || []).join(" · ");
  $("crashRecoveryText").textContent =
    "Last launch crashed after “" + (pendingChange.title || "a settings change") + "”" +
    (diffs ? " (" + diffs + ")" : "") +
    ". Restore the settings saved just before that change? Your game/saves paths stay untouched." +
    (pendingChange.reason ? " " + pendingChange.reason : "");
}
function markPendingCrashed(reason) {
  if (!pendingChange) {
    if (!lastKnownGoodSettings) { renderCrashRecovery(); return; }
    pendingChange = {
      title: "the last launch’s settings", before: lastKnownGoodSettings, after: collect(),
      diffs: settingsDiffFiltered(lastKnownGoodSettings, collect()),
      createdAt: Date.now(), state: "crashed", reason: reason || "",
    };
  } else {
    pendingChange.state = "crashed";
    if (reason) pendingChange.reason = reason;
  }
  if (modChangeSnapshot && !pendingChange.modSnapshot) pendingChange.modSnapshot = modChangeSnapshot;
  if (!pendingChange.modSnapshot && lastKnownGoodMods) pendingChange.lastGoodMods = lastKnownGoodMods;
  savePendingChange();
  renderCrashRecovery();
}
async function scanCrashLog() {
  let text = "";
  try { text = stripAnsiText(await invoke("read_log", { lines: 4000 })); }
  catch (e) { return { strong: 0, errors: 0, crashLines: [] }; }
  const crashLines = [];
  let errors = 0;
  for (const line of text.split("\n")) {
    const low = line.toLowerCase();
    if (low.includes("exception filter")) continue; // startup handler-install line, not a crash
    if (/panic|fatal|access violation|stack overflow/.test(low) || (low.includes("crash") && !low.includes("no crash") && !low.includes("crash-free"))) {
      crashLines.push(line.trim().slice(0, 220));
    } else if (/error|failed to|exception/.test(low)) {
      errors++;
    }
  }
  return { strong: crashLines.length, errors, crashLines };
}
function onGameLaunched() {
  activeLaunchAt = Date.now();
  intentionalStop = false;
  if (pendingChange) {
    pendingChange.state = "launched";
    pendingChange.launchStartedAt = activeLaunchAt;
    savePendingChange();
  }
  if (modComboState && modComboState.pending) {
    modComboState.startedAt = activeLaunchAt;
    lsSet(MOD_COMBO_KEY, modComboState);
  }
  if (benchLaunchPending) startBenchLoadingPoll();
  if (invAutoEnabled()) startInvestigationSession("launch");
}
async function onGameExited() {
  const hasCombo = !!(modComboState && modComboState.pending);
  if (!activeLaunchAt && !benchState && !hasCombo) return;
  const runtimeSec = activeLaunchAt ? (Date.now() - activeLaunchAt) / 1000 : null;
  const info = await scanCrashLog();
  const crashed = !intentionalStop && (info.strong > 0 || (runtimeSec !== null && runtimeSec < 30 && info.errors > 0));
  if (benchState) finishBenchRun({ exited: true, crashed: info.strong > 0 });
  if (hasCombo) finishModCombo(crashed, info, runtimeSec);
  finalizeInvestigation(crashed, info);
  if (crashed) {
    markPendingCrashed(info.strong ? "Crown found " + info.strong + " crash line(s) in the log." : "The game exited within " + Math.round(runtimeSec || 0) + "s with errors in the log.");
  } else if (!intentionalStop) {
    lastKnownGoodSettings = (pendingChange && pendingChange.after) || lastSavedSettings || collect();
    lsSet(LAST_GOOD_SETTINGS_KEY, lastKnownGoodSettings);
    lastSavedSettings = lastKnownGoodSettings;
    try {
      const mods = await currentModsSnapshot();
      if (mods.length) {
        lastKnownGoodMods = mods.map((m) => ({ name: m.name, enabled: m.enabled }));
        lsSet(LAST_GOOD_MODS_KEY, lastKnownGoodMods);
      }
    } catch (e) {}
    if (pendingChange) { pendingChange = null; savePendingChange(); }
    modChangeSnapshot = null;
    renderCrashRecovery();
  }
  activeLaunchAt = null;
}
async function restoreModSnapshot(snap) {
  if (!snap || !snap.length) return;
  let mods = [];
  try { mods = await invoke("list_mods"); } catch (e) { return; }
  for (const entry of snap) {
    const cur = mods.find((m) => baseModName(m.name) === baseModName(entry.name));
    if (cur && cur.enabled !== entry.enabled) {
      try { await invoke("set_mod_enabled", { name: cur.name, enabled: entry.enabled }); } catch (e) {}
    }
  }
}
async function restorePendingPrevious() {
  if (!pendingChange || !pendingChange.before) return;
  const modsSnap = pendingChange.modSnapshot || pendingChange.lastGoodMods;
  const title = pendingChange.title || "settings change";
  const snap = snapshotControls();
  apply(pendingChange.before);
  flashChangedControls(snap);
  markCustom();
  suppressNextPending = true;
  await save();
  lastSavedSettings = collect();
  if (modsSnap) await restoreModSnapshot(modsSnap);
  pendingChange = null;
  savePendingChange();
  preChangeSnapshot = null;
  lsDel("crown.prevSettings");
  const bar = $("changeSummaryBar");
  if (bar) bar.hidden = true;
  renderCrashRecovery();
  updateProfileSummary();
  await refreshModList();
  setStatus("Previous settings restored (reverted: " + title + "). Relaunch to confirm the crash is gone.");
}
function keepPendingChange() {
  pendingChange = null;
  savePendingChange();
  lastKnownGoodSettings = collect();
  lsSet(LAST_GOOD_SETTINGS_KEY, lastKnownGoodSettings);
  renderCrashRecovery();
  setStatus("Kept the changed settings — they are the starting point if recovery is offered again.");
}
async function checkPendingCrashOnStartup() {
  if (pendingChange && pendingChange.state === "launched" && pendingChange.launchStartedAt) {
    const info = await scanCrashLog();
    if (info.strong > 0) markPendingCrashed("Found the previous launch’s log after restarting Crown: " + info.strong + " crash line(s).");
  }
  renderCrashRecovery();
}

// --- Benchmark route ---
let benchRoute = lsGet(BENCH_ROUTE_KEY, null);
let benchRuns = lsGet(BENCH_RUNS_KEY, []);
let benchState = null;
let benchLaunchPending = null;
let benchLoadingSec = null;
let benchLoadTimer = null;
let benchStartArmed = false;
let benchRouteSaveArmed = false;
let benchClearArmed = false;

function benchLive(text) { const el = $("benchLive"); if (el) el.textContent = text; }
function routeSignature(r) { return r ? [r.name, r.start, r.path, r.durationSec].join("|") : ""; }
function readRouteInputs() {
  return {
    name: ($("benchRouteName").value.trim() || "My benchmark route"),
    start: $("benchRouteStart").value.trim(),
    path: $("benchRoutePath").value.trim(),
    durationSec: parseInt($("benchDurationSel").value, 10) || 60,
  };
}
function fillBenchRouteInputs() {
  if (!benchRoute) return;
  $("benchRouteName").value = benchRoute.name || "My benchmark route";
  $("benchRouteStart").value = benchRoute.start || "";
  $("benchRoutePath").value = benchRoute.path || "";
  $("benchDurationSel").value = String(benchRoute.durationSec || 60);
}
function baselineRun() {
  return benchRoute && benchRoute.baselineRunId ? benchRuns.find((r) => r.id === benchRoute.baselineRunId) || null : null;
}
function renderBenchRouteInfo() {
  const el = $("benchRouteInfo");
  if (!el) return;
  if (!benchRoute) { el.textContent = "No route saved yet — name it, save it, then record a baseline."; return; }
  const base = baselineRun();
  const edited = routeSignature(readRouteInputs()) !== routeSignature(benchRoute);
  el.textContent = "Route: “" + benchRoute.name + "” · Start: " + (benchRoute.start || "(not written)") +
    " · Drive: " + (benchRoute.path || "(not written)") + " · " + benchRoute.durationSec + "s" +
    (base ? " · ✓ Baseline recorded (" + new Date(base.id).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + ")" : " · no baseline yet — first completed run becomes it") +
    (edited ? " · ⚠ route boxes edited — press Save route" : "");
}
function saveBenchRouteFromInputs() {
  const r = readRouteInputs();
  const btn = $("benchSaveRouteBtn");
  if (benchRoute && benchRoute.baselineRunId && routeSignature(r) !== routeSignature(benchRoute) && !benchRouteSaveArmed) {
    benchRouteSaveArmed = true;
    if (btn) btn.textContent = "Save route changes (resets baseline)";
    benchLive("Route changed. Saving it resets the old baseline (different route = old baseline no longer comparable). Press again to confirm.");
    return;
  }
  benchRouteSaveArmed = false;
  if (btn) btn.textContent = "Save route";
  const keepBaseline = benchRoute && routeSignature(r) === routeSignature(benchRoute) ? benchRoute.baselineRunId : null;
  const keepSettings = benchRoute && routeSignature(r) === routeSignature(benchRoute) ? benchRoute.baselineSettings : null;
  benchRoute = Object.assign({}, r, { baselineRunId: keepBaseline, baselineSettings: keepSettings });
  lsSet(BENCH_ROUTE_KEY, benchRoute);
  renderBenchRouteInfo();
  benchLive("Route saved: “" + r.name + "” — " + r.durationSec + "s. Now Launch, get to the start spot, and Start recording for the baseline.");
}
function saveBenchRuns() { lsSet(BENCH_RUNS_KEY, benchRuns.slice(-30)); benchRuns = benchRuns.slice(-30); }
function benchVerdict(run, base) {
  if (run.crashed) return "This change caused instability — the run crashed or the game quit early. Use ↩ Restore previous settings above, then retest the same route.";
  if (!base) return run.completed
    ? "Baseline recorded. From here, change exactly one dial, run the same route, and compare against this."
    : "Baseline run stopped early — run the full " + run.plannedSec + "s next time so the baseline is trustworthy.";
  const parts = [];
  let improved = false, worsened = false;
  if (base.driveMode && run.driveMode && base.driveMode !== run.driveMode) {
    parts.push("drive test differs (" + driveModeLabel(run.driveMode) + " vs baseline " + driveModeLabel(base.driveMode) + ") — this compares speed on the same route, not a settings change");
  }
  if (run.avgFps && base.avgFps) {
    const d = (run.avgFps - base.avgFps) / base.avgFps;
    if (d >= 0.05) { parts.push("FPS improved (" + base.avgFps + " → " + run.avgFps + " avg)"); improved = true; }
    else if (d <= -0.05) { parts.push("FPS dropped (" + base.avgFps + " → " + run.avgFps + " avg)"); worsened = true; }
    else parts.push("FPS unchanged (" + base.avgFps + " → " + run.avgFps + " avg)");
  } else {
    parts.push("FPS not measured from the log in one of these runs — spikes/memory below still count");
  }
  if (base.perMin === 0 && run.perMin === 0) parts.push("no frame spikes in either run");
  else if (run.perMin <= base.perMin * 0.8) { parts.push("frame spikes improved (" + base.perMin + "/min → " + run.perMin + "/min)"); improved = true; }
  else if (run.perMin >= base.perMin * 1.2 && run.perMin > base.perMin) { parts.push("more frame spikes (" + base.perMin + "/min → " + run.perMin + "/min)"); worsened = true; }
  else parts.push("frame spikes about the same (" + base.perMin + "/min → " + run.perMin + "/min)");
  if (run.loadingSec !== null && run.loadingSec !== undefined && base.loadingSec !== null && base.loadingSec !== undefined) {
    const d = run.loadingSec - base.loadingSec;
    if (d <= -2) { parts.push("first-frames proxy improved by ~" + Math.abs(d).toFixed(0) + "s (auto timing to first rendered frames — not fully loaded)"); improved = true; }
    else if (d >= 2) { parts.push("first-frames proxy slower by ~" + d.toFixed(0) + "s"); worsened = true; }
    else parts.push("first-frames proxy unchanged");
  } else {
    parts.push("first-frames timing missing for at least one run (use Launch & time loading; world-visible/playable are separate manual markers)");
  }
  if (run.vramAvgGb && base.vramAvgGb) {
    const d = run.vramAvgGb - base.vramAvgGb;
    if (d >= 0.8) { parts.push("VRAM up ~" + d.toFixed(1) + " GB"); worsened = true; }
    else if (d <= -0.8) parts.push("VRAM lower by ~" + Math.abs(d).toFixed(1) + " GB");
  }
  if (run.ramFreeMinGb && base.ramFreeMinGb && run.ramFreeMinGb <= base.ramFreeMinGb - 1) {
    parts.push("least free RAM dropped to " + run.ramFreeMinGb + " GB"); worsened = true;
  }
  if (!run.completed) parts.push("run stopped early — comparison is rough");
  if (run.settingsChangedDuringRun) parts.push("settings changed mid-run — rerun for a clean verdict");
  if (run.changeDiffs && run.changeDiffs.length > 1) parts.push("⚠ " + run.changeDiffs.length + " changes vs baseline — not a clean one-change test");
  let head;
  if (improved && !worsened) head = "Improvement worth keeping — save it as best-known below.";
  else if (worsened && !improved) head = "Worse on this route — revert to baseline/best-known.";
  else if (improved && worsened) head = "Mixed result — keep only if it feels better on the route.";
  else head = "No measurable change.";
  return head + " " + parts.join("; ") + ".";
}
function benchSummaryText(run) {
  const bits = [];
  bits.push(new Date(run.id).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  bits.push(run.isBaseline ? "BASELINE" : (run.changeDiffs && run.changeDiffs.length ? run.changeDiffs[0] : "same settings"));
  bits.push(run.secs + "s");
  if (run.driveMode) bits.push(run.driveMode === "fast" ? "[FAST driving]" : run.driveMode === "normal" ? "[normal driving]" : "[free drive]");
  bits.push(run.avgFps ? "avg " + run.avgFps + " FPS" : "FPS —");
  bits.push(run.perMin + " spikes/min");
  if (run.worstDt) bits.push("worst " + run.worstDt + "ms");
  bits.push(run.loadingSec !== null && run.loadingSec !== undefined ? "first-frames ~" + run.loadingSec + "s (auto proxy)" : "first-frames not timed");
  if (run.milestones) {
    if (run.milestones.worldVisibleSec !== null && run.milestones.worldVisibleSec !== undefined) bits.push("world visible ~" + Math.round(run.milestones.worldVisibleSec) + "s (marked)");
    if (run.milestones.playableSec !== null && run.milestones.playableSec !== undefined) bits.push("playable ~" + Math.round(run.milestones.playableSec) + "s (marked)");
  }
  if (run.vramAvgGb) bits.push("VRAM ~" + run.vramAvgGb + " GB");
  if (run.ramFreeMinGb) bits.push("RAM free min " + run.ramFreeMinGb + " GB");
  if (run.crashed) bits.push("⚠ CRASHED");
  if (!run.completed && !run.crashed) bits.push("(stopped early)");
  return bits.join(" · ");
}
function renderBenchRuns() {
  const list = $("benchRunsList");
  if (!list) return;
  list.innerHTML = "";
  if (!benchRuns.length) { list.innerHTML = "<div class=\"hint\">No benchmark runs yet.</div>"; return; }
  benchRuns.slice().reverse().forEach((run) => {
    const row = document.createElement("div");
    row.className = "bench-row";
    const sum = document.createElement("div");
    sum.className = "bench-summary";
    sum.textContent = benchSummaryText(run);
    const verd = document.createElement("div");
    verd.className = "bench-verdict";
    verd.textContent = run.verdict || "";
    const acts = document.createElement("div");
    acts.className = "bench-actions";
    const bestBtn = document.createElement("button");
    bestBtn.type = "button";
    bestBtn.className = "small";
    bestBtn.textContent = "★ Save as best-known profile";
    bestBtn.disabled = !!run.crashed;
    bestBtn.title = run.crashed ? "Crashed runs can't be saved as best-known" : "Save this run's exact settings as a named profile";
    bestBtn.addEventListener("click", () => saveRunAsBest(run));
    const loadBtn = document.createElement("button");
    loadBtn.type = "button";
    loadBtn.className = "small";
    loadBtn.textContent = "Load these settings";
    loadBtn.addEventListener("click", () => loadRunSettings(run));
    acts.appendChild(bestBtn);
    acts.appendChild(loadBtn);
    row.appendChild(sum);
    row.appendChild(verd);
    row.appendChild(acts);
    list.appendChild(row);
  });
}
async function saveRunAsBest(run) {
  const nameEl = $("benchBestProfileName");
  const name = (nameEl && nameEl.value.trim()) || (run.routeName + " best-known");
  try {
    const msg = await invoke("save_profile", { name, settings: run.settings });
    await refreshProfiles(name);
    setStatus("Saved best-known profile “" + name + "” ✓" + (msg ? " " + msg : "") + " — load it any time from the profile list.");
    benchLive("Best-known saved as “" + name + "”. Load it from the profile list when you want this exact mix back.");
  } catch (e) { setStatus("Save best-known failed: " + e); }
}
async function loadRunSettings(run) {
  const before = collect();
  const snap = snapshotControls();
  apply(run.settings);
  flashChangedControls(snap);
  markCustom();
  await save();
  updateProfileSummary();
  showChangeSummary("Benchmark run settings loaded", before, collect());
  benchLive("Loaded that run’s settings (applies next launch). Press Check my one change to see how it differs from baseline.");
}
function checkBenchChange() {
  const el = $("benchChangeStatus");
  const base = baselineRun();
  if (!base) {
    if (el) el.textContent = "No baseline yet — record the first full route run, then change one dial.";
    return;
  }
  const diffs = settingsDiffFiltered(base.settings, collect());
  if (el) el.textContent = diffs.length === 0
    ? "No settings differ from baseline — this next run repeats the baseline (useful to check run-to-run variance)."
    : diffs.length === 1
      ? "One change ready: " + diffs[0] + ". Run the same route/start/duration and compare below."
      : "⚠ " + diffs.length + " changes vs baseline: " + diffs.slice(0, 4).join(" · ") + (diffs.length > 4 ? " · …" : "") + " — revert all but one for a clean test (or accept a rougher comparison).";
}
function startBenchLoadingPoll() {
  if (benchLoadTimer) clearInterval(benchLoadTimer);
  const startedAt = activeLaunchAt || Date.now();
  benchLoadTimer = setInterval(async () => {
    {
      try {
        if (!(await invoke("is_running"))) { clearInterval(benchLoadTimer); benchLoadTimer = null; return; }
        const text = stripAnsiText(await invoke("read_log", { lines: 2500 }));
        const firstFrame = text.split("\n").some((line) => {
          return parseFpsFromLine(line) !== null || /(?:^|\s)dt_ms=|hitch:|first frame/i.test(line);
        });
        if (firstFrame) {
          benchLoadingSec = +((Date.now() - startedAt) / 1000).toFixed(1);
          if (invSession && invSession.milestones.firstFramesSec === null && invSession.source === "launch") {
            invSession.milestones.firstFramesSec = benchLoadingSec;
            persistInvSession();
          }
          clearInterval(benchLoadTimer);
          benchLoadTimer = null;
          benchLive("Loading timed: ~" + benchLoadingSec + "s from launch to first frames (proxy — the core logs frames once it is rendering). Get to the route start, then Start route recording.");
        } else if (Date.now() - startedAt > 180000) {
          clearInterval(benchLoadTimer);
          benchLoadTimer = null;
          benchLaunchPending = null;
          benchLive("Loading timer: no frame lines in the log after 3 minutes — start recording anyway; loading will show as not timed.");
        }
      } catch (e) { /* advisory */ }
    }
  }, 1500);
}
async function launchBenchRun() {
  let already = false;
  try { already = await invoke("is_running"); } catch (e) {}
  if (already) {
    benchLive("Game is already running — loading can't be timed for this session. Get to the route start spot and press Start route recording (loading will show as not timed).");
    return;
  }
  benchLaunchPending = { at: Date.now() };
  benchLoadingSec = null;
  benchLive("Launching — the loading timer starts when the game process starts. If the low-RAM guard asks you to click Launch again, do it; the timer still starts at process launch.");
  els.launchBtn.click();
}
function serializeBenchState(st) {
  const copy = {};
  for (const k of Object.keys(st)) {
    if (["timer", "ticking", "finishing"].includes(k)) continue;
    copy[k] = st[k];
  }
  copy.seen = Array.from(st.seen || []).slice(-10000);
  copy.seenCrash = Array.from(st.seenCrash || []);
  return copy;
}
function resetBenchButtons() {
  const btn = $("benchRunBtn");
  if (btn) btn.textContent = "▶ Start route recording";
  benchStartArmed = false;
}
async function benchSampleLog() {
  const st = benchState;
  if (!st) return;
  let raw = "";
  try { raw = await invoke("read_log", { lines: 6000 }); } catch (e) { raw = ""; }
  const text = stripAnsiText(raw);
  for (const line of text.split("\n")) {
    const key = line.slice(0, 32);
    if (st.seen.has(key)) continue;
    st.seen.add(key);
    if (st.seen.size > 20000) st.seen = new Set(Array.from(st.seen).slice(-10000));
    const low = line.toLowerCase();
    if (/panic|fatal|access violation|stack overflow/.test(low) || (low.includes("crash") && !low.includes("exception filter"))) {
      if (!st.seenCrash.has(key)) { st.seenCrash.add(key); st.crashLines++; }
      continue;
    }
    const fps = parseFpsFromLine(line);
    if (fps !== null && fps > 0 && fps < 1000) st.fps.push(fps);
    const dt = numAfterKey(line, "dt_ms");
    const isHitch = low.includes("hitch:");
    if (dt !== null && dt > 0) {
      if (isHitch) st.hitchDts.push(dt); else st.regDts.push(dt);
    }
    if (fps !== null || dt !== null) { if (!st.firstFrameAt) st.firstFrameAt = Date.now(); }
    const ramFree = numAfterKey(line, "pc_ram_free_mb");
    if (ramFree !== null && ramFree > 0) st.ramFreeMbs.push(ramFree);
    const committed = numAfterKey(line, "committed_mb");
    if (committed !== null && committed > 0) st.committedMbs.push(committed);
    const card = numAfterKey(line, "card_mb");
    if (card !== null && card > 0) st.cardMbs.push(card);
  }
}
async function benchTick() {
  const st = benchState;
  if (!st || st.ticking) return;
  st.ticking = true;
  try {
    await benchSampleLog();
    try { const v = await invoke("running_vram"); if (typeof v === "number" && v > 0) st.vrams.push(v); } catch (e) {}
    try { const r = await invoke("ram_info"); if (r && r.free_mb > 0) st.ramFreeMbs.push(r.free_mb); } catch (e) {}
    let running = true;
    try { running = await invoke("is_running"); } catch (e) {}
    const elapsed = (Date.now() - st.startedAt) / 1000;
    if (!running) { finishBenchRun({ exited: true, crashed: st.crashLines > 0 }); return; }
    const fpsAvg = avgOf(st.fps);
    benchLive("Recording route… " + Math.round(elapsed) + "s / " + st.plannedSec + "s · " +
      (fpsAvg ? "avg ~" + fpsAvg.toFixed(1) + " FPS · " : "FPS — · ") +
      st.hitchDts.length + " spikes so far · drive the saved route, then hands off at the planned finish.");
    if (elapsed >= st.plannedSec) finishBenchRun({ completedAuto: true });
  } catch (e) { /* advisory */ } finally { st.ticking = false; }
}
async function startBenchRun() {
  if (benchState) return;
  if (!benchRoute || routeSignature(readRouteInputs()) !== routeSignature(benchRoute)) {
    benchLive("Save the route first (route name/start/drive/duration) — recording needs a fixed route to compare against.");
    const b = $("benchSaveRouteBtn"); if (b) b.focus();
    return;
  }
  let running = false;
  try { running = await invoke("is_running"); } catch (e) {}
  if (!running) {
    benchLive("The game isn't running (per Crown). Launch first — “Launch & time loading” also times the load — get to your saved start spot, then Start recording.");
    return;
  }
  const settings = collect();
  const mods = await currentModsSnapshot();
  const base = baselineRun();
  const diffs = base ? settingsDiffFiltered(base.settings, settings) : [];
  const btn = $("benchRunBtn");
  if (base && diffs.length > 1 && !benchStartArmed) {
    benchStartArmed = true;
    if (btn) btn.textContent = "Start anyway (" + diffs.length + " changes!)";
    benchLive("⚠ " + diffs.length + " settings differ from baseline: " + diffs.slice(0, 3).join(" · ") + ". This won't isolate one change. Press Start again to record anyway, or revert all but one dial.");
    return;
  }
  benchStartArmed = false;
  benchState = {
    id: Date.now(),
    routeName: benchRoute.name,
    routeSig: routeSignature(benchRoute),
    plannedSec: benchRoute.durationSec,
    driveMode: currentDriveMode(),
    startedAt: Date.now(),
    settings: settings,
    settingsLabel: activeOriginText(),
    modsEnabled: modsEnabledNames(mods),
    noMods: els.noMods.checked,
    changeDiffs: diffs,
    isBaselineCandidate: !base,
    loadingSec: benchLoadingSec,
    firstFrameAt: null,
    seen: new Set(), seenCrash: new Set(),
    fps: [], regDts: [], hitchDts: [], vrams: [], ramFreeMbs: [], committedMbs: [], cardMbs: [],
    crashLines: 0, timer: null, ticking: false, finishing: false,
  };
  benchLoadingSec = null;
  lsSet(BENCH_ACTIVE_KEY, serializeBenchState(benchState));
  if (btn) btn.textContent = "⏹ Stop route recording";
  benchLive(benchState.isBaselineCandidate
    ? "Recording BASELINE — " + benchState.plannedSec + "s from your start spot. Same drive as saved; hands off at the finish."
    : "Recording — comparing against baseline (" + (diffs.length ? diffs.join(" · ") : "no change") + "). " + benchState.plannedSec + "s.");
  benchState.timer = setInterval(benchTick, 2000);
  benchTick();
}
function toggleBenchRun() {
  if (benchState) { finishBenchRun({ userStop: true }); return; }
  startBenchRun();
}
function finishBenchRun(opts) {
  opts = opts || {};
  const st = benchState;
  if (!st || st.finishing) return;
  st.finishing = true;
  if (st.timer) clearInterval(st.timer);
  benchState = null;
  resetBenchButtons();
  const secs = Math.max(1, Math.round((Date.now() - st.startedAt) / 1000));
  const crashed = !!opts.crashed || st.crashLines > 0;
  const completed = !crashed && secs >= st.plannedSec * 0.9;
  const fpsAvg = avgOf(st.fps);
  const regAvg = avgOf(st.regDts);
  const avgFps = fpsAvg ? +fpsAvg.toFixed(1) : (regAvg ? +(1000 / regAvg).toFixed(1) : null);
  const hitchSorted = st.hitchDts.slice().sort((a, b) => a - b);
  const changedDuring = settingsDiffFiltered(st.settings, collect());
  const base = st.isBaselineCandidate ? null : baselineRun();
  const run = {
    id: st.id,
    when: new Date(st.id).toLocaleString(),
    routeName: st.routeName,
    routeSig: st.routeSig,
    plannedSec: st.plannedSec,
    driveMode: st.driveMode || "free",
    milestones: invSession ? Object.assign({}, invSession.milestones) : null,
    secs: secs,
    completed: completed,
    crashed: crashed,
    isBaseline: !!st.isBaselineCandidate && completed && !crashed,
    settings: st.settings,
    settingsLabel: st.settingsLabel,
    modsEnabled: st.modsEnabled,
    noMods: st.noMods,
    changeDiffs: st.changeDiffs,
    settingsChangedDuringRun: changedDuring.length > 0,
    changedDuring: changedDuring,
    avgFps: avgFps,
    fpsSamples: st.fps.length,
    regDtAvg: regAvg ? +regAvg.toFixed(1) : null,
    hitchCount: st.hitchDts.length,
    perMin: +(st.hitchDts.length / secs * 60).toFixed(1),
    hitchAvgDt: hitchSorted.length ? +(avgOf(hitchSorted)).toFixed(1) : null,
    hitchP95Dt: pctOf(hitchSorted, 95),
    worstDt: hitchSorted.length ? +hitchSorted[hitchSorted.length - 1].toFixed(1) : null,
    spikes65: st.hitchDts.filter((d) => d >= 65).length,
    spikes100: st.hitchDts.filter((d) => d >= 100).length,
    loadingSec: st.loadingSec !== null && st.loadingSec !== undefined ? st.loadingSec : null,
    vramAvgGb: st.vrams.length ? +(avgOf(st.vrams) / 1024).toFixed(1) : null,
    vramMaxGb: st.vrams.length ? +(Math.max.apply(null, st.vrams) / 1024).toFixed(1) : null,
    ramFreeMinGb: st.ramFreeMbs.length ? +(Math.min.apply(null, st.ramFreeMbs) / 1024).toFixed(1) : null,
    committedMaxGb: st.committedMbs.length ? +(Math.max.apply(null, st.committedMbs) / 1024).toFixed(1) : null,
    cardMaxGb: st.cardMbs.length ? +(Math.max.apply(null, st.cardMbs) / 1024).toFixed(1) : null,
    crashLines: st.crashLines || 0,
  };
  run.verdict = benchVerdict(run, base);
  benchRuns.push(run);
  if (run.isBaseline && benchRoute && routeSignature(benchRoute) === run.routeSig) {
    benchRoute.baselineRunId = run.id;
    benchRoute.baselineSettings = run.settings;
    lsSet(BENCH_ROUTE_KEY, benchRoute);
  }
  saveBenchRuns();
  lsDel(BENCH_ACTIVE_KEY);
  renderBenchRuns();
  renderBenchRouteInfo();
  benchLive("Run saved: " + benchSummaryText(run) + ". Verdict: " + run.verdict);
  renderInvestigation();
  if (crashed) markPendingCrashed("The benchmark route run crashed (" + st.crashLines + " crash line(s) captured).");
}
async function recoverBenchOnStartup() {
  const saved = lsGet(BENCH_ACTIVE_KEY, null);
  if (!saved || benchState) return;
  benchState = Object.assign({}, saved, {
    seen: new Set(saved.seen || []), seenCrash: new Set(saved.seenCrash || []),
    timer: null, ticking: false, finishing: false,
  });
  await benchSampleLog();
  finishBenchRun({ exited: true, crashed: benchState.crashLines > 0 });
  benchLive("Recovered an interrupted benchmark recording from before Crown closed — saved as a stopped-early/crashed run below. Retest the route when ready.");
}

// --- Mod combination tester ---
let modComboState = lsGet(MOD_COMBO_KEY, null);
function renderModCombo() {
  const sel = $("modComboSel");
  if (sel) {
    const cur = sel.value;
    const names = [];
    for (const m of modListCache) {
      const b = baseModName(m.name);
      if (!names.includes(b)) names.push(b);
    }
    sel.innerHTML = "";
    if (!names.length) {
      const o = document.createElement("option");
      o.value = "";
      o.textContent = "No .asi mods found";
      sel.appendChild(o);
    } else {
      names.forEach((n) => {
        const o = document.createElement("option");
        o.value = n;
        o.textContent = n;
        sel.appendChild(o);
      });
      if (names.includes(cur)) sel.value = cur;
    }
  }
  const res = $("modComboResults");
  if (res) {
    res.innerHTML = "";
    const results = (modComboState && modComboState.results) || [];
    if (!results.length) {
      const d = document.createElement("div");
      d.className = "hint";
      d.textContent = "No combination tests yet.";
      res.appendChild(d);
    } else {
      results.slice().reverse().forEach((r) => {
        const d = document.createElement("div");
        d.className = "mod-combo-result";
        const strong = document.createElement("strong");
        strong.textContent = r.label + (r.crashed ? " — ⚠ crashed" : " — ran clean");
        const rest = document.createElement("span");
        rest.textContent = " · " + r.verdict;
        d.appendChild(strong);
        d.appendChild(rest);
        res.appendChild(d);
      });
    }
  }
}
function modComboVerdict(st, crashed) {
  const results = (st && st.results) || [];
  if (st.mode === "base") {
    return crashed
      ? "Base game crashed with mods OFF — mods are not the (only) cause. Next: Rescue profile, Prepare shaders (Full), Repair runtimes, then retest base."
      : "Base game (no mods) ran clean — now test each suspect mod alone (step 2).";
  }
  if (st.mode === "single") {
    return crashed
      ? st.selected + " alone crashed — prime suspect. Leave it disabled and test the other mods alone."
      : st.selected + " alone ran clean — not sufficient by itself to explain a crash.";
  }
  if (!crashed) return "All mods together ran clean.";
  const singleCrashes = results.filter((r) => r.mode === "single" && r.crashed);
  if (results.some((r) => r.mode === "single")) {
    return singleCrashes.length
      ? "All-together crashed and " + singleCrashes.map((r) => r.selected).join(", ") + " crashed alone too — start with that one."
      : "Every tested mod alone was clean — likely a combination conflict. Add mods back one at a time (newest first) until it breaks.";
  }
  return "All together crashed. Test each mod alone (step 2) to separate a single bad mod from a combination conflict.";
}
function finishModCombo(crashed, info, runtimeSec) {
  const st = modComboState;
  if (!st || !st.pending) return;
  st.pending = false;
  st.finishedAt = Date.now();
  st.crashed = !!crashed;
  const verdict = modComboVerdict(st, !!crashed);
  st.results = (st.results || []).filter((r) => r.label !== st.label);
  st.results.push({
    label: st.label, mode: st.mode, selected: st.selected || null,
    at: Date.now(), crashed: !!crashed, verdict: verdict,
    runtimeSec: runtimeSec !== null && runtimeSec !== undefined ? Math.round(runtimeSec) : null,
  });
  st.results = st.results.slice(-12);
  lsSet(MOD_COMBO_KEY, st);
  renderModCombo();
  const status = $("modComboStatus");
  if (status) status.textContent = verdict + " When finished testing, press “Restore my previous mod setup”.";
  if (crashed && !pendingChange) markPendingCrashed("The mod test launch crashed (“" + st.label + "”).");
  renderCrashRecovery();
}
async function setModsForCombo(mode) {
  if (modComboState && modComboState.pending) { setStatus("A mod test launch is still pending — stop the game or wait for it to exit first."); return; }
  let running = false;
  try { running = await invoke("is_running"); } catch (e) {}
  if (running) { setStatus("Stop the game first — mod files shouldn't change while it's loaded."); return; }
  const selected = mode === "single" ? $("modComboSel").value : null;
  if (mode === "single" && !selected) { setStatus("Pick a mod first, then test it alone."); return; }
  let mods = [];
  try { mods = await invoke("list_mods"); } catch (e) { setStatus("Could not list mods: " + e); return; }
  modListCache = mods;
  if (!modComboState) modComboState = { results: [] };
  if (!modComboState.previous) {
    modComboState.previous = mods.map((m) => ({ name: m.name, enabled: m.enabled }));
    modComboState.previousNoMods = els.noMods.checked;
  }
  modChangeSnapshot = modComboState.previous;
  for (const m of mods) {
    const want = mode === "base" ? false : mode === "single" ? baseModName(m.name) === selected : true;
    if (m.enabled !== want) {
      try { await invoke("set_mod_enabled", { name: m.name, enabled: want }); }
      catch (e) { setStatus("Mod toggle failed: " + e); }
    }
  }
  const beforeSettings = collect();
  els.noMods.checked = mode === "base";
  markCustom();
  await save();
  updateProfileSummary();
  if (mode === "base") showChangeSummary("Mod test: base game (no mods)", beforeSettings, collect());
  modComboState.pending = true;
  modComboState.mode = mode;
  modComboState.selected = selected;
  modComboState.startedAt = null;
  modComboState.label = mode === "base" ? "Base game (no mods)" : mode === "single" ? "Only " + selected : "All mods together";
  lsSet(MOD_COMBO_KEY, modComboState);
  await refreshModList();
  renderModCombo();
  setStatus("Testing “" + modComboState.label + "” — Launching… If the game closes/crashes, Crown records the result here. Restore your previous setup when done.");
  els.launchBtn.click();
}
async function restoreModCombo() {
  const st = modComboState;
  if (!st || !st.previous) { setStatus("No saved pre-test mod setup to restore."); return; }
  await restoreModSnapshot(st.previous);
  els.noMods.checked = !!st.previousNoMods;
  markCustom();
  await save();
  updateProfileSummary();
  st.previous = null;
  st.previousNoMods = null;
  st.pending = false;
  lsSet(MOD_COMBO_KEY, st);
  await refreshModList();
  renderModCombo();
  setStatus("Previous mod setup restored exactly (files + No-mods switch). Nothing was deleted.");
}
async function recoverModComboOnStartup() {
  const st = modComboState;
  if (!st || !st.pending) return;
  const info = await scanCrashLog();
  finishModCombo(info.strong > 0, info, null);
}



// --- Crash & stutter investigation mode ---
// Rolling telemetry tape (FPS/spikes, RAM/VRAM, disk) + player markers
// (Ctrl+Shift+M hotkey or button) + manual loading milestones. Preserved
// with the crash report when the game closes unexpectedly; the focused
// report suggests a safe next test instead of claiming a cause.
const INV_SESSION_KEY = "crown.invSession";
const LAST_INV_KEY = "crown.lastInvestigation";
let invSession = lsGet(INV_SESSION_KEY, null);
let lastInvestigation = lsGet(LAST_INV_KEY, null);
let invTimer = null;
let invTickBusy = false;
let invSeen = new Set();
let invLastSample = null;
let invDiskAt = 0;
let invStarting = false;

function invElapsed(st) {
  if (!st) return 0;
  return +(((st.endedAt || Date.now()) - st.launchAt) / 1000).toFixed(1);
}
function fmtSecs(v) { return v === null || v === undefined ? "not timed" : Math.round(v) + "s"; }
function fmtMb(mb) { return mb === null || mb === undefined ? "—" : (mb / 1024).toFixed(1) + " GB"; }
function driveModeLabel(m) {
  return m === "fast" ? "Fast driving" : m === "normal" ? "Normal driving" : "Free drive";
}
function currentDriveMode() {
  const sel = $("benchDriveSel");
  return sel ? sel.value : "free";
}
function invAutoEnabled() {
  const t = $("invAutoToggle");
  if (t) return t.checked;
  const saved = lsGet("crown.invAuto", null);
  return saved === null ? true : !!saved;
}
function persistInvSession() {
  if (invSession) lsSet(INV_SESSION_KEY, invSession); else lsDel(INV_SESSION_KEY);
}
function stopInvTimer() {
  if (invTimer) { clearInterval(invTimer); invTimer = null; }
}
async function startInvestigationSession(source) {
  if (invSession || invStarting) return invSession;
  invStarting = true;
  let mods = [];
  try { mods = await currentModsSnapshot(); } catch (e) {}
  let settings = null;
  try { settings = collect(); } catch (e) {}
  const now = Date.now();
  invSession = {
    id: now,
    source: source || "manual",
    startedAt: now,
    launchAt: activeLaunchAt || now,
    label: source === "launch" ? "Auto-recorded launch" : "Manual investigation",
    settingsLabel: settings ? activeOriginText() : "",
    settings: settings,
    modsEnabled: modsEnabledNames(mods),
    noMods: els.noMods.checked,
    markers: [],
    milestones: { firstFramesSec: benchLoadingSec, worldVisibleSec: null, playableSec: null },
    samples: [],
    relevantLines: [],
    disk: null,
    endedAt: null,
    crashed: null,
    interrupted: false,
    trend: null,
    crashLines: [],
  };
  invSeen = new Set();
  invLastSample = null;
  invDiskAt = 0;
  persistInvSession();
  stopInvTimer();
  invTimer = setInterval(invTick, 3000);
  invStarting = false;
  invTick();
  renderInvestigation();
  return invSession;
}
async function invTick() {
  const st = invSession;
  if (!st || invTickBusy) return;
  invTickBusy = true;
  try {
    const sample = { elapsed: invElapsed(st), clock: new Date().toLocaleTimeString() };
    let fpsArr = [], regArr = [], spikes = 0, worstDt = null, committedMax = null;
    let raw = "";
    try { raw = await invoke("read_log", { lines: 4000 }); } catch (e) { raw = ""; }
    const text = stripAnsiText(raw);
    for (const line of text.split("\n")) {
      const key = line.slice(0, 32);
      if (invSeen.has(key)) continue;
      invSeen.add(key);
      const low = line.toLowerCase();
      const fps = parseFpsFromLine(line);
      if (fps !== null && fps > 0 && fps < 1000) fpsArr.push(fps);
      const dt = numAfterKey(line, "dt_ms");
      if (dt !== null && dt > 0) {
        if (low.includes("hitch:")) { spikes++; worstDt = worstDt === null ? dt : Math.max(worstDt, dt); }
        else regArr.push(dt);
      }
      const committed = numAfterKey(line, "committed_mb");
      if (committed !== null && committed > 0) committedMax = committedMax === null ? committed : Math.max(committedMax, committed);
      if ((low.includes("hitch:") || /panic|fatal|access violation|error|failed to/.test(low)) && !low.includes("exception filter")) {
        st.relevantLines.push(line.trim().slice(0, 240));
        if (st.relevantLines.length > 120) st.relevantLines.splice(0, st.relevantLines.length - 120);
      }
    }
    sample.fpsAvg = fpsArr.length ? +avgOf(fpsArr).toFixed(1) : null;
    sample.dtAvg = regArr.length ? +avgOf(regArr).toFixed(1) : null;
    sample.spikes = spikes;
    sample.worstDt = worstDt === null ? null : +worstDt.toFixed(1);
    sample.committedMb = committedMax;
    try { const v = await invoke("running_vram"); sample.vramMb = (typeof v === "number" && v > 0) ? Math.round(v) : null; } catch (e) { sample.vramMb = null; }
    try {
      const r = await invoke("ram_info");
      sample.ramFreeMb = r && r.free_mb > 0 ? Math.round(r.free_mb) : null;
      sample.ramTotalMb = r && r.total_mb > 0 ? Math.round(r.total_mb) : null;
    } catch (e) {}
    if (Date.now() - invDiskAt > 60000) {
      invDiskAt = Date.now();
      try {
        const su = await invoke("setup_status", { coreOverride: els.coreOverride.value.trim() });
        st.disk = {
          coreFreeGb: su.core_free_gb > 0 ? +su.core_free_gb.toFixed(1) : null,
          systemFreeGb: su.system_free_gb > 0 ? +su.system_free_gb.toFixed(1) : null,
          media: su.game_drive_media || "",
        };
      } catch (e) {}
    }
    if (st.disk) {
      sample.diskCoreFreeGb = st.disk.coreFreeGb;
      sample.diskSystemFreeGb = st.disk.systemFreeGb;
    }
    st.samples.push(sample);
    if (st.samples.length > 240) st.samples.splice(0, st.samples.length - 240);
    invLastSample = sample;
    if (benchLoadingSec !== null && benchLoadingSec !== undefined && st.milestones.firstFramesSec === null) {
      st.milestones.firstFramesSec = benchLoadingSec;
    }
    persistInvSession();
    renderInvestigationLive();
  } catch (e) { /* advisory */ } finally { invTickBusy = false; }
}
function markerContext() {
  const st = invSession;
  if (!st) return {};
  const nowE = invElapsed(st);
  const win = st.samples.filter((x) => x.elapsed >= nowE - 30);
  const spikes30 = win.reduce((a, x) => a + (x.spikes || 0), 0);
  const fpsVals = win.map((x) => x.fpsAvg).filter((x) => x !== null && x !== undefined);
  const vramVals = win.map((x) => x.vramMb).filter((x) => x !== null && x !== undefined);
  const ramVals = win.map((x) => x.ramFreeMb).filter((x) => x !== null && x !== undefined);
  return {
    spikes30: spikes30,
    fpsAvg30: fpsVals.length ? +avgOf(fpsVals).toFixed(1) : null,
    vramStartMb: vramVals.length ? vramVals[0] : null,
    vramEndMb: vramVals.length ? vramVals[vramVals.length - 1] : (invLastSample ? invLastSample.vramMb : null),
    ramFreeStartMb: ramVals.length ? ramVals[0] : null,
    ramFreeEndMb: ramVals.length ? ramVals[ramVals.length - 1] : (invLastSample ? invLastSample.ramFreeMb : null),
    fpsNow: invLastSample ? invLastSample.fpsAvg : null,
    dtNow: invLastSample ? invLastSample.dtAvg : null,
  };
}
async function addInvestigationMarker(source) {
  if (!invSession) await startInvestigationSession(source === "hotkey" ? "marker-key" : "marker-button");
  const st = invSession;
  if (!st) return;
  const marker = {
    id: Date.now(),
    elapsed: invElapsed(st),
    clock: new Date().toLocaleTimeString(),
    source: source || "button",
    context: markerContext(),
    lines: [],
  };
  st.markers.push(marker);
  try {
    const text = stripAnsiText(await invoke("read_log", { lines: 2500 }));
    marker.lines = text.split("\n")
      .filter((line) => {
        const low = line.toLowerCase();
        return (low.includes("hitch:") || /panic|fatal|access violation|error|failed to/.test(low)) && !low.includes("exception filter");
      })
      .slice(-12)
      .map((line) => line.trim().slice(0, 240));
  } catch (e) {}
  persistInvSession();
  renderInvestigation();
  const ctx = marker.context;
  const live = $("invLive");
  if (live) live.textContent = "⚑ Marked at " + fmtSecs(marker.elapsed) + " (" + marker.clock + ") — spikes in prior 30s: " +
    (ctx.spikes30 || 0) + ", FPS ~" + (ctx.fpsNow !== null && ctx.fpsNow !== undefined ? ctx.fpsNow : "—") +
    ", VRAM " + fmtMb(ctx.vramEndMb) + ", free RAM " + fmtMb(ctx.ramFreeEndMb) + ". Keep driving; the tape keeps the lead-up.";
}
async function setInvestigationMilestone(field) {
  if (!invSession) await startInvestigationSession("milestone");
  const st = invSession;
  if (!st) return;
  st.milestones[field] = invElapsed(st);
  persistInvSession();
  renderInvestigation();
  const label = field === "worldVisibleSec" ? "World visible" : "Playable";
  setStatus(label + " marked at " + fmtSecs(st.milestones[field]) + " after launch (manual milestone — first-frames stays the separate auto proxy).");
}
function telemetryTrend(samples) {
  if (!samples || samples.length < 4) return null;
  const third = Math.max(2, Math.floor(samples.length / 3));
  const first = samples.slice(0, third), last = samples.slice(-third);
  const avgK = (arr, k) => {
    const vals = arr.map((x) => x[k]).filter((x) => x !== null && x !== undefined);
    return vals.length ? avgOf(vals) : null;
  };
  const diffGb = (k) => {
    const a = avgK(first, k), b = avgK(last, k);
    return a === null || b === null ? null : +(((b - a) / 1024)).toFixed(1);
  };
  const ramA = avgK(first, "ramFreeMb"), ramB = avgK(last, "ramFreeMb");
  return {
    samples: samples.length,
    fpsFirst: avgK(first, "fpsAvg"),
    fpsLast: avgK(last, "fpsAvg"),
    vramRiseGb: diffGb("vramMb"),
    committedRiseGb: diffGb("committedMb"),
    ramFreeDropGb: (ramA === null || ramB === null) ? null : +(((ramA - ramB) / 1024)).toFixed(1),
    spikesTotal: samples.reduce((a, x) => a + (x.spikes || 0), 0),
  };
}
function driveCompareText() {
  const runsOf = (m) => benchRuns.filter((r) => r.driveMode === m);
  const latestDone = (m) => {
    const done = runsOf(m).filter((r) => r.completed);
    return done.length ? done[done.length - 1] : null;
  };
  const n = latestDone("normal"), f = latestDone("fast");
  const crashN = runsOf("normal").filter((r) => r.crashed).length;
  const crashF = runsOf("fast").filter((r) => r.crashed).length;
  if (!n && !f) return "Normal vs fast driving: no labelled route runs yet — run the same route twice (Drive test = Normal, then Fast) and Crown compares them here.";
  const fmtRun = (r) => r ? ("avg " + (r.avgFps || "—") + " FPS · " + r.perMin + " spikes/min · worst " + (r.worstDt || "—") + "ms · VRAM ~" + (r.vramAvgGb || "—") + " GB") : "no completed run yet";
  const lines = ["Normal vs fast driving (labelled route runs, same route/settings family):",
    "NORMAL: " + fmtRun(n) + " · crashed in " + crashN + " run(s)",
    "FAST: " + fmtRun(f) + " · crashed in " + crashF + " run(s)"];
  if (n && f) {
    if (crashF > 0 && crashN === 0) lines.push("Crashes so far appear only in FAST runs — a speed-related pattern worth a mods-off fast retest (suggestion, not proof of cause).");
    else if (crashN > 0 && crashF === 0) lines.push("Crashes so far appear only in NORMAL runs — the fast/slow label is not the trigger here; compare settings/mods instead.");
    else if (f.perMin > n.perMin * 1.5 && f.perMin > n.perMin) lines.push("FAST driving spikes noticeably more (" + n.perMin + " → " + f.perMin + "/min) — streaming load rises with speed; try one step down in draw/textures or Fast-streaming loading, then retest FAST.");
    else lines.push("No strong normal-vs-fast difference in the latest completed runs — change one dial and retest BOTH speeds.");
  }
  const inv = lastInvestigation || invSession;
  if (inv && inv.trend) {
    const t = inv.trend;
    lines.push("Last recorded session trend: VRAM " + (t.vramRiseGb >= 0 ? "+" : "") + (t.vramRiseGb === null ? "—" : t.vramRiseGb) +
      " GB, free RAM " + (t.ramFreeDropGb === null ? "—" : (t.ramFreeDropGb >= 0 ? "−" : "+") + Math.abs(t.ramFreeDropGb)) +
      " GB over the run (" + t.samples + " samples, " + t.spikesTotal + " spikes).");
  }
  return lines.join("\n");
}
function suggestedNextTest(inv, trend) {
  const modsOn = !!(inv.modsEnabled && inv.modsEnabled.length && !inv.noMods);
  const markers = inv.markers || [];
  const lastMarker = markers.length ? markers[markers.length - 1] : null;
  if (inv.crashed && modsOn) {
    return "Repeat the identical route at the same speed with mods disabled (Mods → Launch without mods test), everything else unchanged. Clean there + crash with mods narrows it to mods; then re-enable one at a time. (If it still crashes mods-off, try Rescue on the identical route.)";
  }
  if (inv.crashed && !modsOn) {
    return "This run was already mods-off: try the Rescue profile on the identical fast route. If clean, raise one dial at a time with the benchmark loop; if Rescue also crashes, check the health card (disk/files) and Repair runtimes.";
  }
  if (trend && ((trend.vramRiseGb !== null && trend.vramRiseGb >= 0.8) || (trend.committedRiseGb !== null && trend.committedRiseGb >= 1.5) || (trend.ramFreeDropGb !== null && trend.ramFreeDropGb >= 2))) {
    return "Memory climbed during this run (see trend line). Retry the identical route as a short 30s test: clean-and-short points at slow accumulation while streaming; then compare Fast streaming vs Preloaded loading modes on the full route.";
  }
  if (lastMarker && lastMarker.context && (lastMarker.context.spikes30 || 0) >= 3) {
    return "Spikes clustered in the 30s before your marker. Retry the identical route at normal speed (Drive test = Normal): clean at normal but spiky at fast points at speed/streaming load — then retest fast with draw distance or textures one step down.";
  }
  if (inv.disk && inv.disk.media === "HDD") {
    return "The game drive is an HDD (see disk line). The safest big lever is the same route after moving the game to an SSD; meanwhile compare Fast streaming loading mode and keep ~20 GB free on C:.";
  }
  return "Repeat the identical route, speed and settings once more. If it doesn't reproduce, the marker time/place is your clue to watch; if it does, run the identical route with mods disabled next.";
}
function buildInvestigationReport(inv) {
  if (!inv) {
    return "No investigation recorded yet. Launch the game (telemetry auto-records) or press Start investigation, then drive — press Ctrl+Shift+M when a hitch/problem happens.";
  }
  const trend = inv.trend || telemetryTrend(inv.samples || []);
  const markers = inv.markers || [];
  const lastMarker = markers.length ? markers[markers.length - 1] : null;
  const lines = [];
  lines.push("CRASH & STUTTER INVESTIGATION — “crashes when driving fast”");
  lines.push("Session: " + inv.label + " · started " + new Date(inv.startedAt).toLocaleTimeString() +
    " · lasted " + fmtSecs(invElapsed(inv)) +
    " · settings: " + (inv.settingsLabel || "unknown") +
    " · mods: " + (inv.noMods ? "OFF (No mods)" : (inv.modsEnabled && inv.modsEnabled.length ? inv.modsEnabled.join(", ") : "none enabled")));
  lines.push("Outcome: " + (inv.crashed ? "⚠ CRASHED / closed unexpectedly" : inv.interrupted ? "interrupted (Crown closed mid-session)" : "ended without a crash signal") +
    (inv.crashLines && inv.crashLines.length ? " · " + inv.crashLines.length + " crash line(s) in log" : ""));
  if (lastMarker) {
    const c = lastMarker.context || {};
    lines.push("Last event: player marker at " + fmtSecs(lastMarker.elapsed) + " (" + lastMarker.clock + ", via " + lastMarker.source + ")");
    lines.push("Just before it (prior 30s of tape): " + (c.spikes30 || 0) + " spike(s) · avg FPS " + (c.fpsAvg30 === null || c.fpsAvg30 === undefined ? "—" : c.fpsAvg30) +
      " · VRAM " + fmtMb(c.vramStartMb) + " → " + fmtMb(c.vramEndMb) +
      " · free RAM " + fmtMb(c.ramFreeStartMb) + " → " + fmtMb(c.ramFreeEndMb));
    if (lastMarker.lines && lastMarker.lines.length) {
      lines.push("Log lines around the marker:");
      lastMarker.lines.slice(-8).forEach((l) => lines.push("  " + l));
    }
  } else if (inv.crashed) {
    lines.push("Last event: the crash/exit itself — no player marker was pressed this session (Ctrl+Shift+M marks the spot next time).");
    if (trend) lines.push("Tape before exit: " + trend.spikesTotal + " spikes over " + trend.samples + " samples; FPS ~" +
      (trend.fpsFirst ? Math.round(trend.fpsFirst) : "—") + " → ~" + (trend.fpsLast ? Math.round(trend.fpsLast) : "—") + " (first→last third).");
  }
  if (trend) {
    lines.push("Memory trend (first third vs last third of tape): VRAM " + (trend.vramRiseGb === null ? "—" : (trend.vramRiseGb >= 0 ? "+" : "") + trend.vramRiseGb + " GB") +
      " · committed " + (trend.committedRiseGb === null ? "—" : (trend.committedRiseGb >= 0 ? "+" : "") + trend.committedRiseGb + " GB") +
      " · free RAM change " + (trend.ramFreeDropGb === null ? "—" : (trend.ramFreeDropGb >= 0 ? "−" : "+") + Math.abs(trend.ramFreeDropGb) + " GB"));
  } else {
    lines.push("Memory trend: not enough samples this session.");
  }
  const ms = inv.milestones || {};
  lines.push("Loading milestones (labelled — don't mix them up): first frames AUTO-PROXY " + fmtSecs(ms.firstFramesSec) +
    " (core rendering, NOT fully loaded) · world visible " + fmtSecs(ms.worldVisibleSec) + " (marked by player) · playable " + fmtSecs(ms.playableSec) + " (marked by player)");
  if (inv.disk) {
    lines.push("Disk at run: core drive " + (inv.disk.coreFreeGb === null ? "?" : inv.disk.coreFreeGb + " GB") + " free · C: " +
      (inv.disk.systemFreeGb === null ? "?" : inv.disk.systemFreeGb + " GB") + " free · game drive " + (inv.disk.media || "unknown type"));
  }
  const rel = (inv.crashLines && inv.crashLines.length ? inv.crashLines : []).concat(inv.relevantLines || []).slice(-12);
  if (rel.length) {
    lines.push("Relevant log lines (latest):");
    rel.forEach((l) => lines.push("  " + l));
  }
  lines.push("Markers this session: " + markers.length + (markers.length ? " at " + markers.map((m) => fmtSecs(m.elapsed)).join(", ") : ""));
  lines.push("Suggested safe next test: " + suggestedNextTest(inv, trend));
  lines.push("(Suggestion only — a hypothesis to test, not a diagnosed cause.)");
  return lines.join("\n");
}
function renderInvestigationLive() {
  const live = $("invLive");
  if (!live || !invSession) return;
  const s = invLastSample;
  const bits = ["Recording… " + fmtSecs(invElapsed(invSession)) + " elapsed"];
  if (s) {
    bits.push("FPS " + (s.fpsAvg === null || s.fpsAvg === undefined ? "—" : s.fpsAvg) +
      " · spikes " + (s.spikes || 0) + " recently" +
      " · VRAM " + fmtMb(s.vramMb) + " · free RAM " + fmtMb(s.ramFreeMb));
  }
  bits.push(invSession.markers.length + " marker(s) — Ctrl+Shift+M marks a hitch");
  live.textContent = bits.join(" · ");
}
function renderInvestigation() {
  const active = invSession;
  const inv = active || lastInvestigation;
  const toggle = $("invToggleBtn");
  if (toggle) toggle.textContent = active ? "⏹ Stop investigation" : "▶ Start investigation";
  const live = $("invLive");
  if (live && !active) {
    live.textContent = lastInvestigation
      ? "Last investigation ended " + new Date(lastInvestigation.endedAt || lastInvestigation.startedAt).toLocaleTimeString() +
        (lastInvestigation.crashed ? " (crashed — tape preserved below)" : " (no crash signal)") + ". Launch again or Start investigation for a fresh tape."
      : "Not recording. Launch the game (telemetry auto-records), or press Start investigation, then drive your problem route.";
  }
  const msEl = $("invMilestones");
  if (msEl) {
    const ms = inv ? (inv.milestones || {}) : {};
    let text = "Loading milestones: first frames (auto proxy — NOT fully loaded): " + fmtSecs(ms.firstFramesSec) +
      " · world visible (you mark it): " + fmtSecs(ms.worldVisibleSec) +
      " · playable (you mark it): " + fmtSecs(ms.playableSec);
    if (inv && inv.disk) {
      text += " · disk: core " + (inv.disk.coreFreeGb === null ? "?" : inv.disk.coreFreeGb + " GB") + " free, C: " +
        (inv.disk.systemFreeGb === null ? "?" : inv.disk.systemFreeGb + " GB") + " free" +
        (inv.disk.media ? " (" + inv.disk.media + ")" : "");
    }
    msEl.textContent = text;
  }
  const markersEl = $("invMarkers");
  if (markersEl) {
    markersEl.innerHTML = "";
    const markers = inv ? (inv.markers || []) : [];
    if (!markers.length) {
      markersEl.innerHTML = "<div class=\"hint\">No markers yet — press Ctrl+Shift+M in game when a hitch/problem happens.</div>";
    } else {
      markers.forEach((m) => {
        const d = document.createElement("div");
        d.className = "inv-marker";
        const head = document.createElement("div");
        const c = m.context || {};
        head.textContent = "⚑ " + fmtSecs(m.elapsed) + " (" + m.clock + ") via " + m.source +
          " — prior 30s: " + (c.spikes30 || 0) + " spike(s), FPS ~" + (c.fpsAvg30 === null || c.fpsAvg30 === undefined ? "—" : c.fpsAvg30) +
          ", VRAM " + fmtMb(c.vramEndMb) + ", free RAM " + fmtMb(c.ramFreeEndMb);
        d.appendChild(head);
        if (m.lines && m.lines.length) {
          const pre = document.createElement("div");
          pre.className = "inv-lines";
          pre.textContent = m.lines.slice(-6).join("\n");
          d.appendChild(pre);
        }
        markersEl.appendChild(d);
      });
    }
  }
  const compareEl = $("invCompareText");
  if (compareEl) compareEl.textContent = driveCompareText();
  const reportEl = $("invReport");
  if (reportEl) reportEl.textContent = buildInvestigationReport(inv);
  if (active) renderInvestigationLive();
}
function finalizeInvestigation(crashed, info) {
  const st = invSession;
  if (!st) return null;
  stopInvTimer();
  st.endedAt = Date.now();
  st.crashed = !!crashed;
  st.interrupted = !!(info && info.interrupted);
  if (info && info.crashLines) st.crashLines = info.crashLines;
  st.trend = telemetryTrend(st.samples || []);
  lastInvestigation = st;
  lsSet(LAST_INV_KEY, lastInvestigation);
  invSession = null;
  lsDel(INV_SESSION_KEY);
  invLastSample = null;
  invSeen = new Set();
  renderInvestigation();
  return lastInvestigation;
}
async function toggleInvestigation() {
  if (invSession) {
    finalizeInvestigation(false, null);
    setStatus("Investigation stopped — the focused report below keeps the tape, markers and suggested next test.");
  } else {
    await startInvestigationSession("manual");
    setStatus("Investigation recording — drive your route and press Ctrl+Shift+M at any hitch/problem. 🌍/🎮 buttons (when Crown is visible) mark world-visible/playable.");
  }
  renderInvestigation();
}
async function copyInvestigationReport() {
  const inv = invSession || lastInvestigation;
  if (!inv) { setStatus("No investigation recorded yet — launch the game or Start investigation first."); return; }
  const text = buildInvestigationReport(inv) + "\n\n" + driveCompareText();
  let copied = false;
  try { await navigator.clipboard.writeText(text); copied = true; } catch (e) {}
  setStatus(copied
    ? "Investigation report copied — paste it into the Crown chat and I'll work from the tape, not guesses."
    : "Report is shown in the investigation card — select it and copy (clipboard unavailable just now).");
}
async function recoverInvestigationOnStartup() {
  const saved = lsGet(INV_SESSION_KEY, null);
  if (!saved) return;
  invSession = saved;
  const info = await scanCrashLog();
  finalizeInvestigation(info.strong > 0, { interrupted: true, crashLines: info.crashLines });
  const live = $("invLive");
  if (live) live.textContent = "Recovered an interrupted investigation tape from before Crown closed — preserved below as the last report.";
}


const HELP_TEXT = {
  quitBtn: "Quit Crown completely, including the tray icon. Closing the window with X only hides Crown to the tray (near-zero background cost); F10 or the tray icon brings it back.",
  streamSel: "Texture streaming upgrades (LARP_STREAM_SPEED_RULE): Soft lets textures upgrade detail faster when memory and the loading queue have room; Off removes the limit for the fastest streaming but can spike RAM/VRAM. Title default is safest on a single stick.",
  adaptiveToggle: "Adaptive texture limits (experimental): after two slow frames, allows up to four times as many texture requests per frame to catch up. Backs off automatically under RAM/VRAM pressure.",
  hitchToggle: "Log long frames (50 ms and up) into the run log so you can see what causes stutter. Turn off once diagnosed — it adds log lines.",
  prepareModeSel: "Shader preparation mode: Full prepares all pipelines (slowest once, smoothest after). Balanced prepares compute plus previously used shaders. Fast only translates (quick, may hitch on first visit to a scene).",
  preset: "Console quality profile passed to the core. Series S is lighter, Series X is heavier. Custom passes nothing (core default). PS5 Pro look is not a console token (the core only accepts series-s/series-x): it rides Series X with every dial maxed — expect stutter, it is a quality build. Affects FPS a lot.",
  resolution: "Output resolution. Lower = more FPS, softer picture. At 1080p with DLSS Quality the game renders at 720p internally. Empty = core/title default.",
  frameRate: "FPS cap. A lower cap smooths streaming spikes and saves RAM/VRAM; higher suits strong PCs and high-refresh monitors.",
  pacing: "Smooth frame pacing: evens out frame times below the cap to cut stutter. May add a little input delay. (Core setting frame_pacing / LARP_FRAME_PACING.)",
  noMods: "Disable mods (LARP_NO_MODS=1): pure base game. Less RAM/VRAM and no mod hitches — also the first troubleshooting step.",
  highPriority: "Raise the game process to High priority after launch (best effort). Can steady frame times on a busy PC; background apps get less CPU.",
  gamePath: "Your copy of the game: the .exe or its folder. Drag and drop onto the window also works. Find my game scans the usual places.",
  coreOverride: "Optional core location. Blank = crown.exe first, then legacy vodka.exe beside the launcher.",
  launchBtn: "Starts the core with everything above. Settings are read at click time, so changes apply to the next launch.",
  stopBtn: "Stops the running core (or shader preparation) process tree.",
  profileName: "Name for saving the current mix of every setting on this page.",
  profileSelect: "Pick a saved profile to load it instantly. Blank = no profile loaded.",
  upscalerSel: "Upscaler tech: DLSS is usually best on RTX, FSR suits weaker/older GPUs, XeSS is the Intel option, Off uses the game TAAU (720p render at 1080p out). Affects FPS a lot.",
  fgSel: "Frame generation 2x: AI frames between real ones for higher displayed FPS. Needs a decent base FPS first and works best with Reflex on.",
  fgGenSel: "Which tech generates the extra frames: DLSS FG (best quality, but RTX 40/50-series ONLY — on an RTX 3060 it silently never runs and dlssfg_ms stays 0.0), FSR FG (any GPU — Crown auto-launches FSR when DLSS FG cannot run on your card and says so in the launch status), XeSS FG.",
  texDetailSel: "Texture detail: each level down cuts nearest-texture VRAM by about 75%. The easiest VRAM saver in the menu — try 1-2 levels down on 8 GB cards.",
  texSharpSel: "Texture sharpness: Sharp is the title default detail; Soft reduces shimmer on gratings and fabric; Off looks blurrier.",
  sharpenSel: "Upscaler sharpening strength, off to 1.0. Cheap and VRAM-free; too much makes edges harsh.",
  displaySel: "Display mode: Borderless is flip-model fullscreen with instant Alt+Tab; Windowed is a movable window. Alt+Enter toggles in game.",
  anisoSel: "16x anisotropic filtering keeps roads and floors sharp at low angles. Off uses the game lower levels and saves a little GPU/prep work.",
  rrToggle: "Ray Reconstruction (Beta): DLSS denoises ray-traced reflections and shadows. Looks better, costs FPS and VRAM. Needs nvngx_dlssd.dll.",
  rawToggle: "Raw reflections: traced at full render size and cleaned by Ray Reconstruction. Sharper water/glass, costs FPS and VRAM, needs RR on at launch.",
  fullReflToggle: "Full-detail reflections at every quality level, like the game Ultra setting. Costs some FPS, no shader rebuild.",
  reflexSel: "NVIDIA Reflex lowers input delay a lot by keeping the CPU from queuing frames ahead of the GPU. Boost also holds GPU clocks high, at more power draw.",
  vsyncSel: "VSync on removes tearing but can add input delay; off is most responsive. The FPS cap plus pacing usually handles tearing better.",
  renderScaleSel: "Render scale: render at a fraction of the output, then upscale. 1/2 is a huge FPS win on weak GPUs with a softer picture.",
  drawSel: "Draw distance slider (leftmost = core default): lower fixes streaming stutter, especially on single-stick RAM. Also tweakable live in F10.",
  trafficSel: "Traffic density slider (leftmost = core default): road and parked vehicle spawn density. Lower cuts CPU simulation and draw load — smoother driving.",
  crowdSel: "Pedestrian density slider (leftmost = core default): lower means smoother gameplay in crowds and less CPU load.",
  perfOverlaySel: "Performance overlay starting mode: Simple or Full shows FPS, VRAM and frame times. F9 cycles it in game.",
  panelKeySel: "Performance overlay key (default F9). Off disables the shortcut only; the overlay itself stays available in settings.",
  dlssPresetInput: "DLSS AI model preset letter (Advanced). Blank = Auto. Each preset trades sharpness against stability; demanding presets can stutter on weaker GPUs.",
  ultrawideToggle: "Ultrawide options (uw-options.ini): enables ultrawide fixes and custom res/fov/hud. Only takes effect with Resolution empty/Auto. Off for normal 16:9.",
  letterboxToggle: "Remove letterboxing bars.",
  hdrToggle: "HDR output where your display supports it.",
  asyncToggle: "Async compute: overlaps compute work with graphics on the GPU. Usually a small FPS win on modern drivers.",
  rtSel: "Hardware ray tracing (LARP_RT). Off saves GPU time and VRAM but rooms can look blue or white where reflections were traced. Invalid values fall back to hardware. Costs FPS on weaker cards.",
  colorFilterSel: "Colour filter (LARP_COLOR_FILTER 0-100): reduces the yellow cast in the picture. Applies live in game without rebuilding shaders; also tints in-scene UI. 0% leaves the picture unchanged.",
  dlssJitterSel: "DLSS jitter (LARP_DLSS_JITTER): Negate flips the jitter pattern the core feeds DLSS. A troubleshooting dial for shimmer or ghosting with specific DLSS builds — leave on Program default unless chasing artefacts.",
  menuScaleSel: "F10 settings-menu size, 75-115% (LARP_MENU_SCALE). Pure UI comfort; no performance effect.",
  panelScaleSel: "Performance overlay (F9) panel size, 75-200% (LARP_PANEL_SCALE). Bigger panel = easier to read while driving; core shrinks it to fit. No FPS effect.",
  panelPosSel: "Performance overlay corner (LARP_PANEL_POSITION): any screen corner. Pick the corner your HUD leaves free.",
  overlayOpacitySel: "Background opacity for the F9 overlay, F10 menu and notices, 40-100% (LARP_OVERLAY_OPACITY, default 80%). Lower = see-through menus, no FPS effect.",
  hdrPaperSel: "HUD/menu brightness in nits for HDR (LARP_HDR_PAPER_WHITE, 80-500, default 150). Only matters with HDR on and an HDR display; raise if menus look dim, lower if they glare.",
  warpReachSel: "Frame Warp reach in degrees (LARP_FRAME_WARP_MAX_DEG): how far the late-warp reprojection may turn the 3D view to your aim. Above 1.9 leaves the cleanest kernel and can smear edges. The warp on/off switch itself is in F10/settings.ini; this sets its reach at launch.",
  warpFgToggle: "Allow Reflex 2 Frame Warp together with DLSS frame generation (LARP_FRAME_WARP_WITH_FG=1). Warp normally works alone or with DLSS FG on RTX with an upscaler; not with FSR/XeSS FG.",
  swapBuffersSel: "Swapchain buffer count (LARP_SWAPCHAIN_BUFFERS): 2 = double buffering (lowest latency), 3 = triple (smoother under VSync-style pacing, a touch more latency/VRAM), 4 = extra queue depth. Blank = core default.",
  presentInflightSel: "Frames allowed in flight before presenting (LARP_PRESENT_MAX_INFLIGHT, 0 = no limit, 1-8). Lower (1-2) cuts input latency but can starve the GPU on weak CPUs; higher smooths throughput at more delay. Expert dial.",
  submitAheadToggle: "Submit-ahead queue (LARP_SUBMIT_AHEAD=1): runs title queue calls in order on a dedicated submission path. Needs late submission plus GPU timing enabled in the core — if the log says it is off, the core requirements are not met. Expert dial, test both ways.",
  noTearingToggle: "Force composed presentation (LARP_NO_TEARING=1): avoids tearing without classic VSync waiting, at the cost of a little presentation latency. Try it if you see screen tearing with VSync off.",
  reflexSleepSel: "Reflex CPU sleep when Reflex runs directly through the NVIDIA driver (LARP_REFLEX_CPU_SLEEP): Auto skips the delay while the CPU is the limiter and restores it when the GPU is. Always forces the tick delay (lowest latency, can waste CPU); Never skips it. No effect through Streamline, and frame generation always keeps the delay.",
  reflexXefgToggle: "Keep the Reflex frame delay while XeSS frame generation runs (LARP_REFLEX_WITH_XEFG=1). Without it, XeSS FG pauses Reflex.",
  slReflexSleepSel: "Reflex sleep when Reflex runs through Streamline (LARP_SL_REFLEX_SLEEP): Always allow the delay, or Always skip it. Only applies in Streamline mode (check the log line Reflex: through Streamline); a frame limit also forces the delay.",
  rrPresetSel: "DLSS Ray Reconstruction model preset letter (LARP_RR_PRESET). Driver defaults differ per driver version (older drivers fall back from F to E). Blank = driver default. Experimental pairing dial — leave blank unless comparing RR quality.",
  rrHoldSel: "RR hold frames (LARP_RR_HOLD_FRAMES 0-60, default 8): when a frame misses its RR inputs, repeat the last reconstructed picture up to this many upscaling passes instead of flashing. 0 = never repeat (possible flicker); higher = steadier image, slightly stale reflections.",
  rrSpecToggle: "Generate motion vectors for RR reflections (off sends LARP_RR_SPECULAR_MOTION=0). On (default) gives cleaner moving reflections in Ray Reconstruction; off can save a little GPU time but reflections may smear.",
  rrInOrderToggle: "Record Ray Reconstruction in game order behind raw reflections (LARP_RR_IN_ORDER=0). Troubleshooting only, per the core docs — leave off unless chasing raw-reflection artefacts.",
  keepPipelinesSel: "Keep extra graphics pipelines resident in RAM (LARP_KEEP_GRAPHICS_PIPELINES): Base keeps base variants, All adds quad variants. Can reduce first-visit hitches in new scenes at the cost of startup time and RAM (core stops extra retention under 4 GiB headroom).",
  inWorldWorkersSel: "Limit shader pipeline workers after startup (LARP_IN_WORLD_PIPELINE_WORKERS, capped by the startup worker count). Lower = frees CPU threads for the game while playing (good on single-stick or busy PCs); pipeline building in new scenes gets slower.",
  keptMipsSel: "Kept texture mips budget in MB (LARP_KEPT_MIPS_MB): how much streamed texture detail the core may retain. Higher = fewer re-stream pop-ins while driving, more RAM/VRAM held. Blank = core default.",
  dstorageCacheSel: "DirectStorage disk cache size in GB (LARP_DSTORAGE_CACHE_GB): caps the decompressed texture/geometry cache on disk. Smaller saves SSD space; larger reuses more across launches. Blank = core default.",
  cardHeapSel: "GPU upload heap chunk size (LARP_CARD_HEAP_MB): expects 32, 64 or 128 MB; Auto lets the core size it. Mostly a diagnostic for upload-system hitches — leave Auto unless experimenting.",
  geomChunkSel: "Streamed geometry chunk size (LARP_GEOMETRY_CHUNK_MB): expects 1, 2 or 4 MB; Auto sizes automatically. Smaller chunks can smooth world streaming on slow disks at slightly more overhead.",
  ramFloorSel: "RAM floor for optional GPU copies (LARP_HOST_RAM_FLOOR_MB): when free system memory drops below this, the core skips new optional host-to-GPU copies instead of thrashing. Built for single-stick 16 GB systems — 768 MB to 2 GB are good values. Off by default.",
  lazyToggle: "Lazy pipelines (LARP_LAZY_PIPELINES=1): skip replaying the full pipeline list at startup for a faster load. Compute/bake/cull and previously used graphics pipelines still load, but first visits to new scenes may hitch. Leave off for the smoothest play; on for quick launches.",
  hideBannerToggle: "Hide the in-game pipeline compilation banner (LARP_HIDE_PIPELINE_BANNER=1) so shader building does not cover the picture. You lose the progress indicator while preparing.",
  dofToggle: "Depth of field (off sends LARP_DEPTH_OF_FIELD=0): blur on out-of-focus backgrounds. Off keeps everything sharp and can help clarity and a little FPS; on is the cinematic look. Experimental effect, on by default in the core.",
  vignetteToggle: "Vignette dark corners (off sends LARP_VIGNETTE=0). Turning it off rebuilds about 13 shaders at the next launch, then everything stays brighter-edged. Small FPS saving.",
  aimVignetteToggle: "Aim/speed vignette (off sends LARP_AIM_VIGNETTE=0): darkens corners and shifts exposure while aiming or driving fast (game 1.0.2.1). Off = steadier exposure when aiming, tiny FPS saving.",
  darkEdgesToggle: "Dark screen edges (off sends LARP_DARK_EDGES=0): border darkening effect. Off if you see blocky edges or want a cleaner picture; negligible cost either way.",
  heatHazeToggle: "Heat haze (off sends LARP_HEAT_HAZE=0): shimmer above hot surfaces. Off keeps sky and atmosphere intact and saves a little GPU time in hot street scenes.",
  rainFixToggle: "Rain fix (off sends LARP_RAIN_FIX=0): restores missing free-roam rain on game 1.0.2.1 while leaving mission/cutscene weather alone. On by default in the core; turn off only if rain looks wrong.",
  weatherFixToggle: "Weather fix hooks (LARP_WEATHER_FIX=1 installs them; off by default in the core): experimental weather-system fixes for build 1.0.2.1. Opt-in.",
  firstPersonToggle: "First-person view at launch (LARP_FIRST_PERSON=1, game 1.0.2.1): starts in the character view on foot and while driving. F7 switches views in game; FOV itself is an F10/settings.ini dial.",
  thinPrioritySel: "Translator thread priority (LARP_THIN_PRIORITY): Normal restores the previous translator thread priority and Windows power policy; Normal + no power throttle keeps normal priority while requesting the unthrottled policy. Test target for background-thread stealing frames on hybrid CPUs.",
  pipelineBannerSel: "Pipeline compilation banner timing (LARP_PIPELINE_BANNER=startup): show the progress banner only during startup. The Hide banner toggle in the extras card takes precedence when both are set.",
  dlssKeepSrSel: "Keep Super Resolution resident alongside Ray Reconstruction (LARP_DLSS_KEEP_SR): core default releases idle SR after about 3 s of clean RR to save VRAM (with a bounded hold-back). Keep =1 holds SR in memory on all GPUs (smoother RR toggling, more VRAM); Always release =0 frees it immediately.",
  d3d12BgSel: "D3D12 background processing mode (LARP_D3D12_BG_MODE=no-work): stops new D3D12 background shader recompiles after startup pipelines drain. Documented workaround for an NVIDIA crash on Windows with Developer Mode enabled; may reduce performance. Leave on Core default unless you hit that crash.",
  keepMinFreeSel: "Minimum free disk space in MB the DirectStorage texture cache tries to leave (LARP_KEEP_MIN_FREE_MB). Protects a nearly-full SSD/game drive from the cache eating the last space. Blank = core default.",
  driverCacheWarmToggle: "Warm the NVIDIA driver shader cache at startup (unticked sends LARP_DRIVER_CACHE_WARM=0). A warm cache can reduce first-compile hitches; the probe itself can take time on a cold cache (the core logs a 600 s timeout escape). Off = faster cold start.",
  bgEcoresToggle: "Background efficiency-core placement (unticked sends LARP_BG_ECORES=0): places background threads on E-cores on hybrid CPUs so they stay off your performance cores. Irrelevant on non-hybrid CPUs; turn off only when troubleshooting thread placement.",
  scriptGuardToggle: "Script crash recovery guards for game 1.0.2.1 (unticked sends LARP_SCRIPT_GUARD=0 and disables recovery from two known script crashes). Troubleshooting only — leave on.",
  helperEntryToggle: "Early helper-lane check used by five pixel shaders (unticked sends LARP_HELPER_AT_ENTRY=0). Changing it can make the core prepare shaders/pipelines again. Relevant on native RDNA 3 drivers; harmless elsewhere.",
  filledLevelsToggle: "Filled levels (LARP_FILLED_LEVELS=1, from DropItLikeItsHot): texture views start at the first mip level whose bytes are actually there, so textures become usable sooner while streaming. Possible brief softer textures right after a big view change.",
  cullFirstToggle: "Cull-first (LARP_CULL_FIRST=1, from DropItLikeItsHot): the culling chain waits for its depth-pyramid/culling pipelines and is never skipped. Can smooth first-visit stutter in new scenes at the cost of brief stalls while pipelines build.",
  rtFastTraceToggle: "Fast ray-tracing path (LARP_RT_FAST_TRACE=1, GIMZZY GPU-overlap optimisation for host ray tracing structures). Opt-in experiment alongside hardware RT; watch the log and FPS both ways.",
  gpuTimingToggle: "GPU timing queries (LARP_GPU_TIMING=1): runs each title list with timing info. Required companion for Submit-ahead above, and adds per-list timings to diagnostics. Tiny overhead; leave off unless using submit-ahead or hunting hitches.",
  streamScoreToggle: "Stream-score logging (LARP_STREAM_SCORE=1): logs how long texture updates take and how long detail is held back. Diagnostic for pop-in/stutter hunting — search the log for stream score.",
  rrCheckToggle: "RR check logging (LARP_RR_CHECK=1): logs missing or delayed Ray Reconstruction inputs and whether reflection motion vectors are in use. Diagnostic — search the log for RR check.",
  keepDrawnToggle: "Keep drawn pipelines resident (LARP_KEEP_DRAWN_PIPELINES=1): pipelines the game has drawn stay in RAM instead of being evicted, so revisiting scenes does not recompiled-hitch. Core-internal preload switch (not in the old launcher) — costs RAM, watch the guard on a single 16 GB stick.",
  keepWorldToggle: "Keep world load resident (LARP_KEEP_WORLD_LOAD=1): loaded world data is held instead of evicted as you travel. Core-internal preload switch — the closest thing to load-everything this engine has; the game still streams new areas, but revisits stay loaded. Costs RAM.",
  quadPrewarmToggle: "Prewarm quad pipeline variants at startup (LARP_QUAD_PREWARM=1): builds the quad-variant pipelines up front instead of on first sight. Pairs with Keep graphics pipelines = All. Slightly slower start, fewer first-visit hitches.",
  preloadAllBtn: "One click sets the load-everything-first combo: Full shader preparation, lazy pipelines OFF, keep all graphics pipelines, fastest texture streaming, adaptive mips on, 2048 MB kept mips, driver cache warm, filled levels + cull-first + all three preload switches on. Then press Prepare shaders (Full) once and Launch: first start is slower, play hitches far less. The world itself still streams as you travel — no launcher can preload a whole map into 16 GB — but shader-compile stutter, the main hitch source, is done before you play.",
  iniUpscalerModeSel: "Upscaler mode (settings.ini upscaler_mode): the render-resolution step. Series S defaults to Quality (1280x720 rendered at 1920x1080 out), Series X to Performance. Native/DLAA on Series S is experimental up to 2560x1440. Biggest FPS lever in this card — Performance/Ultra Performance for weak GPUs.",
  iniTaaSel: "Temporal anti-aliasing (settings.ini taa): 0 turns the title TAA off (the core preserves upscaler jitter unless LARP_ALLOW_TAA_OFF is set on a direct launch), 1 is the title default on. Leave Untouched unless you know why you are changing it.",
  iniMotionBlurSel: "Motion blur on/off in the core settings.ini (1/0). Off = sharper fast camera moves and a tiny GPU saving.",
  iniMotionBlurLimitSel: "Longest motion-blur streak (settings.ini motion_blur_limit, title default 16). Lower = shorter, subtler blur trails; higher = stronger effect at high speed.",
  iniMotionBlurScaleSel: "Motion-blur strength as a factor of its length (settings.ini motion_blur_scale, title default 1). 0.25 is a faint hint of blur; 1 is full.",
  iniGammaSel: "Picture gamma (settings.ini gamma 3-29, title default 15 = gamma 2.4). Higher = brighter washed picture, lower = darker contrastier. Pure looks dial, no FPS effect.",
  iniMenuKeySel: "In-game settings key (settings.ini menu_key): which key opens the in-game Crown settings menu (F1-F4 or F10). Pick F1-F4 if F10 conflicts with another tool.",
  iniFpFovSel: "First-person horizontal FOV at 16:9, 70-120 degrees (settings.ini first_person_fov). Wider = faster sense of speed, more distortion at edges. Works with First-person view on.",
  iniFrameWarpSel: "Reflex 2 Frame Warp on/off (settings.ini frame_warp): experimental late-warp reprojection to your aim. Needs RTX + nvngx_latewarp + an upscaler; alone or with DLSS FG. Reach is the Frame Warp reach dial in the extras card.",
  iniPerfAlertsSel: "Performance alerts mode (settings.ini perf_alerts): Auto warns only when VRAM, memory or shader compiling hurts FPS (F11 dismisses); Always shows what limits FPS; Off disables.",
  iniHdrPeakSel: "HDR peak brightness in nits (settings.ini hdr_peak_brightness): match your display. 400-2000 in steps, or 2500/3000/4000. Title default 1000. Only with HDR on.",
  iniHdrBrightSel: "HDR picture brightness 0-100 (settings.ini hdr_brightness, default 50): overall brightness inside the peak limit. Coarse steps here; fine steps live in F10 Display sliders.",
  iniHdrBlackSel: "HDR black level 0-100 (settings.ini hdr_black_level, default 50): lower = deeper blacks. Coarse steps here; fine steps live in F10.",
  batchPoolSel: "Frame batch pool: how many frame command batches the core keeps ready (3–32; core default expands to 12). Bigger = frames submitted sooner, smoother and faster rendering, for ~40 KB of RAM per slot. 24–32 is the sweet spot.",
  subrenderWorkersSel: "Render recording threads: extra threads that record draw commands ahead of the game (core default scales with your CPU — 8 on 16-thread PCs). Change only if a scene stutters; more is not always better.",
  pipelineWorkersSel: "Pipeline compile workers: threads that compile shaders during Prepare and when new shaders appear in game (core: 1–24, default scales with CPU). More = faster prep, fewer compile hitches, more RAM while compiling.",
  homeLaunchBtn: "Play: launches the game with exactly what Home shows (same Launch button as the actions bar — the low-RAM safety double-click still applies).",
  simpleLowBtn: "Low preset: Potato 720p/30, FSR + ½ render, textures 2 down, densities 50%, mods off. Maximum FPS, softest picture.",
  simpleBalancedBtn: "Balanced preset: 1080p/60 low-VRAM Series S, DLSS, full textures, FG 2x (FSR auto on RTX 30-series). Good looks, strong FPS.",
  simpleStableBtn: "Stable 30 FPS preset: Low-RAM 1080p capped at 30, DLSS, textures 1 down, densities 50%, RAM floor. Smooth fast driving on 16 GB single-stick.",
  simpleRescueBtn: "Rescue preset: survival mix for ~12 FPS — Low-RAM base, DLSS 2/3 render, FSR FG, textures 2 down, mods off. Raise dials back one at a time once stable.",
  restoreDefaultsBtn: "Restore Crown defaults on every dial (your game path, core override and saves folder are kept). Shows exactly what changed, with Undo.",
  undoSettingsBtn: "Undo the last preset/profile change and put your previous settings back.",
  toggleLogBtn: "Expand the log to full height (or collapse it back). Same log — just more visible lines.",
  benchRouteName: "Name of your fixed benchmark route (e.g. Downtown loop). Saving a changed route resets the baseline.",
  benchRouteStart: "The exact starting spot you will use for every run (street/landmark/direction). Same spot every time or the numbers lie.",
  benchRoutePath: "The drive/traversal you repeat every run (roads, direction, laps, speed if you keep one).",
  benchDurationSel: "Every route run lasts exactly this many seconds. Baseline and comparisons must use the same duration.",
  benchSaveRouteBtn: "Saves this route. Changing name/start/drive/duration warns twice because it resets the baseline.",
  benchLaunchBtn: "Launches the game and times launch-to-first-frames as the loading proxy. Get to the start spot, then Start recording.",
  benchRunBtn: "Starts/stops a route recording. First completed run becomes the baseline. Crown samples the core log (FPS when logged, spikes, crash lines) plus VRAM/RAM every 2s.",
  benchCheckChangeBtn: "Compares your current dials with the baseline settings and names the difference — it should be exactly one dial before re-running.",
  benchBestProfileName: "Name used by each run's “Save as best-known profile” button.",
  benchClearBtn: "Clears saved benchmark runs and the baseline (two clicks). Does not touch your settings or mods.",
  invAutoToggle: "Investigation mode: when on, Crown records a telemetry tape on every launch (samples every 3s while the game runs) and preserves it with any crash report. Off = record only when you press Start investigation.",
  invToggleBtn: "Start/stop an investigation session. The tape starts automatically on launch when the toggle above is on; this button starts one mid-session or stops and saves the current tape as the last report.",
  invMarkerBtn: "Marks the current moment (same as Ctrl+Shift+M in game): Crown snapshots the prior 30s of tape (spikes, FPS, VRAM/RAM) and the latest relevant log lines onto the marker.",
  invWorldBtn: "Milestone: press when the world is actually visible (after loading). Stored separately from the automatic first-frames proxy so the two are never confused.",
  invPlayableBtn: "Milestone: press when input/gameplay feels fully playable. Stored separately from first-frames/world-visible.",
  invCopyBtn: "Copies the focused investigation report (last event, tape trend, milestones, relevant log lines, suggested safe next test, normal-vs-fast comparison).",
  benchDriveSel: "Labels each route run as Normal driving, Fast driving, or Free drive. Same route + settings at both speeds separates speed/streaming problems from settings problems.",
  crashRestorePrevBtn: "Restores the settings snapshot saved before the change that preceded the crash, and the previous mod setup if one was recorded.",
  crashRestoreModsBtn: "Only restores the recorded mod enable/disable setup (renames .asi.disabled back/forth) without touching settings dials.",
  crashKeepChangeBtn: "Accepts the changed settings as your new starting point and hides the recovery offer.",
  modComboSel: "Pick which mod the “selected mod alone” test enables.",
  modComboBaseBtn: "Step 1 of mod testing: disables all .asi mods (and sets No mods ON), then launches the pure base game and records clean/crashed.",
  modComboSingleBtn: "Step 2: enables ONLY the picked mod, then launches and records clean/crashed for that single mod.",
  modComboAllBtn: "Step 3: enables every mod, then launches and records clean/crashed for the combination.",
  modComboRestoreBtn: "Restores the exact mod setup (and No-mods switch) Crown saved before combination testing began.",
  perfCheckBtn: "60-second performance check: Launch first, park at your usual test spot, then Start and play normally for 60 s. Crown records long-frame (hitch) times from the core log; re-run after a change to compare honestly. Results stay on this PC.",
  simpleQualityBtn: "Quality visuals preset: Ultra profile + DLSS + FG 2x (FSR auto on RTX 30-series) + full textures + Ray Reconstruction. Best looks, heaviest.",
  loadingDefaultBtn: "Fast-loading axis, Title default: every streaming/memory dial back to core defaults. Safest baseline — visuals untouched.",
  loadingFastBtn: "Fast-loading axis, Fast streaming: Soft texture-stream speed, adaptive mips, 1024 MB kept mips, 2048 MB RAM floor. Visuals untouched; watch RAM on a single stick.",
  loadingPreloadedBtn: "Fast-loading axis, Preloaded: the load-everything combo (streaming limit off, 2048 MB kept mips, all preload switches). Slow first launch, heavy RAM — SSD recommended.",
  healthCheckBtn: "Pre-launch health check: disk space, game files, SSD vs hard drive, enabled mods, free RAM and whether the game is already running. Read-only.",
  healthRepairBtn: "Repair runtimes: re-downloads the official GPU runtime folders beside the core (hash-verified). Only shown when folders are missing.",
  healthNoModsBtn: "Crash test: launches with mods OFF (saved). If the crash stops, re-enable mods one at a time in the Mods tab.",
  launchNoModsBtn: "Crash test: launches with mods OFF. If the crash stops, re-enable mods one at a time below to find the culprit.",
  refreshModsBtn: "Re-list the .asi mods in the mods folder (newest first; 'recent' = modified in the last 30 days).",
  crashExpandBtn: "Scroll to the full log and expand it. The summary above is the short version; this is everything.",
  rescueProfileBtn: "Low-FPS rescue profile: Low-RAM preset (1080p/30 base) + DLSS render 2/3, FSR frame generation 2x (works on RTX 3060 — DLSS FG does not), textures 2 levels down, draw 50% / traffic+crowd 35%, mods OFF (the biggest single-stick RAM saver), 2048 MB RAM floor, batch pool 32 / subrender 8, RT off. Changed dials flash pink; everything stays tweakable afterwards, including turning mods back on.",
  "profile-rescue": "Rescue (low-FPS fix): the single-stick survival mix — Low-RAM 1080p/30 base, DLSS at 2/3 render scale, FSR frame generation 2x, textures 2 down, densities down, mods off, 2048 MB RAM floor. Apply, Launch, then raise dials back one at a time if headroom allows.",
  patchModsToggle: "Rebrand mod menus: at launch Crown swaps VODKA words to Crown inside .asi mod files in the mods folder (same-length byte swaps; the original is kept as .asi.crown-backup beside it — rename the backup back over the .asi to undo). Unticked = mods untouched.",
  prepareBtn: "Prepare shaders: compiles all game shaders ahead of time so the game launches smooth. A live timer counts up on this button while it runs and reports the total time when done, and the progress bar under the buttons fills live (from the core's own prepared/total counts in the log when it reports them, otherwise from shader-cache growth; it reaches the real percentage at the end). Pick Full/Balanced/Fast with the prepare-mode dropdown on this card.",
  runTimer: "Game run timer: counts up from Launch while the game runs. When the game exits (or you press Stop) it switches to your last session length — handy when reporting a crash.",
  prepBarWrap: "Shader preparation progress bar: fills from the core's prepared/total shader counts in the log when available, otherwise estimates from shader-cache growth between runs. Hits the real count when preparation finishes.",
  "profile-stable": "Stable 30 FPS (fast-driving troubleshooting): starts conservative with verified dials only — 30 FPS cap steadies streaming, DLSS renders cheaper, textures 1 down cuts nearest-texture VRAM ~75%, draw/traffic/crowd 50% halves spawn load, batch 24/subrender 8 smooth prep, 2048 MB RAM floor stops copy thrash, title-default stream speed avoids pressure spikes. Raise ONE dial at a time and re-run the performance check.",
  overlayThemeSel: "Colors of the in-game F10 settings menu and F9 performance overlay, sent to the core at launch. kingscottish (ours) is the Vice-sunset spec — pink #FF2E88 to violet #8B3DFF to cyan #00E5FF, matching this launcher and the kingscottish mod menu; Ember is the core default look. Layout and content stay exactly the core's — only colors change. Crown also swaps the VODKA words to Crown in its patched crown.exe copy (created on launch; stock vodka.exe untouched), so F9/F10 read Crown too.",
  rainToggle: "Matrix rain background on the transparent window. Pure looks, tiny CPU cost (throttled, pauses while hidden). Untick if you want every last frame for the game — the UI then goes plain dark.",
  directional_shadow_qualitySel: "Sun shadow quality (settings.ini directional_shadow_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  global_illumination_qualitySel: "Global illumination quality (settings.ini global_illumination_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  lighting_qualitySel: "Lighting quality (settings.ini lighting_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  local_shadow_qualitySel: "Local shadow quality (settings.ini local_shadow_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  mirror_qualitySel: "Mirror quality (settings.ini mirror_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  particle_qualitySel: "Particle quality (settings.ini particle_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  reflection_qualitySel: "Reflection quality (settings.ini reflection_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  subsurface_scatter_qualitySel: "Subsurface scattering (settings.ini subsurface_scatter_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  tessellationSel: "Tessellation (settings.ini tessellation): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  volumetrics_qualitySel: "Volumetrics quality (settings.ini volumetrics_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  water_qualitySel: "Water quality (settings.ini water_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  alpha_transmissionSel: "Light through thin surfaces (settings.ini alpha_transmission): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  bvh_qualitySel: "Ray-tracing structure quality (settings.ini bvh_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  decal_qualitySel: "Decal quality (settings.ini decal_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  deepsurface_qualitySel: "Deep surface quality (settings.ini deepsurface_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  directional_screen_space_shadow_qualitySel: "Sun screen-space shadows (settings.ini directional_screen_space_shadow_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  fur_display_qualitySel: "Fur display quality (settings.ini fur_display_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  hair_simulation_qualitySel: "Hair simulation quality (settings.ini hair_simulation_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  pom_qualitySel: "Parallax occlusion quality (settings.ini pom_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  shadow_alpha_shadow_qualitySel: "See-through shadow quality (settings.ini shadow_alpha_shadow_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  shadow_alpha_tinted_shadowsSel: "Tinted see-through shadows (settings.ini shadow_alpha_tinted_shadows): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  shadow_grass_shadowsSel: "Grass shadows (settings.ini shadow_grass_shadows): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  shadow_long_shadowsSel: "Long shadows (settings.ini shadow_long_shadows): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  shadow_particle_shadowsSel: "Particle shadows (settings.ini shadow_particle_shadows): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  shadow_soft_shadowsSel: "Soft shadows (settings.ini shadow_soft_shadows): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  tree_qualitySel: "Tree quality (settings.ini tree_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  imposter_qualitySel: "Imposter quality (settings.ini imposter_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  volumetrics_lighting_qualitySel: "Volumetric lighting quality (settings.ini volumetrics_lighting_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  water_lighting_qualitySel: "Water lighting quality (settings.ini water_lighting_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  water_simulation_qualitySel: "Water simulation quality (settings.ini water_simulation_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  water_surface_wave_sim_qualitySel: "Water wave simulation (settings.ini water_surface_wave_sim_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  water_tessellation_qualitySel: "Water tessellation (settings.ini water_tessellation_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  world_height_shadow_qualitySel: "Height-map shadow quality (settings.ini world_height_shadow_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  timecycle_qualitySel: "Time-of-day quality (settings.ini timecycle_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  texture_streaming_qualitySel: "Texture streaming quality (settings.ini texture_streaming_quality): game quality level Low/Medium/High/Ultra, same table the old launcher exposes. Untouched keeps your current value. Higher costs GPU/VRAM, especially Ultra everywhere.",
  water_reflection_res_xSel: "Water reflection render width (settings.ini water_reflection_res_x): resolution of traced water reflections. Higher = sharper water mirrors, more GPU cost in wet scenes.",
  water_reflection_res_ySel: "Water reflection render height (settings.ini water_reflection_res_y). Pair with the width; 1024x1024 is a good 1080p balance.",
    savesStatus: "Where Crown launches the core with its data (saves/settings), computed exactly like the VODKA launcher: LARP_DATA_DIR override, else beside-core data folder, else %LOCALAPPDATA%\\larp\\data. Save folders found inside are listed — those are your existing saves, loaded unchanged.",
    savesRefreshBtn: "Re-check the saves/data and mods folders right now (after installing mods or copying saves by hand).",
    savesOpenBtn: "Open the data folder Crown uses (where saves live) in Explorer. Same folder the old VODKA launcher used.",
    propertiesStatus: "Your Crown property registry: cash, how many businesses/homes you own and what they are worth. Buying happens here and saves to crown-properties.json beside Crown — the upcoming ViceHook plugin reads that same file for in-game ownership and income.",
    propertiesFilter: "Filter the property list by category (businesses, shops, food & drink, homes) or show only what you own.",
    propertiesSearch: "Search properties by name, district or region.",
    propertiesList: "Every purchasable business/house from Crown Places with its price. Buy deducts registry cash; Sell refunds 90% of the price.",
    errorScanBtn: "Problems scanner: reads the Crown log and the beside-core logs and lists every error, warning and setup problem (missing core/game/runtimes, low disk, low RAM) in one place. Also runs when the game exits.",
    errorCopyBtn: "Copies the full error report — setup problems, every error/warning line found, frontend errors, scanned files and diagnostics — ready to paste into the Crown chat.",
    errorList: "All problems found: setup problems first, then log errors (red), then warnings (amber). Frame hitches are counted with the worst few shown instead of spamming every line.",
    savesPickBtn: "Pick any folder by hand (e.g. where the old VODKA launcher kept its data). Crown points the core at it with LARP_DATA_DIR so those saves load. Use this if auto-find picked the wrong folder.",
    modsStatus: "The mods folder the kingscottish mod menu uses, and how many .asi mod files are in it.",
    modsOpenBtn: "Open the mods folder in Explorer.",
    rainToggle2: "Same Matrix rain switch as the header. Pure looks, tiny CPU cost, pauses while hidden.",
    launcherSavesBtn: "Open the saves/data folder in Explorer.",
    launcherModsBtn: "Open the mods folder in Explorer.",
    launcherDataBtn: "Open the core data folder in Explorer.",
    launcherLogBtn: "Open the folder with Crown logs in Explorer.",
    launcherQuitBtn: "Quits the Crown launcher itself (the game keeps running if it is up — use Stop game first if you want it closed too).",
  placesInstallBtn: "Merges the Crown places pack (1,414 locations incl. homes and businesses) into your installed kingscottish locations.txt inside the mods folder. Backup kept (locations.txt.crown-backup), safe to press repeatedly — already-present places are skipped. Pure data merge; your game files are untouched.",
  "console-series-s": "Series S console quality: lighter quality table, resolution/FPS back to core defaults. Best for weak GPUs.",
  "console-series-x": "Series X console quality: heavier quality table, resolution/FPS back to core defaults. Needs a strong GPU.",
  "console-ps5pro": "PS5 Pro: the max-everything preset name, riding the Series X profile with every dial maxed (the core has no ps5 token). Expect stutter — it is a quality build.",
  "console-custom": "Custom: no console profile passed to the core, and your current resolution/FPS/graphics mix stays exactly as set.",
  "profile-maxfps": "Max FPS: Potato preset + FSR + textures down 2 + mods off + ray tracing off + effects off. Highest FPS, softest picture.",
  "profile-performance": "Performance: Low RAM preset + DLSS + textures down 1. Smooth on modest PCs.",
  "profile-balanced": "Balanced: 3060 Low-VRAM preset + DLSS Quality textures. The sweet spot for a 12 GB 3060.",
  "profile-quality": "Quality: Ultra preset + DLSS + Ray Reconstruction + full reflections. Looks best, costs FPS/VRAM.",
  "profile-custom": "Custom: no console profile passed; every field below is yours to set.",
};

function wireHelp() {
  const attach = (el, text) => {
    const show = () => { $("settingHelp").textContent = text; };
    el.addEventListener("mouseenter", show);
    el.addEventListener("focus", show);
  };
  for (const [id, text] of Object.entries(HELP_TEXT)) {
    const el = document.getElementById(id);
    if (el) attach(el, text);
  }
  document.querySelectorAll(".profile-btn").forEach((btn) => {
    const text = HELP_TEXT["profile-" + btn.getAttribute("data-profile")];
    if (text) attach(btn, text);
  });
  document.querySelectorAll(".console-btn").forEach((btn) => {
    const text = HELP_TEXT["console-" + btn.getAttribute("data-console")];
    if (text) attach(btn, text);
  });
}

function refreshConsoleButtons() {
  document.querySelectorAll(".console-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-console") === els.preset.value);
  });
}

function applyPresetSelection(keepFields) {
  const before = snapshotControls();
  const beforeSettings = collect();
  const hint = PRESET_HINTS[els.preset.value];
  if (hint && !keepFields) {
    els.resolution.value = hint.resolution;
    els.frameRate.value = hint.frameRate;
    applyHintExtras(hint);
  }
  applyPresetHint();
  flashChangedControls(before);
  markOrigin(presetShortLabel());
  updateProfileSummary();
  refreshConsoleButtons();
  showChangeSummary("Preset applied", beforeSettings, collect());
}

const QUICK_PROFILES = {
  maxfps: { preset: "potato", upscaler: "fsr", texture_detail: "2 levels down", texture_sharpness: "sharp", sharpening: "0.0", aniso: "off", no_mods: true, draw_scale: "50", traffic_density: "50", crowd_density: "50", render_scale: "1/2", rt_mode: "off", depth_of_field: false, vignette: false, aim_vignette: false, dark_edges: false, heat_haze: false, frame_batch_pool: "32", subrender_workers: "8" },
  performance: { preset: "low-ram", upscaler: "dlss", texture_detail: "1 level down", texture_sharpness: "sharp", sharpening: "0.3", aniso: "", no_mods: false, frame_batch_pool: "24", subrender_workers: "8" },
  stable: { label: "Stable driving", preset: "low-ram", upscaler: "dlss", texture_detail: "1 level down", draw_scale: "50", traffic_density: "50", crowd_density: "50", frame_batch_pool: "24", subrender_workers: "8", stream_speed: "", adaptive_mips: false, host_ram_floor_mb: "2048" },
  balanced: { preset: "3060-low-vram", upscaler: "dlss", frame_generation: "2x", frame_generator: "dlss", texture_detail: "full", texture_sharpness: "sharp", sharpening: "0.5", aniso: "", no_mods: false },
  quality: { preset: "ultra", upscaler: "dlss", frame_generation: "2x", frame_generator: "dlss", texture_detail: "full", texture_sharpness: "sharp", sharpening: "0.5", aniso: "", no_mods: false, ray_reconstruction: true, full_reflections: true },
  rescue: { preset: "low-ram", upscaler: "dlss", texture_detail: "2 levels down", texture_sharpness: "sharp", sharpening: "0.3", aniso: "off", no_mods: true, draw_scale: "50", traffic_density: "35", crowd_density: "35", render_scale: "2/3", frame_generation: "2x", frame_generator: "fsr", frame_batch_pool: "32", subrender_workers: "8", stream_speed: "", adaptive_mips: false, host_ram_floor_mb: "2048", rt_mode: "off", depth_of_field: false },
  custom: { preset: "custom" },
};

function applyHintExtras(hint) {
  if (hint.upscaler !== undefined) els.upscalerSel.value = hint.upscaler;
  if (hint.texture_detail !== undefined) els.texDetailSel.value = hint.texture_detail;
  if (hint.texture_sharpness !== undefined) els.texSharpSel.value = hint.texture_sharpness;
  if (hint.sharpening !== undefined) els.sharpenSel.value = hint.sharpening;
  if (hint.draw_scale !== undefined) els.drawSel.value = hint.draw_scale;
  if (hint.traffic_density !== undefined) els.trafficSel.value = hint.traffic_density;
  if (hint.crowd_density !== undefined) els.crowdSel.value = hint.crowd_density;
  if (hint.reflex !== undefined) els.reflexSel.value = hint.reflex;
  if (hint.ray_reconstruction !== undefined) els.rrToggle.checked = hint.ray_reconstruction;
  if (hint.raw_reflections !== undefined) els.rawToggle.checked = hint.raw_reflections;
  if (hint.full_reflections !== undefined) els.fullReflToggle.checked = hint.full_reflections;
  if (hint.frame_generation !== undefined) els.fgSel.value = hint.frame_generation;
  if (hint.frame_generator !== undefined) els.fgGenSel.value = hint.frame_generator;
  if (hint.rt_mode !== undefined) els.rtSel.value = hint.rt_mode;
  if (hint.weather_fix !== undefined) els.weatherFixToggle.checked = hint.weather_fix;
  if (hint.first_person !== undefined) els.firstPersonToggle.checked = hint.first_person;
  if (hint.depth_of_field !== undefined) els.dofToggle.checked = hint.depth_of_field;
  if (hint.vignette !== undefined) els.vignetteToggle.checked = hint.vignette;
  if (hint.aim_vignette !== undefined) els.aimVignetteToggle.checked = hint.aim_vignette;
  if (hint.dark_edges !== undefined) els.darkEdgesToggle.checked = hint.dark_edges;
  if (hint.heat_haze !== undefined) els.heatHazeToggle.checked = hint.heat_haze;
  if (hint.rain_fix !== undefined) els.rainFixToggle.checked = hint.rain_fix;
  syncSliderLabels();
}

function applyQuickProfile(key) {
  const p = QUICK_PROFILES[key];
  if (!p) return;
  const before = snapshotControls();
  const beforeSettings = collect();
  els.preset.value = p.preset;
  const hint = PRESET_HINTS[p.preset];
  if (hint) { els.resolution.value = hint.resolution; els.frameRate.value = hint.frameRate; }
  applyPresetHint();
  if (key !== "custom") {
    if (p.upscaler !== undefined) els.upscalerSel.value = p.upscaler;
    if (p.texture_detail !== undefined) els.texDetailSel.value = p.texture_detail;
    if (p.texture_sharpness !== undefined) els.texSharpSel.value = p.texture_sharpness;
    if (p.sharpening !== undefined) els.sharpenSel.value = p.sharpening;
    if (p.aniso !== undefined) els.anisoSel.value = p.aniso;
    if (p.no_mods !== undefined) els.noMods.checked = p.no_mods;
    if (p.ray_reconstruction !== undefined) els.rrToggle.checked = p.ray_reconstruction;
    if (p.raw_reflections !== undefined) els.rawToggle.checked = p.raw_reflections;
    if (p.full_reflections !== undefined) els.fullReflToggle.checked = p.full_reflections;
    if (p.draw_scale !== undefined) els.drawSel.value = p.draw_scale;
    if (p.traffic_density !== undefined) els.trafficSel.value = p.traffic_density;
    if (p.crowd_density !== undefined) els.crowdSel.value = p.crowd_density;
    syncSliderLabels();
    if (p.render_scale !== undefined) els.renderScaleSel.value = p.render_scale;
    if (p.frame_batch_pool !== undefined) els.batchPoolSel.value = p.frame_batch_pool;
    if (p.subrender_workers !== undefined) els.subrenderWorkersSel.value = p.subrender_workers;
    if (p.stream_speed !== undefined) els.streamSel.value = p.stream_speed;
    if (p.adaptive_mips !== undefined) els.adaptiveToggle.checked = p.adaptive_mips;
    if (p.host_ram_floor_mb !== undefined) els.ramFloorSel.value = p.host_ram_floor_mb;
    if (p.frame_generation !== undefined) els.fgSel.value = p.frame_generation;
    if (p.frame_generator !== undefined) els.fgGenSel.value = p.frame_generator;
    if (p.rt_mode !== undefined) els.rtSel.value = p.rt_mode;
    if (p.depth_of_field !== undefined) els.dofToggle.checked = p.depth_of_field;
    if (p.vignette !== undefined) els.vignetteToggle.checked = p.vignette;
    if (p.aim_vignette !== undefined) els.aimVignetteToggle.checked = p.aim_vignette;
    if (p.dark_edges !== undefined) els.darkEdgesToggle.checked = p.dark_edges;
    if (p.heat_haze !== undefined) els.heatHazeToggle.checked = p.heat_haze;
  }
  flashChangedControls(before);
  const pretty = { maxfps: "Max FPS", performance: "Performance", stable: "Stable driving", balanced: "Balanced", quality: "Quality", rescue: "Rescue (low-FPS fix)", custom: "Custom" }[key] || p.label || key;
  markOrigin(pretty);
  updateProfileSummary();
  save();
  setStatus("Profile applied: " + pretty + " — changed dials flash pink; tweak anything and it becomes Custom.");
  showChangeSummary("Preset applied", beforeSettings, collect());
}


async function refreshPlaces() {
  try {
    const p = await invoke("places_status");
    const fmt = (n) => (n || 0).toLocaleString("en-US");
    let line = p.pack_found
      ? "Pack: " + fmt(p.total) + " places — " + fmt(p.homes) + " homes, " + fmt(p.businesses) + " businesses, " + fmt(p.shops) + " shops, " + fmt(p.food_drink) + " food & drink, " + fmt(p.hotels) + " hotels."
      : "Places pack not found beside the launcher (mods/Kerosene/locations.txt).";
    line += p.installed
      ? " Installed kingscottish table: " + fmt(p.installed_entries) + " entries (" + p.installed_path + ")."
      : " kingscottish places file not installed yet at " + p.installed_path + " — Install the kingscottish mod via the Mods button first, then press the install button below.";
    els.placesStatus.textContent = line;
  } catch (e) { /* advisory */ }
}

async function refreshProfiles(prefer) {
  try {
    const names = await invoke("list_profiles");
    const sel = $("profileSelect");
    const current = prefer || sel.value;
    sel.innerHTML = "";
    const blank = document.createElement("option");
    blank.value = "";
    blank.textContent = names && names.length ? "Load profile…" : "(no saved profiles)";
    sel.appendChild(blank);
    for (const n of names || []) {
      const o = document.createElement("option");
      o.value = n;
      o.textContent = n;
      sel.appendChild(o);
    }
    if (current && (names || []).includes(current)) sel.value = current;
  } catch (e) { /* profiles are advisory */ }
}

function collect() {
  return {
    game_path: els.gamePath.value.trim(),
    core_override: els.coreOverride.value.trim(),
    preset: els.preset.value,
    resolution: els.resolution.value.trim(),
    frame_rate: els.frameRate.value.trim(),
    frame_pacing: els.pacing.checked,
    no_mods: els.noMods.checked,
    high_priority: els.highPriority.checked,
    upscaler: els.upscalerSel.value,
    frame_generation: els.fgSel.value,
    frame_generator: els.fgGenSel.value,
    texture_detail: els.texDetailSel.value,
    texture_sharpness: els.texSharpSel.value,
    sharpening: els.sharpenSel.value,
    aniso: els.anisoSel.value,
    display_mode: els.displaySel.value,
    ray_reconstruction: els.rrToggle.checked,
    raw_reflections: els.rawToggle.checked,
    full_reflections: els.fullReflToggle.checked,
    reflex: els.reflexSel.value,
    vsync: els.vsyncSel.value,
    render_scale: els.renderScaleSel.value,
    draw_scale: sliderVal("drawSel"),
    traffic_density: sliderVal("trafficSel"),
    crowd_density: sliderVal("crowdSel"),
    perf_overlay: els.perfOverlaySel.value,
    overlay_theme: els.overlayThemeSel.value,
    frame_batch_pool: els.batchPoolSel.value,
    subrender_workers: els.subrenderWorkersSel.value,
    pipeline_workers: els.pipelineWorkersSel.value,
    panel_key: els.panelKeySel.value,
    dlss_preset: els.dlssPresetInput.value.trim(),
    ultrawide: els.ultrawideToggle.checked,
    no_letterbox: els.letterboxToggle.checked,
    hdr: els.hdrToggle.checked,
    async_compute: els.asyncToggle.checked,
    prepare_mode: els.prepareModeSel.value,
    stream_speed: els.streamSel.value,
    adaptive_mips: els.adaptiveToggle.checked,
    log_hitches: els.hitchToggle.checked,
    rt_mode: els.rtSel.value,
    color_filter: els.colorFilterSel.value,
    dlss_jitter: els.dlssJitterSel.value,
    menu_scale: els.menuScaleSel.value,
    panel_scale: els.panelScaleSel.value,
    panel_position: els.panelPosSel.value,
    overlay_opacity: els.overlayOpacitySel.value,
    hdr_paper_white: els.hdrPaperSel.value,
    warp_reach: els.warpReachSel.value,
    swapchain_buffers: els.swapBuffersSel.value,
    present_max_inflight: els.presentInflightSel.value,
    reflex_cpu_sleep: els.reflexSleepSel.value,
    sl_reflex_sleep: els.slReflexSleepSel.value,
    rr_preset: els.rrPresetSel.value,
    rr_hold_frames: els.rrHoldSel.value,
    keep_graphics_pipelines: els.keepPipelinesSel.value,
    in_world_workers: els.inWorldWorkersSel.value,
    kept_mips_mb: els.keptMipsSel.value,
    dstorage_cache_gb: els.dstorageCacheSel.value,
    card_heap_mb: els.cardHeapSel.value,
    geometry_chunk_mb: els.geomChunkSel.value,
    host_ram_floor_mb: els.ramFloorSel.value,
    depth_of_field: els.dofToggle.checked,
    vignette: els.vignetteToggle.checked,
    aim_vignette: els.aimVignetteToggle.checked,
    dark_edges: els.darkEdgesToggle.checked,
    heat_haze: els.heatHazeToggle.checked,
    rain_fix: els.rainFixToggle.checked,
    weather_fix: els.weatherFixToggle.checked,
    first_person: els.firstPersonToggle.checked,
    frame_warp_with_fg: els.warpFgToggle.checked,
    submit_ahead: els.submitAheadToggle.checked,
    reflex_with_xefg: els.reflexXefgToggle.checked,
    rr_specular_motion: els.rrSpecToggle.checked,
    rr_in_order: els.rrInOrderToggle.checked,
    no_tearing: els.noTearingToggle.checked,
    lazy_pipelines: els.lazyToggle.checked,
    hide_pipeline_banner: els.hideBannerToggle.checked,
    thin_priority: els.thinPrioritySel.value,
    pipeline_banner: els.pipelineBannerSel.value,
    dlss_keep_sr: els.dlssKeepSrSel.value,
    d3d12_bg_mode: els.d3d12BgSel.value,
    keep_min_free_mb: els.keepMinFreeSel.value,
    driver_cache_warm: els.driverCacheWarmToggle.checked,
    bg_ecores: els.bgEcoresToggle.checked,
    script_guard: els.scriptGuardToggle.checked,
    helper_at_entry: els.helperEntryToggle.checked,
    filled_levels: els.filledLevelsToggle.checked,
    cull_first: els.cullFirstToggle.checked,
    rt_fast_trace: els.rtFastTraceToggle.checked,
    gpu_timing: els.gpuTimingToggle.checked,
    stream_score: els.streamScoreToggle.checked,
    rr_check: els.rrCheckToggle.checked,
    keep_drawn_pipelines: els.keepDrawnToggle.checked,
    keep_world_load: els.keepWorldToggle.checked,
    quad_prewarm: els.quadPrewarmToggle.checked,
    ini_upscaler_mode: els.iniUpscalerModeSel.value,
    ini_taa: els.iniTaaSel.value,
    ini_motion_blur: els.iniMotionBlurSel.value,
    ini_motion_blur_limit: els.iniMotionBlurLimitSel.value,
    ini_motion_blur_scale: els.iniMotionBlurScaleSel.value,
    ini_gamma: els.iniGammaSel.value,
    ini_menu_key: els.iniMenuKeySel.value,
    ini_first_person_fov: els.iniFpFovSel.value,
    ini_frame_warp: els.iniFrameWarpSel.value,
    ini_perf_alerts: els.iniPerfAlertsSel.value,
    ini_hdr_peak_brightness: els.iniHdrPeakSel.value,
    ini_hdr_brightness: els.iniHdrBrightSel.value,
    ini_hdr_black_level: els.iniHdrBlackSel.value,
    directional_shadow_quality: els.directional_shadow_qualitySel.value,
    global_illumination_quality: els.global_illumination_qualitySel.value,
    lighting_quality: els.lighting_qualitySel.value,
    local_shadow_quality: els.local_shadow_qualitySel.value,
    mirror_quality: els.mirror_qualitySel.value,
    particle_quality: els.particle_qualitySel.value,
    reflection_quality: els.reflection_qualitySel.value,
    subsurface_scatter_quality: els.subsurface_scatter_qualitySel.value,
    tessellation: els.tessellationSel.value,
    volumetrics_quality: els.volumetrics_qualitySel.value,
    water_quality: els.water_qualitySel.value,
    alpha_transmission: els.alpha_transmissionSel.value,
    bvh_quality: els.bvh_qualitySel.value,
    decal_quality: els.decal_qualitySel.value,
    deepsurface_quality: els.deepsurface_qualitySel.value,
    directional_screen_space_shadow_quality: els.directional_screen_space_shadow_qualitySel.value,
    fur_display_quality: els.fur_display_qualitySel.value,
    hair_simulation_quality: els.hair_simulation_qualitySel.value,
    pom_quality: els.pom_qualitySel.value,
    shadow_alpha_shadow_quality: els.shadow_alpha_shadow_qualitySel.value,
    shadow_alpha_tinted_shadows: els.shadow_alpha_tinted_shadowsSel.value,
    shadow_grass_shadows: els.shadow_grass_shadowsSel.value,
    shadow_long_shadows: els.shadow_long_shadowsSel.value,
    shadow_particle_shadows: els.shadow_particle_shadowsSel.value,
    shadow_soft_shadows: els.shadow_soft_shadowsSel.value,
    tree_quality: els.tree_qualitySel.value,
    imposter_quality: els.imposter_qualitySel.value,
    volumetrics_lighting_quality: els.volumetrics_lighting_qualitySel.value,
    water_lighting_quality: els.water_lighting_qualitySel.value,
    water_simulation_quality: els.water_simulation_qualitySel.value,
    water_surface_wave_sim_quality: els.water_surface_wave_sim_qualitySel.value,
    water_tessellation_quality: els.water_tessellation_qualitySel.value,
    world_height_shadow_quality: els.world_height_shadow_qualitySel.value,
    timecycle_quality: els.timecycle_qualitySel.value,
    texture_streaming_quality: els.texture_streaming_qualitySel.value,
    water_reflection_res_x: els.water_reflection_res_xSel.value,
    water_reflection_res_y: els.water_reflection_res_ySel.value,
    matrix_rain: els.rainToggle.checked,
    patch_mod_branding: els.patchModsToggle.checked,
    saves_data_dir: els.savesDataDirIn.value,
  };
}

function apply(settings) {
  els.gamePath.value = settings.game_path || "";
  els.coreOverride.value = settings.core_override || "";
  els.preset.value = settings.preset || "3060-low-vram";
  els.resolution.value = settings.resolution || "";
  els.frameRate.value = settings.frame_rate || "";
  els.pacing.checked = settings.frame_pacing !== false;
  els.noMods.checked = settings.no_mods === true;
  els.highPriority.checked = settings.high_priority === true;
  els.upscalerSel.value = settings.upscaler || "";
  els.fgSel.value = settings.frame_generation || "";
  els.fgGenSel.value = settings.frame_generator || "";
  els.texDetailSel.value = settings.texture_detail || "";
  els.texSharpSel.value = settings.texture_sharpness || "";
  els.sharpenSel.value = settings.sharpening || "";
  els.anisoSel.value = settings.aniso || "";
  els.displaySel.value = settings.display_mode || "";
  els.rrToggle.checked = settings.ray_reconstruction === true;
  els.rawToggle.checked = settings.raw_reflections === true;
  els.fullReflToggle.checked = settings.full_reflections === true;
  els.reflexSel.value = settings.reflex || "";
  els.vsyncSel.value = settings.vsync || "";
  els.renderScaleSel.value = settings.render_scale || "";
  els.drawSel.value = settings.draw_scale ? settings.draw_scale : "0";
  els.trafficSel.value = settings.traffic_density ? settings.traffic_density : "0";
  els.crowdSel.value = settings.crowd_density ? settings.crowd_density : "0";
  syncSliderLabels();
  els.perfOverlaySel.value = settings.perf_overlay || "";
  els.overlayThemeSel.value = settings.overlay_theme === "crown" ? "kingscottish" : (settings.overlay_theme || "kingscottish");
  els.batchPoolSel.value = settings.frame_batch_pool || "";
  els.subrenderWorkersSel.value = settings.subrender_workers || "";
  els.pipelineWorkersSel.value = settings.pipeline_workers || "";
  els.panelKeySel.value = settings.panel_key || "";
  els.dlssPresetInput.value = settings.dlss_preset || "";
  els.ultrawideToggle.checked = settings.ultrawide === true;
  els.letterboxToggle.checked = settings.no_letterbox === true;
  els.hdrToggle.checked = settings.hdr === true;
  els.asyncToggle.checked = settings.async_compute === true;
  els.prepareModeSel.value = settings.prepare_mode || "full";
  els.streamSel.value = settings.stream_speed || "";
  els.adaptiveToggle.checked = settings.adaptive_mips === true;
  els.hitchToggle.checked = settings.log_hitches === true;
  els.rtSel.value = settings.rt_mode || "";
  els.colorFilterSel.value = settings.color_filter || "";
  els.dlssJitterSel.value = settings.dlss_jitter || "";
  els.menuScaleSel.value = settings.menu_scale || "";
  els.panelScaleSel.value = settings.panel_scale || "";
  els.panelPosSel.value = settings.panel_position || "";
  els.overlayOpacitySel.value = settings.overlay_opacity || "";
  els.hdrPaperSel.value = settings.hdr_paper_white || "";
  els.warpReachSel.value = settings.warp_reach || "";
  els.swapBuffersSel.value = settings.swapchain_buffers || "";
  els.presentInflightSel.value = settings.present_max_inflight || "";
  els.reflexSleepSel.value = settings.reflex_cpu_sleep || "";
  els.slReflexSleepSel.value = settings.sl_reflex_sleep || "";
  els.rrPresetSel.value = settings.rr_preset || "";
  els.rrHoldSel.value = settings.rr_hold_frames || "";
  els.keepPipelinesSel.value = settings.keep_graphics_pipelines || "";
  els.inWorldWorkersSel.value = settings.in_world_workers || "";
  els.keptMipsSel.value = settings.kept_mips_mb || "";
  els.dstorageCacheSel.value = settings.dstorage_cache_gb || "";
  els.cardHeapSel.value = settings.card_heap_mb || "";
  els.geomChunkSel.value = settings.geometry_chunk_mb || "";
  els.ramFloorSel.value = settings.host_ram_floor_mb || "";
  els.dofToggle.checked = settings.depth_of_field !== false;
  els.vignetteToggle.checked = settings.vignette !== false;
  els.aimVignetteToggle.checked = settings.aim_vignette !== false;
  els.darkEdgesToggle.checked = settings.dark_edges !== false;
  els.heatHazeToggle.checked = settings.heat_haze !== false;
  els.rainFixToggle.checked = settings.rain_fix !== false;
  els.weatherFixToggle.checked = settings.weather_fix === true;
  els.firstPersonToggle.checked = settings.first_person === true;
  els.warpFgToggle.checked = settings.frame_warp_with_fg === true;
  els.submitAheadToggle.checked = settings.submit_ahead === true;
  els.reflexXefgToggle.checked = settings.reflex_with_xefg === true;
  els.rrSpecToggle.checked = settings.rr_specular_motion !== false;
  els.rrInOrderToggle.checked = settings.rr_in_order === true;
  els.noTearingToggle.checked = settings.no_tearing === true;
  els.lazyToggle.checked = settings.lazy_pipelines === true;
  els.hideBannerToggle.checked = settings.hide_pipeline_banner === true;
  els.thinPrioritySel.value = settings.thin_priority || "";
  els.pipelineBannerSel.value = settings.pipeline_banner || "";
  els.dlssKeepSrSel.value = settings.dlss_keep_sr || "";
  els.d3d12BgSel.value = settings.d3d12_bg_mode || "";
  els.keepMinFreeSel.value = settings.keep_min_free_mb || "";
  els.driverCacheWarmToggle.checked = settings.driver_cache_warm !== false;
  els.bgEcoresToggle.checked = settings.bg_ecores !== false;
  els.scriptGuardToggle.checked = settings.script_guard !== false;
  els.helperEntryToggle.checked = settings.helper_at_entry !== false;
  els.filledLevelsToggle.checked = settings.filled_levels === true;
  els.cullFirstToggle.checked = settings.cull_first === true;
  els.rtFastTraceToggle.checked = settings.rt_fast_trace === true;
  els.gpuTimingToggle.checked = settings.gpu_timing === true;
  els.streamScoreToggle.checked = settings.stream_score === true;
  els.rrCheckToggle.checked = settings.rr_check === true;
  els.keepDrawnToggle.checked = settings.keep_drawn_pipelines === true;
  els.keepWorldToggle.checked = settings.keep_world_load === true;
  els.quadPrewarmToggle.checked = settings.quad_prewarm === true;
  els.iniUpscalerModeSel.value = settings.ini_upscaler_mode || "";
  els.iniTaaSel.value = settings.ini_taa || "";
  els.iniMotionBlurSel.value = settings.ini_motion_blur || "";
  els.iniMotionBlurLimitSel.value = settings.ini_motion_blur_limit || "";
  els.iniMotionBlurScaleSel.value = settings.ini_motion_blur_scale || "";
  els.iniGammaSel.value = settings.ini_gamma || "";
  els.iniMenuKeySel.value = settings.ini_menu_key || "";
  els.iniFpFovSel.value = settings.ini_first_person_fov || "";
  els.iniFrameWarpSel.value = settings.ini_frame_warp || "";
  els.iniPerfAlertsSel.value = settings.ini_perf_alerts || "";
  els.iniHdrPeakSel.value = settings.ini_hdr_peak_brightness || "";
  els.iniHdrBrightSel.value = settings.ini_hdr_brightness || "";
  els.iniHdrBlackSel.value = settings.ini_hdr_black_level || "";
  els.directional_shadow_qualitySel.value = settings.directional_shadow_quality || "";
  els.global_illumination_qualitySel.value = settings.global_illumination_quality || "";
  els.lighting_qualitySel.value = settings.lighting_quality || "";
  els.local_shadow_qualitySel.value = settings.local_shadow_quality || "";
  els.mirror_qualitySel.value = settings.mirror_quality || "";
  els.particle_qualitySel.value = settings.particle_quality || "";
  els.reflection_qualitySel.value = settings.reflection_quality || "";
  els.subsurface_scatter_qualitySel.value = settings.subsurface_scatter_quality || "";
  els.tessellationSel.value = settings.tessellation || "";
  els.volumetrics_qualitySel.value = settings.volumetrics_quality || "";
  els.water_qualitySel.value = settings.water_quality || "";
  els.alpha_transmissionSel.value = settings.alpha_transmission || "";
  els.bvh_qualitySel.value = settings.bvh_quality || "";
  els.decal_qualitySel.value = settings.decal_quality || "";
  els.deepsurface_qualitySel.value = settings.deepsurface_quality || "";
  els.directional_screen_space_shadow_qualitySel.value = settings.directional_screen_space_shadow_quality || "";
  els.fur_display_qualitySel.value = settings.fur_display_quality || "";
  els.hair_simulation_qualitySel.value = settings.hair_simulation_quality || "";
  els.pom_qualitySel.value = settings.pom_quality || "";
  els.shadow_alpha_shadow_qualitySel.value = settings.shadow_alpha_shadow_quality || "";
  els.shadow_alpha_tinted_shadowsSel.value = settings.shadow_alpha_tinted_shadows || "";
  els.shadow_grass_shadowsSel.value = settings.shadow_grass_shadows || "";
  els.shadow_long_shadowsSel.value = settings.shadow_long_shadows || "";
  els.shadow_particle_shadowsSel.value = settings.shadow_particle_shadows || "";
  els.shadow_soft_shadowsSel.value = settings.shadow_soft_shadows || "";
  els.tree_qualitySel.value = settings.tree_quality || "";
  els.imposter_qualitySel.value = settings.imposter_quality || "";
  els.volumetrics_lighting_qualitySel.value = settings.volumetrics_lighting_quality || "";
  els.water_lighting_qualitySel.value = settings.water_lighting_quality || "";
  els.water_simulation_qualitySel.value = settings.water_simulation_quality || "";
  els.water_surface_wave_sim_qualitySel.value = settings.water_surface_wave_sim_quality || "";
  els.water_tessellation_qualitySel.value = settings.water_tessellation_quality || "";
  els.world_height_shadow_qualitySel.value = settings.world_height_shadow_quality || "";
  els.timecycle_qualitySel.value = settings.timecycle_quality || "";
  els.texture_streaming_qualitySel.value = settings.texture_streaming_quality || "";
  els.water_reflection_res_xSel.value = settings.water_reflection_res_x || "";
  els.water_reflection_res_ySel.value = settings.water_reflection_res_y || "";
  els.rainToggle.checked = settings.matrix_rain !== false;
  els.patchModsToggle.checked = settings.patch_mod_branding !== false;
  if (els.rainToggle2) els.rainToggle2.checked = els.rainToggle.checked;
  els.savesDataDirIn.value = settings.saves_data_dir || "";
}

function setStatus(text) { els.statusLine.textContent = text || ""; }

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return (bytes || 0) + " B";
  const units = ["KB", "MB", "GB", "TB"];
  let v = bytes / 1024;
  let i = -1;
  do { v /= 1024; i += 1; } while (v >= 1024 && i < units.length - 1);
  return v.toFixed(1) + " " + units[i];
}

let lastCaches = [];

async function refreshSetup() {
  let ramLine = "";
  try {
    const ram = await invoke("ram_info");
    if (ram && ram.total_mb > 0) {
      ramLine =
        "RAM: " + formatBytes(ram.free_mb * 1048576) + " free of " + formatBytes(ram.total_mb * 1048576);
    }
  } catch (e) { /* advisory */ }
  try {
    const s = await invoke("setup_status", { coreOverride: els.coreOverride.value.trim() });
    const lines = [];
    lines.push(
      (s.core_found ? "✓ Core: " : "✗ Core: not found beside the launcher") +
      (s.core_found ? s.core_path + (s.core_legacy ? " (legacy vodka.exe — a copy renamed to crown.exe works too)" : " (crown.exe)") : "")
    );
    if (ramLine) lines.push(ramLine);
    if (s.game_path) {
      lines.push("✓ Game: " + s.game_path);
      if (s.game_drive_media === "HDD") lines.push("⚠ Storage: the game is on a hard drive — moving it to an SSD usually fixes fast-driving texture pop-in and long loads. (Crown never moves files.)");
    } else if (s.game_candidates && s.game_candidates.length) {
      lines.push("⚠ Game: not set — " + s.game_candidates.length + " candidate(s) found (Find my game)");
    } else {
      lines.push("✗ Game: not set (Browse… or Find my game)");
    }
    if (s.missing_runtime && s.missing_runtime.length) {
      lines.push("⚠ Runtime folders missing beside the core: " + s.missing_runtime.join(", ") + " (Repair runtimes fetches them)");
    } else {
      lines.push("✓ Runtime folders present");
    }
    $("setupList").textContent = lines.join("\n");
    lastSetupStatus = s;
    updateSysTiles();
  } catch (e) {
    $("setupList").textContent = "status check failed: " + e;
  }
  try {
    const sys = await invoke("system_info");
    $("sysInfo").textContent =
      "GPU: " + sys.gpu + " · " + sys.vram + " · driver " + sys.driver + "\n" +
      "CPU: " + sys.cpu_threads + " threads · OS: " + sys.os;
  } catch (e) { /* hardware snapshot is advisory */ }
  try {
    const caches = await invoke("cache_sizes");
    lastCaches = caches || [];
    const total = (caches || []).reduce((a, c) => a + (c.bytes || 0), 0);
    $("cacheInfo").textContent =
      (caches || []).map((c) => "Cache: " + formatBytes(c.bytes) + " — " + c.path).join("\n") +
      (total > 2 * 1024 * 1024 * 1024
        ? "\nLarge shader cache — if first launches feel slow, Clear shader cache then Prepare shaders."
        : "");
  } catch (e) { /* cache sizes are advisory only */ }
  refreshFgStatus();
}

async function refreshCore() {
  try {
    const info = await invoke("get_core_info", { coreOverride: els.coreOverride.value.trim() });
    if (info.found) {
      let running = false;
      try { running = await invoke("is_running"); } catch (e) { /* advisory */ }
      els.launchBtn.disabled = running;
      els.coreStatus.textContent =
        (info.legacy ? "legacy vodka.exe found" : "crown.exe found") + (running ? " · running" : "");
      els.coreStatus.className = "status ok";
      els.corePath.textContent = info.path;
    } else {
      els.launchBtn.disabled = true;
      els.coreStatus.textContent = "core not found";
      els.coreStatus.className = "status warn";
      els.corePath.textContent =
        "Place crown.exe (or the current build, vodka.exe) beside this launcher, or set a core override.";
    }
  } catch (e) {
    els.launchBtn.disabled = true;
    els.coreStatus.textContent = "check failed";
    els.coreStatus.className = "status warn";
    els.corePath.textContent = String(e);
  }
  refreshSetup();
}

async function updateVram() {
  try {
    const mb = await invoke("running_vram");
    $("vramLive").textContent = mb
      ? "Game VRAM now: " + formatBytes(mb * 1048576) + " (live via nvidia-smi)"
      : "";
  } catch (e) { /* advisory */ }
}

async function refreshFgStatus() {
  try {
    const fg = await invoke("fg_status");
    const mark = (ok) => (ok ? "✓" : "✗");
    $("fgStatus").textContent =
      "Frame gen ready — DLSS " + mark(fg.dlss) + " · FSR " + mark(fg.fsr) +
      " · XeSS " + mark(fg.xess) + " · DLSS INT8 (3060 fast path) " + mark(fg.int8) +
      (fg.dlss && fg.int8
        ? " — DLSS FG good to go."
        : " — missing pieces can be fetched with Repair runtimes.");
  } catch (e) { /* advisory */ }
}

async function refreshLog() {
  try {
    els.logOut.textContent = await invoke("read_log", { lines: 120 });
  } catch (e) {
    els.logOut.textContent = String(e);
  }
  updateVram();
}

async function save() {
  const after = collect();
  const before = lastSavedSettings;
  await invoke("save_settings", { settings: after });
  lastSavedSettings = after;
  if (suppressNextPending) { suppressNextPending = false; return; }
  if (before && !pendingChange) {
    const diffs = settingsDiffFiltered(before, after);
    if (diffs.length) {
      pendingChange = { title: "Settings change", before: before, after: after, diffs: diffs.slice(0, 12), createdAt: Date.now(), state: "awaiting-launch" };
      if (modChangeSnapshot) pendingChange.modSnapshot = modChangeSnapshot;
      savePendingChange();
      renderCrashRecovery();
    }
  }
}

function initTabs(initialGamePath) {
  const mainBtns = [...document.querySelectorAll("[data-maintab]")];
  const subBtns = [...document.querySelectorAll("[data-subtab]")];
  const subBar = $("subTabs");
  let main = "settings";
  let sub = initialGamePath ? "graphics" : "game";
  let hadSavedTab = false;
  try {
    const saved = localStorage.getItem("crown.tab");
    if (saved) {
      hadSavedTab = true;
      const parts = saved.split("/");
      if (parts[0]) main = parts[0];
      if (parts[1]) sub = parts[1];
    }
  } catch (e) {}
  if (!hadSavedTab) main = "home";
  function applyTabs() {
    mainBtns.forEach((b) => b.classList.toggle("active", b.dataset.maintab === main));
    subBtns.forEach((b) => b.classList.toggle("active", b.dataset.subtab === sub));
    if (subBar) subBar.style.display = main === "settings" ? "" : "none";
    document.querySelectorAll(".card[data-tab]").forEach((card) => {
      const tabs = (card.dataset.tab || "").split(/\s+/);
      const show = tabs.includes(main) && (main !== "settings" || !card.dataset.sub || card.dataset.sub === sub);
      card.hidden = !show;
    });
    if (main === "home") updateHome();
    if (main === "system") updateSysTiles();
    try { localStorage.setItem("crown.tab", main + "/" + sub); } catch (e) {}
  }
  mainBtns.forEach((b) => b.addEventListener("click", () => { main = b.dataset.maintab; applyTabs(); }));
  subBtns.forEach((b) => b.addEventListener("click", () => { sub = b.dataset.subtab; applyTabs(); }));
  applyTabs();
}

async function refreshSaves() {
  try {
    const s = await invoke("saves_status", { settings: collect() });
    const bits = [];
    bits.push(`Crown uses this data folder: ${s.data_dir} (${s.source})`);
    if (s.save_dirs && s.save_dirs.length) {
      bits.push(`Save folder(s) found: ${s.save_dirs.join(" · ")} — saves in here (including from the VODKA launcher) load automatically.`);
    } else if (s.save_files > 0) {
      bits.push(`No save folder inside yet (${s.save_files} files in the data folder) — saves appear here after you play.`);
    } else {
      bits.push("No save folders found in any known location yet — after your first Crown launch, saves appear in the folder above.");
    }
    const effCand = (s.candidates || []).find((c) => c.effective);
    const bestCand = (s.candidates || []).reduce((a, c) => (c.save_files > (a ? a.save_files : 0) ? c : a), null);
    if (effCand && !effCand.save_files && bestCand && bestCand.save_files > 0) {
      bits.push(`⚠ Crown is not using the folder with ${bestCand.save_files} save file(s) (${bestCand.path}) — click "Use this folder" there below, or "Choose saves folder…".`);
    }
    els.savesStatus.textContent = bits.join("\n");
    els.modsStatus.textContent = s.mods_exists
      ? `Mods folder: ${s.mods_dir} (${s.asi_count} .asi mod file(s) found).`
      : `Mods folder not found yet: ${s.mods_dir} — install the kingscottish mod from the checklist (Game tab) or create it beside the core.`;
    const box = els.savesCandidates;
    box.innerHTML = "";
    async function chooseSaves(path) {
      try {
        els.savesDataDirIn.value = path;
        await invoke("save_settings", { settings: { ...collect(), saves_data_dir: path } });
        setStatus(path ? `Saves folder set: ${path}` : "Saves folder: auto-find on");
        await refreshSaves();
      } catch (e) { setStatus("Could not set saves folder: " + e); }
    }
    if (els.savesDataDirIn.value) {
      const row = document.createElement("div");
      row.className = "row between";
      row.style.marginTop = "6px";
      const info = document.createElement("span");
      info.className = "hint";
      info.style.margin = "0";
      info.textContent = "Auto-find is off — you picked a folder manually.";
      const b = document.createElement("button");
      b.type = "button";
      b.className = "small";
      b.textContent = "Auto-find saves";
      b.addEventListener("click", () => { chooseSaves(""); });
      row.appendChild(info);
      row.appendChild(b);
      box.appendChild(row);
    }
    (s.candidates || []).forEach((c) => {
      const row = document.createElement("div");
      row.className = "row between";
      row.style.marginTop = "6px";
      const info = document.createElement("span");
      info.className = "hint";
      info.style.margin = "0";
      const saveTxt = c.save_dirs && c.save_dirs.length ? ` · ${c.save_files} save file(s) in ${c.save_dirs.length} save folder(s)` : "";
      info.textContent = `${c.label}: ${c.path}${c.exists ? ` (${c.file_count} files${saveTxt})` : " (not present)"}${c.effective ? " — IN USE" : ""}`;
      row.appendChild(info);
      if (!c.effective && c.exists) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "small";
        b.textContent = "Use this folder";
        b.addEventListener("click", () => { chooseSaves(c.path); });
        row.appendChild(b);
      }
      box.appendChild(row);
    });
  } catch (e) {
    els.savesStatus.textContent = "Saves status unavailable: " + e;
  }
}

let propertiesState = null;
function fmtMoney(n) { return "$" + n.toLocaleString("en-US"); }
function renderProperties() {
  const s = propertiesState;
  if (!s) return;
  els.propertiesStatus.textContent = `Cash ${fmtMoney(s.cash)} · Owned ${s.owned_count} ${s.owned_count === 1 ? "property" : "properties"} worth ${fmtMoney(s.owned_value)}`;
  const filter = els.propertiesFilter.value;
  const q = (els.propertiesSearch.value || "").trim().toLowerCase();
  const ownedSet = new Set(s.owned);
  const box = els.propertiesList;
  box.innerHTML = "";
  let shown = 0;
  for (const p of s.catalog) {
    const owned = ownedSet.has(p.id);
    if (filter === "owned" && !owned) continue;
    if (filter !== "all" && filter !== "owned" && p.category !== filter) continue;
    if (q && !(p.name.toLowerCase().includes(q) || p.district.toLowerCase().includes(q) || p.region.toLowerCase().includes(q))) continue;
    shown++;
    const row = document.createElement("div");
    row.className = "prop-row";
    const info = document.createElement("span");
    info.textContent = `${p.name} — ${p.category} · ${p.district}, ${p.region} · ${fmtMoney(p.price)}`;
    row.appendChild(info);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "small";
    if (owned) {
      b.textContent = "Sell (90%)";
      b.addEventListener("click", async () => {
        try { setStatus(await invoke("property_sell", { id: p.id })); } catch (e) { setStatus(String(e)); }
        refreshProperties();
      });
    } else {
      b.textContent = "Buy";
      b.disabled = s.cash < p.price;
      b.addEventListener("click", async () => {
        try { setStatus(await invoke("property_buy", { id: p.id })); } catch (e) { setStatus(String(e)); }
        refreshProperties();
      });
    }
    row.appendChild(b);
    box.appendChild(row);
  }
  if (!shown) {
    const d = document.createElement("div");
    d.className = "hint";
    d.textContent = "No properties match — clear the search or pick another category.";
    box.appendChild(d);
  }
}
async function refreshProperties() {
  try {
    propertiesState = await invoke("properties_status");
    renderProperties();
  } catch (e) {
    els.propertiesStatus.textContent = "Properties unavailable: " + e;
  }
}

const frontendErrors = [];
window.addEventListener("error", (e) => {
  frontendErrors.push(`JS error: ${e.message || "unknown"}${e.filename ? " (" + e.filename + ":" + (e.lineno || "?") + ")" : ""}`);
  if (frontendErrors.length > 20) frontendErrors.shift();
});
window.addEventListener("unhandledrejection", (e) => {
  frontendErrors.push("Unhandled rejection: " + String(e.reason && e.reason.message ? e.reason.message : e.reason));
  if (frontendErrors.length > 20) frontendErrors.shift();
});
let lastErrorReport = null;
function renderErrorReport(report) {
  lastErrorReport = report;
  const errs = report.errors || [];
  const warns = report.warnings || [];
  const probs = report.problems || [];
  const hitches = report.hitch_count || 0;
  els.errorCounts.textContent = `${errs.length ? "✗" : "✓"} ${errs.length} errors · ${warns.length + hitches} warnings · ${probs.length} problem(s) · ${report.lines_scanned || 0} log lines scanned`;
  els.errorCounts.style.color = errs.length ? "#ff6b6b" : "";
  const box = els.errorList;
  box.innerHTML = "";
  const addLine = (cls, text) => {
    const d = document.createElement("div");
    d.className = cls;
    d.textContent = text;
    box.appendChild(d);
  };
  for (const p of probs) { addLine("problem-line", "⚠ " + p); addLine("explain-line", "→ " + explainProblem(p)); }
  for (const e of errs) addLine("err-line", e);
  if (hitches > 0) addLine("warn-line", `⚠ ${hitches} frame hitch(es) (prep spikes) in log`);
  for (const h of (report.hitch_samples || [])) addLine("warn-line", h);
  for (const w of warns) addLine("warn-line", w);
  if (!probs.length && !errs.length && !warns.length && !hitches) {
    addLine("ok-line", "✓ No errors or warnings found in the logs.");
  }
  updateSysTiles();
  const crashCard = $("crashCard");
  if (crashCard) {
    const hasCrash = errs.length > 0 || hitches > 0;
    crashCard.hidden = !hasCrash;
    if (hasCrash) {
      const first = errs[0] || (report.hitch_samples && report.hitch_samples[0]) || "";
      $("crashSummary").textContent =
        "Last scan: " + errs.length + " error(s), " + hitches + " hitch(es)." + (first ? "\nFirst problem: " + first.slice(0, 180) : "") +
        "\nSafe next steps: 🛟 Rescue profile → Prepare shaders (Full) → Launch without mods (Mods tab) → Scan again. Full log below — Expand shows everything. This summary is kept after restarts until the next scan.";
    }
  }
  try { localStorage.setItem("crown.lastCrashReport", JSON.stringify(report)); } catch (e) {}
}
async function refreshErrorReport(auto) {
  try {
    const report = await invoke("error_report");
    renderErrorReport(report);
    if (auto && report.errors && report.errors.length) {
      setStatus(`Game exited — ${report.errors.length} error(s) in the log. Open System → Problems scanner for details.`);
    }
    return report;
  } catch (e) {
    els.errorCounts.textContent = "scan failed: " + e;
    return null;
  }
}
async function copyErrorReport() {
  try {
    const report = lastErrorReport || (await refreshErrorReport(false));
    if (!report) { setStatus("Error report scan failed — try Scan for errors first."); return; }
    const parts = [];
    parts.push("CROWN ERROR REPORT");
    parts.push("== Setup problems ==");
    parts.push((report.problems || []).length ? report.problems.map((p) => p + "\n   -> " + explainProblem(p)).join("\n") : "(none)");
    parts.push(`== Errors (${(report.errors || []).length}) ==`);
    parts.push((report.errors || []).length ? report.errors.join("\n") : "(none)");
    parts.push(`== Warnings (${(report.warnings || []).length}) + ${report.hitch_count || 0} frame hitches ==`);
    parts.push((report.warnings || []).length ? report.warnings.join("\n") : "(none)");
    if ((report.hitch_samples || []).length) parts.push("-- worst hitches --\n" + report.hitch_samples.join("\n"));
    parts.push("== Frontend errors ==");
    parts.push(frontendErrors.length ? frontendErrors.join("\n") : "(none)");
    parts.push("== Log files scanned ==");
    parts.push((report.files_scanned || []).join("\n") || "(none)");
    try { parts.push("== Diagnostics ==\n" + (await invoke("diagnostics"))); } catch (e) {}
    const text = parts.join("\n\n");
    els.errorReportOut.value = text;
    els.errorReportOut.hidden = false;
    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch (e) {}
    setStatus(copied
      ? "Error report copied — paste it into the Crown chat and I'll fix from there."
      : "Error report shown below — select all, copy, and paste it into the Crown chat.");
  } catch (e) { setStatus("Copy error report failed: " + e); }
}

function sliderVal(id) {
  const el = document.getElementById(id);
  const v = el ? el.value : "";
  return v === "0" ? "" : v;
}
function syncSliderLabels() {
  const pairs = [["drawSel", "drawVal"], ["trafficSel", "trafficVal"], ["crowdSel", "crowdVal"]];
  for (const [id, vid] of pairs) {
    const el = document.getElementById(id);
    const lab = document.getElementById(vid);
    if (!el || !lab) continue;
    lab.textContent = el.value === "0" ? "Default" : el.value + "%";
  }
}

async function init() {

// ---- Matrix rain background (transparent window, lightweight) ----
// Canvas trails fade via destination-out so the window stays truly
// transparent. Throttled to ~30fps, pauses while hidden (tray) or
// when the Matrix rain toggle is off. Off by default under
// prefers-reduced-motion.
const rainState = { raf: 0, last: 0, cols: 0, drops: [], on: false };
function rainResize() {
  const c = $("rain");
  if (!c) return;
  c.width = window.innerWidth;
  c.height = window.innerHeight;
  rainState.cols = Math.floor(c.width / 18);
  rainState.drops = Array.from({ length: rainState.cols }, () => ({
    y: Math.random() * (c.height / 16),
    s: 0.4 + Math.random() * 0.9,
  }));
}
function rainStep(t) {
  if (!rainState.on) return;
  rainState.raf = requestAnimationFrame(rainStep);
  if (t - rainState.last < 33) return;
  rainState.last = t;
  const c = $("rain");
  const ctx = c.getContext("2d");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "rgba(0,0,0,0.11)";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.globalCompositeOperation = "source-over";
  ctx.font = "15px ui-monospace, Consolas, monospace";
  const glyphs = "アイウエオカキクケコサシスセソタチツテトナニヌネノ01<Crown>#$*+=-";
  for (let i = 0; i < rainState.cols; i++) {
    const d = rainState.drops[i];
    const ch = glyphs[(Math.random() * glyphs.length) | 0];
    ctx.fillStyle = Math.random() < 0.06 ? "rgba(255,110,199,0.85)" : "rgba(0,255,204,0.5)";
    ctx.fillText(ch, i * 18, d.y * 16);
    if (d.y * 16 > c.height && Math.random() > 0.976) d.y = 0;
    d.y += d.s;
  }
}
function setRain(on) {
  const c = $("rain");
  if (!c) return;
  rainState.on = on;
  cancelAnimationFrame(rainState.raf);
  if (on) {
    rainResize();
    rainState.last = 0;
    rainState.raf = requestAnimationFrame(rainStep);
  } else {
    c.getContext("2d").clearRect(0, 0, c.width, c.height);
  }
}
window.addEventListener("resize", () => { if (rainState.on) rainResize(); });

  try { apply(await invoke("load_settings")); } catch (e) { setStatus("settings: " + e); }
  initTabs(els.gamePath.value);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) els.rainToggle.checked = false;
  setRain(els.rainToggle.checked);
  els.rainToggle.addEventListener("change", () => { if (els.rainToggle2) els.rainToggle2.checked = els.rainToggle.checked; setRain(els.rainToggle.checked); });
  if (els.rainToggle2) els.rainToggle2.addEventListener("change", () => { els.rainToggle.checked = els.rainToggle2.checked; setRain(els.rainToggle2.checked); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelAnimationFrame(rainState.raf); }
    else if (rainState.on) { rainState.last = 0; rainState.raf = requestAnimationFrame(rainStep); }
  });
  await refreshCore();
  await refreshLog();

  els.preset.addEventListener("change", () => applyPresetSelection(false));
  applyPresetHint();
  markOrigin(presetShortLabel());
  lastSavedSettings = collect();
  if (!pendingChange && !lastKnownGoodSettings) {
    lastKnownGoodSettings = collect();
    lsSet(LAST_GOOD_SETTINGS_KEY, lastKnownGoodSettings);
  }
  updateProfileSummary();
  refreshConsoleButtons();
  els.coreOverride.addEventListener("change", refreshCore);
  els.gamePath.addEventListener("change", save);
  els.coreOverride.addEventListener("change", save);

  window.addEventListener("focus", () => { refreshCore(); refreshLog(); });
  let launchArmed = false;
  let runTimerId = null;
  let runStartedAt = 0;
  let runChecking = false;
  let lastF10Note = "";
  const stopRunTimer = () => {
    if (!runTimerId) return;
    clearInterval(runTimerId);
    runTimerId = null;
    els.runTimer.textContent = runStartedAt ? `Last run ${fmtElapsed(Date.now() - runStartedAt)}` : "";
  };
  const startRunTimer = () => {
    stopRunTimer();
    runStartedAt = Date.now();
    els.runTimer.textContent = `Running ${fmtElapsed(0)}`;
    runTimerId = setInterval(async () => {
      els.runTimer.textContent = `Running ${fmtElapsed(Date.now() - runStartedAt)}`;
      if (runChecking) return;
      runChecking = true;
      try {
        if (!(await invoke("is_running"))) { stopRunTimer(); onGameExited(); refreshErrorReport(true); }
        else {
          // F10-menu writes during play sync back into Crown settings.
          const note = await invoke("f10_sync");
          if (note && note !== lastF10Note) {
            lastF10Note = note;
            const el = $("f10SyncNote");
            if (el) el.textContent = note;
            apply(await invoke("load_settings"));
            lastSavedSettings = collect();
            updateProfileSummary();
          }
        }
      } catch (e) { /* advisory */ } finally { runChecking = false; }
    }, 1000);
  };
  let prepPollBusy = false;
  let prepStartBytes = null;
  let prepLastBytes = null;
  const parsePreparedLine = () => {
    const text = els.logOut.textContent || "";
    const re = /prepared\s+(\d+)\s*\/\s*(\d+)\s+shaders/g;
    let m, last = null;
    while ((m = re.exec(text)) !== null) last = m;
    return last ? { done: Number(last[1]), total: Number(last[2]) } : null;
  };
  const updatePrepBar = async () => {
    if (prepPollBusy) return;
    prepPollBusy = true;
    try {
      const caches = await invoke("cache_sizes");
      const bytes = (caches || []).reduce((a, c) => a + (c.bytes || 0), 0);
      prepLastBytes = bytes;
      if (prepStartBytes === null) prepStartBytes = bytes;
      const line = parsePreparedLine();
      const fill = els.prepBarFill;
      fill.classList.remove("indet");
      if (line && line.total > 0 && line.done < line.total) {
        const pct = Math.min(100, Math.round((line.done / line.total) * 100));
        fill.style.width = pct + "%";
        els.prepBarText.textContent = `Preparing shaders… ${line.done.toLocaleString("en-US")} / ${line.total.toLocaleString("en-US")} (${pct}%) · cache ${formatBytes(bytes)}`;
      } else {
        let prevBytes = 0;
        try { prevBytes = Number(localStorage.getItem("crownShaderBytes") || 0); } catch (e) {}
        const span = prevBytes - prepStartBytes;
        if (prevBytes > 0 && span > 10485760 && bytes > prepStartBytes) {
          const est = Math.min(97, Math.round(((bytes - prepStartBytes) / span) * 100));
          fill.style.width = est + "%";
          els.prepBarText.textContent = `Preparing shaders… ≈${est}% · cache ${formatBytes(bytes)}`;
        } else {
          fill.classList.add("indet");
          fill.style.width = "";
          els.prepBarText.textContent = `Preparing shaders… cache ${formatBytes(bytes)}`;
        }
      }
    } catch (e) { /* advisory */ } finally { prepPollBusy = false; }
  };
  const finishPrepBar = async (doneOk) => {
    const fill = els.prepBarFill;
    fill.classList.remove("indet");
    if (!doneOk) {
      els.prepBarWrap.style.display = "none";
      els.prepBarText.textContent = "";
      fill.style.width = "0%";
      prepStartBytes = null;
      return;
    }
    try { await refreshLog(); } catch (e) { /* advisory */ }
    const line = parsePreparedLine();
    if (line && line.total > 0) {
      const pct = Math.min(100, Math.round((line.done / line.total) * 100));
      fill.style.width = pct + "%";
      els.prepBarText.textContent = `Prepared ${line.done.toLocaleString("en-US")} / ${line.total.toLocaleString("en-US")} shaders`;
      try { localStorage.setItem("crownShaderTotal", String(line.total)); } catch (e) {}
      if (line.done >= line.total && prepLastBytes !== null) {
        try { localStorage.setItem("crownShaderBytes", String(prepLastBytes)); } catch (e) {}
      }
    } else {
      fill.style.width = "100%";
      els.prepBarText.textContent = "Preparation finished";
      if (prepLastBytes !== null) {
        try { localStorage.setItem("crownShaderBytes", String(prepLastBytes)); } catch (e) {}
      }
    }
    prepStartBytes = null;
  };

  let prepTimer = null;
  let prepStartedAt = 0;
  const fmtElapsed = (ms) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    const hh = Math.floor(s / 3600);
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return hh > 0 ? `${hh}:${mm}:${ss}` : `${mm}:${ss}`;
  };
  const stopPrepTimer = (done) => {
    if (!prepTimer) return;
    clearInterval(prepTimer);
    prepTimer = null;
    const btn = $("prepareBtn");
    btn.disabled = false;
    btn.textContent = "Prepare shaders";
    finishPrepBar(done);
    if (done) {
      setStatus(`Shader preparation finished in ${fmtElapsed(Date.now() - prepStartedAt)} — ready to launch.`);
      refreshLog();
      refreshCore();
      refreshSetup();
    }
  };
  const startPrepTimer = () => {
    stopPrepTimer(false);
    prepStartedAt = Date.now();
    const btn = $("prepareBtn");
    btn.disabled = true;
    els.prepBarWrap.style.display = "";
    els.prepBarFill.classList.add("indet");
    els.prepBarFill.style.width = "";
    els.prepBarText.textContent = "Preparing shaders…";
    prepStartBytes = null;
    let checks = 0;
    const tick = async () => {
      btn.textContent = `Preparing… ${fmtElapsed(Date.now() - prepStartedAt)}`;
      checks += 1;
      if (checks < 2) return;
      if (checks % 3 === 0) updatePrepBar();
      try {
        if (!(await invoke("is_running"))) stopPrepTimer(true);
      } catch (e) { /* advisory */ }
    };
    tick();
    prepTimer = setInterval(tick, 1000);
  };
  let logTimer = null;
  const startLogTimer = () => {
    stopLogTimer();
    logTimer = setInterval(refreshLog, 2000);
  };
  const stopLogTimer = () => {
    if (logTimer) { clearInterval(logTimer); logTimer = null; }
  };

  els.launchBtn.addEventListener("click", async () => {
    if (!launchArmed) {
      try {
        const ram = await invoke("ram_info");
        if (ram && ram.total_mb > 0 && ram.free_mb < 4096) {
          launchArmed = true;
          setStatus(
            "Only " + formatBytes(ram.free_mb * 1048576) + " RAM free — close heavy apps (check What's using RAM?), then click Launch again to start anyway."
          );
          setTimeout(() => { launchArmed = false; }, 8000);
          return;
        }
      } catch (e) { /* guard is advisory */ }
    }
    launchArmed = false;
    els.launchBtn.disabled = true;
    try {
      await save();
      setStatus(await invoke("launch", { settings: collect() }));
      onGameLaunched();
      startLogTimer();
      startRunTimer();
    } catch (e) {
      setStatus("Launch failed: " + e);
    } finally {
      refreshCore();
      refreshLog();
    }
  });

  $("prepareBtn").addEventListener("click", async () => {
    try {
      await save();
      setStatus(await invoke("prepare_shaders", { settings: collect() }));
      startLogTimer();
      startPrepTimer();
    } catch (e) { setStatus("Prepare failed: " + e); }
    refreshLog();
  });

  els.stopBtn.addEventListener("click", async () => {
    intentionalStop = true;
    stopLogTimer();
    stopPrepTimer(false);
    stopRunTimer();
    try { setStatus(await invoke("stop_app")); }
    catch (e) { setStatus("Stop failed: " + e); }
    refreshCore();
  });

  $("repairBtn").addEventListener("click", async () => {
    try { setStatus(await invoke("repair_runtimes")); }
    catch (e) { setStatus("Repair failed: " + e); }
  });

  $("configBtn").addEventListener("click", async () => {
    els.configOut.hidden = !els.configOut.hidden;
    if (!els.configOut.hidden) {
      try {
        els.configOut.textContent =
          await invoke("core_config", { coreOverride: els.coreOverride.value.trim() });
      } catch (e) {
        els.configOut.textContent = String(e);
      }
    }
  });

  $("appVersion").textContent = await invoke("app_version").catch(() => "…");
  refreshProfiles();
  refreshPlaces();
  refreshProperties();
  refreshErrorReport(false);
  refreshSaves();
  els.placesInstallBtn.addEventListener("click", async () => {
    try { setStatus(await invoke("install_crown_places")); }
    catch (e) { setStatus("Places install failed: " + e); }
    refreshPlaces();
  });
  wireHelp();


  els.preloadAllBtn.addEventListener("click", () => {
    els.prepareModeSel.value = "full";
    els.lazyToggle.checked = false;
    els.keepPipelinesSel.value = "all";
    els.streamSel.value = "off";
    els.adaptiveToggle.checked = true;
    els.keptMipsSel.value = "2048";
    els.driverCacheWarmToggle.checked = true;
    els.filledLevelsToggle.checked = true;
    els.cullFirstToggle.checked = true;
    els.keepDrawnToggle.checked = true;
    els.keepWorldToggle.checked = true;
    els.quadPrewarmToggle.checked = true;
    els.gpuTimingToggle.checked = false;
    save();
    updateProfileSummary();
    setStatus("Load-everything combo set. Now press Prepare shaders (Full) once, then Launch — first start slower, play smoother. If the RAM guard warns, drop Kept mips to 1024.");
  });

  $("refreshLog").addEventListener("click", refreshLog);
  $("refreshStatus").addEventListener("click", refreshSetup);

  ["preset", "resolution", "frameRate", "pacing", "noMods", "highPriority", "upscalerSel", "fgSel", "fgGenSel", "texDetailSel", "texSharpSel", "sharpenSel", "displaySel", "anisoSel", "rrToggle", "rawToggle", "fullReflToggle", "reflexSel", "vsyncSel", "renderScaleSel", "drawSel", "trafficSel", "crowdSel", "batchPoolSel", "subrenderWorkersSel", "perfOverlaySel", "overlayThemeSel", "panelKeySel", "dlssPresetInput", "ultrawideToggle", "letterboxToggle", "hdrToggle", "asyncToggle", "prepareModeSel", "streamSel", "adaptiveToggle", "hitchToggle", "rtSel", "colorFilterSel", "dlssJitterSel", "menuScaleSel", "panelScaleSel", "panelPosSel", "overlayOpacitySel", "hdrPaperSel", "warpReachSel", "swapBuffersSel", "presentInflightSel", "reflexSleepSel", "slReflexSleepSel", "rrPresetSel", "rrHoldSel", "keepPipelinesSel", "pipelineWorkersSel", "inWorldWorkersSel", "keptMipsSel", "dstorageCacheSel", "cardHeapSel", "geomChunkSel", "ramFloorSel", "dofToggle", "vignetteToggle", "aimVignetteToggle", "darkEdgesToggle", "heatHazeToggle", "rainFixToggle", "weatherFixToggle", "firstPersonToggle", "warpFgToggle", "submitAheadToggle", "reflexXefgToggle", "rrSpecToggle", "rrInOrderToggle", "noTearingToggle", "lazyToggle", "hideBannerToggle", "thinPrioritySel", "pipelineBannerSel", "dlssKeepSrSel", "d3d12BgSel", "keepMinFreeSel", "driverCacheWarmToggle", "bgEcoresToggle", "scriptGuardToggle", "helperEntryToggle", "filledLevelsToggle", "cullFirstToggle", "rtFastTraceToggle", "gpuTimingToggle", "streamScoreToggle", "rrCheckToggle", "keepDrawnToggle", "keepWorldToggle", "quadPrewarmToggle", "iniUpscalerModeSel", "iniTaaSel", "iniMotionBlurSel", "iniMotionBlurLimitSel", "iniMotionBlurScaleSel", "iniGammaSel", "iniMenuKeySel", "iniFpFovSel", "iniFrameWarpSel", "iniPerfAlertsSel", "iniHdrPeakSel", "iniHdrBrightSel", "iniHdrBlackSel", "directional_shadow_qualitySel", "global_illumination_qualitySel", "lighting_qualitySel", "local_shadow_qualitySel", "mirror_qualitySel", "particle_qualitySel", "reflection_qualitySel", "subsurface_scatter_qualitySel", "tessellationSel", "volumetrics_qualitySel", "water_qualitySel", "alpha_transmissionSel", "bvh_qualitySel", "decal_qualitySel", "deepsurface_qualitySel", "directional_screen_space_shadow_qualitySel", "fur_display_qualitySel", "hair_simulation_qualitySel", "pom_qualitySel", "shadow_alpha_shadow_qualitySel", "shadow_alpha_tinted_shadowsSel", "shadow_grass_shadowsSel", "shadow_long_shadowsSel", "shadow_particle_shadowsSel", "shadow_soft_shadowsSel", "tree_qualitySel", "imposter_qualitySel", "volumetrics_lighting_qualitySel", "water_lighting_qualitySel", "water_simulation_qualitySel", "water_surface_wave_sim_qualitySel", "water_tessellation_qualitySel", "world_height_shadow_qualitySel", "timecycle_qualitySel", "texture_streaming_qualitySel", "water_reflection_res_xSel", "water_reflection_res_ySel", "rainToggle", "rainToggle2", "patchModsToggle"].forEach((id) =>
    $(id).addEventListener("change", () => { if (id !== "preset") markCustom(); save(); updateProfileSummary(); })
  );

  $("pickGameBtn").addEventListener("click", async () => {
    try {
      const picked = await invoke("pick_game_exe");
      if (picked) {
        els.gamePath.value = picked;
        await save();
        setStatus("Game: " + picked);
      }
    } catch (e) { setStatus("Browse failed: " + e); }
  });

  $("pickCoreBtn").addEventListener("click", async () => {
    try {
      const picked = await invoke("pick_core_exe");
      if (picked) {
        els.coreOverride.value = picked;
        await refreshCore();
        await save();
      }
    } catch (e) { setStatus("Browse failed: " + e); }
  });

  $("findGameBtn").addEventListener("click", async () => {
    const box = $("gameCandidates");
    box.innerHTML = "";
    $("findOut").textContent = "scanning usual places…";
    try {
      const found = await invoke("find_game_candidates");
      if (!found.length) {
        $("findOut").textContent = "nothing found — use Browse… to point at the game .exe";
        return;
      }
      $("findOut").textContent = found.length === 1 ? "found one:" : "found " + found.length + ":";
      for (const candidate of found) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cand";
        btn.textContent = candidate;
        btn.addEventListener("click", async () => {
          els.gamePath.value = candidate;
          await save();
          refreshSetup();
          setStatus("Game: " + candidate);
          box.innerHTML = "";
          $("findOut").textContent = "";
        });
        box.appendChild(btn);
      }
      if (found.length === 1) box.firstChild.click();
    } catch (e) {
      $("findOut").textContent = "scan failed: " + e;
    }
  });

  $("checkBtn").addEventListener("click", async () => {
    els.configOut.hidden = false;
    try {
      els.configOut.textContent =
        await invoke("check_setup", { coreOverride: els.coreOverride.value.trim() });
    } catch (e) {
      els.configOut.textContent = String(e);
    }
  });

  let clearArmed = false;
  let clearTimer = null;
  $("clearCacheBtn").addEventListener("click", async () => {
    const btn = $("clearCacheBtn");
    if (!lastCaches.length) { setStatus("No shader cache found to clear."); return; }
    if (!clearArmed) {
      clearArmed = true;
      btn.textContent = "Sure? Click again to clear";
      btn.classList.add("arm");
      clearTimer = setTimeout(() => {
        clearArmed = false;
        btn.textContent = "Clear shader cache";
        btn.classList.remove("arm");
      }, 5000);
      return;
    }
    clearTimeout(clearTimer);
    clearArmed = false;
    btn.textContent = "Clear shader cache";
    btn.classList.remove("arm");
    try {
      const notes = [];
      for (const c of lastCaches) notes.push(await invoke("clear_cache", { path: c.path }));
      setStatus(notes.join(" "));
    } catch (e) { setStatus("Clear failed: " + e); }
    refreshSetup();
  });

  // Keyboard: ←/→/Home/End move between tabs (focus + activate).
  document.querySelectorAll(".tabs, .subtabs").forEach((group) => {
    group.addEventListener("keydown", (e) => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
      const btns = [...group.querySelectorAll(".tab-btn")];
      const i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      const j = e.key === "Home" ? 0 : e.key === "End" ? btns.length - 1
        : (i + (e.key === "ArrowRight" ? 1 : btns.length - 1)) % btns.length;
      btns[j].focus();
      btns[j].click();
    });
  });

  $("homeLaunchBtn").addEventListener("click", () => els.launchBtn.click());
  document.querySelectorAll(".simple-preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => applySimplePreset(btn.getAttribute("data-simple")));
  });
  $("undoSettingsBtn").addEventListener("click", async () => {
    if (!preChangeSnapshot) return;
    const snap = snapshotControls();
    apply(preChangeSnapshot);
    flashChangedControls(snap);
    markOrigin("Custom");
    suppressNextPending = true;
    await save();
    updateProfileSummary();
    $("changeSummaryBar").hidden = true;
    preChangeSnapshot = null;
    pendingChange = null;
    savePendingChange();
    renderCrashRecovery();
    try { localStorage.removeItem("crown.prevSettings"); } catch (e) {}
    setStatus("Undone — your previous settings are back.");
  });
  $("dismissChangeBtn").addEventListener("click", () => {
    $("changeSummaryBar").hidden = true;
    preChangeSnapshot = null;
    pendingChange = null;
    savePendingChange();
    renderCrashRecovery();
    try { localStorage.removeItem("crown.prevSettings"); } catch (e) {}
  });
  $("restoreDefaultsBtn").addEventListener("click", async () => {
    const before = collect();
    const snap = snapshotControls();
    apply({
      game_path: before.game_path, core_override: before.core_override, saves_data_dir: before.saves_data_dir,
      frame_pacing: true, matrix_rain: true, patch_mod_branding: true, preset: "3060-low-vram", overlay_theme: "kingscottish",
    });
    flashChangedControls(snap);
    markOrigin("Custom");
    await save();
    updateProfileSummary();
    showChangeSummary("Restore defaults", before, collect());
    setStatus("Crown defaults restored — your game/core/saves paths were kept.");
  });
  $("toggleLogBtn").addEventListener("click", () => {
    const full = els.logOut.classList.toggle("log-full");
    $("toggleLogBtn").textContent = full ? "Collapse log" : "Expand log";
  });
  $("perfCheckBtn").addEventListener("click", togglePerfCheck);
  renderPerfChecks();

  document.querySelectorAll(".loading-mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyLoadingMode(btn.getAttribute("data-loading")));
  });
  $("healthCheckBtn").addEventListener("click", runHealthCheck);
  $("healthRepairBtn").addEventListener("click", async () => {
    try {
      setStatus(await invoke("repair_runtimes"));
      await runHealthCheck();
    } catch (e) { setStatus("Repair failed: " + e); }
  });
  $("healthNoModsBtn").addEventListener("click", launchWithoutModsTest);
  $("launchNoModsBtn").addEventListener("click", launchWithoutModsTest);
  $("refreshModsBtn").addEventListener("click", refreshModList);
  refreshModList();
  $("crashExpandBtn").addEventListener("click", () => {
    els.logOut.classList.add("log-full");
    const t = $("toggleLogBtn");
    if (t) t.textContent = "Collapse log";
    els.logOut.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  // Recovery across restarts: last crash report + pre-change snapshot.
  try {
    const savedCrash = localStorage.getItem("crown.lastCrashReport");
    if (savedCrash) renderErrorReport(JSON.parse(savedCrash));
  } catch (e) {}
  if (preChangeSnapshot) {
    $("changeSummaryText").textContent = "Recovered: your settings from before the last preset/profile change are saved — Undo puts them back.";
    $("changeSummaryBar").hidden = false;
    $("undoSettingsBtn").hidden = false;
  }
  fillBenchRouteInputs();
  renderBenchRouteInfo();
  renderBenchRuns();
  renderModCombo();
  renderCrashRecovery();
  $("benchSaveRouteBtn").addEventListener("click", saveBenchRouteFromInputs);
  for (const id of ["benchRouteName", "benchRouteStart", "benchRoutePath"]) {
    $(id).addEventListener("input", () => { benchStartArmed = false; renderBenchRouteInfo(); });
  }
  $("benchDurationSel").addEventListener("change", () => { benchStartArmed = false; renderBenchRouteInfo(); });
  $("benchLaunchBtn").addEventListener("click", launchBenchRun);
  $("benchRunBtn").addEventListener("click", toggleBenchRun);
  $("benchCheckChangeBtn").addEventListener("click", checkBenchChange);
  $("benchClearBtn").addEventListener("click", () => {
    const btn = $("benchClearBtn");
    if (!benchClearArmed) {
      benchClearArmed = true;
      btn.textContent = "Sure? Click again to clear runs + baseline";
      btn.classList.add("arm");
      setTimeout(() => { benchClearArmed = false; btn.textContent = "Clear runs"; btn.classList.remove("arm"); }, 5000);
      return;
    }
    benchClearArmed = false;
    btn.textContent = "Clear runs";
    btn.classList.remove("arm");
    benchRuns = [];
    saveBenchRuns();
    if (benchRoute) { benchRoute.baselineRunId = null; benchRoute.baselineSettings = null; lsSet(BENCH_ROUTE_KEY, benchRoute); }
    renderBenchRuns();
    renderBenchRouteInfo();
    benchLive("Benchmark runs cleared. Record a fresh baseline on the same route.");
  });
  $("crashRestorePrevBtn").addEventListener("click", restorePendingPrevious);
  $("crashRestoreModsBtn").addEventListener("click", async () => {
    const snap = pendingChange && (pendingChange.modSnapshot || pendingChange.lastGoodMods);
    if (snap) await restoreModSnapshot(snap);
    await refreshModList();
    setStatus("Previous mod setup restored. Settings dials were not changed.");
  });
  $("crashKeepChangeBtn").addEventListener("click", keepPendingChange);
  $("modComboBaseBtn").addEventListener("click", () => setModsForCombo("base"));
  $("modComboSingleBtn").addEventListener("click", () => setModsForCombo("single"));
  $("modComboAllBtn").addEventListener("click", () => setModsForCombo("all"));
  $("modComboRestoreBtn").addEventListener("click", restoreModCombo);
  checkPendingCrashOnStartup();
  recoverBenchOnStartup();
  recoverModComboOnStartup();
  renderInvestigation();
  if (lsGet("crown.invAuto", null) === false) $("invAutoToggle").checked = false;
  $("invAutoToggle").addEventListener("change", () => { lsSet("crown.invAuto", $("invAutoToggle").checked); });
  $("invToggleBtn").addEventListener("click", toggleInvestigation);
  $("invMarkerBtn").addEventListener("click", () => addInvestigationMarker("button"));
  $("invWorldBtn").addEventListener("click", () => setInvestigationMilestone("worldVisibleSec"));
  $("invPlayableBtn").addEventListener("click", () => setInvestigationMilestone("playableSec"));
  $("invCopyBtn").addEventListener("click", copyInvestigationReport);
  recoverInvestigationOnStartup();
  try {
    await window.__TAURI__.event.listen("crown-marker", () => { addInvestigationMarker("hotkey"); });
  } catch (e) { /* hotkey listener unavailable here — the Marker button still works */ }
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === "M" || e.key === "m")) {
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
      addInvestigationMarker("keyboard");
    }
  });

  document.querySelectorAll(".profile-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyQuickProfile(btn.getAttribute("data-profile")));
  });

  document.querySelectorAll(".console-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-console");
      els.preset.value = value;
      // Custom keeps the current field mix; the named presets reset to theirs.
      applyPresetSelection(value === "custom");
      save();
    });
  });

  $("saveProfileBtn").addEventListener("click", async () => {
    const nameEl = $("profileName");
    const name = nameEl.value.trim();
    if (!name) {
      profileStatus("Give the profile a name first (e.g. Potato night), then Save.", false);
      nameEl.focus();
      return;
    }
    try {
      const msg = await invoke("save_profile", { name, settings: collect() });
      await refreshProfiles(name);
      profileStatus("Saved ‘" + name + "’ ✓ — pick it in the list to load it later." + (msg ? " " + msg : ""), true);
    } catch (e) { profileStatus("Save failed: " + e, false); }
  });

  $("profileSelect").addEventListener("change", async () => {
    const name = $("profileSelect").value;
    if (!name) return;
    const before = snapshotControls();
    try {
      const beforeSettings = collect();
      apply(await invoke("load_profile", { name }));
      applyPresetHint();
      flashChangedControls(before);
      markOrigin("Saved profile ‘" + name + "’");
      updateProfileSummary();
      await save();
      refreshCore();
      profileStatus("Loaded saved profile ‘" + name + "’ — changed dials flash pink; editing any dial marks it Custom.", true);
      showChangeSummary("Saved profile ‘" + name + "’ loaded", beforeSettings, collect());
    } catch (e) { profileStatus("Load failed: " + e, false); }
  });

  let deleteProfileArmed = false;
  let deletedProfile = null; // { name, settings } held for Undo
  let undoDeleteTimer = null;
  $("deleteProfileBtn").addEventListener("click", async () => {
    const btn = $("deleteProfileBtn");
    const name = $("profileSelect").value;
    if (!name) { profileStatus("Pick a saved profile in the list first, then Delete.", false); return; }
    if (!deleteProfileArmed) {
      deleteProfileArmed = true;
      btn.textContent = "Sure? Click again to DELETE ‘" + name + "’";
      btn.classList.add("arm");
      setTimeout(() => { deleteProfileArmed = false; btn.textContent = "Delete"; btn.classList.remove("arm"); }, 5000);
      return;
    }
    deleteProfileArmed = false;
    btn.textContent = "Delete";
    btn.classList.remove("arm");
    try {
      deletedProfile = { name, settings: await invoke("load_profile", { name }) };
    } catch (e) { deletedProfile = null; }
    try {
      const msg = await invoke("delete_profile", { name });
      await refreshProfiles();
      profileStatus("Deleted ‘" + name + "’." + (deletedProfile ? "" : " (Undo unavailable this time.)") + (msg ? " " + msg : ""), true);
      const undo = $("undoDeleteProfileBtn");
      if (deletedProfile && undo) {
        undo.hidden = false;
        clearTimeout(undoDeleteTimer);
        undoDeleteTimer = setTimeout(() => { undo.hidden = true; deletedProfile = null; }, 20000);
      }
    } catch (e) { profileStatus("Delete failed: " + e, false); }
  });

  $("undoDeleteProfileBtn").addEventListener("click", async () => {
    if (!deletedProfile) return;
    const gone = deletedProfile;
    try {
      await invoke("save_profile", { name: gone.name, settings: gone.settings });
      await refreshProfiles(gone.name);
      profileStatus("Restored ‘" + gone.name + "’ ✓", true);
    } catch (e) { profileStatus("Undo failed: " + e, false); }
    $("undoDeleteProfileBtn").hidden = true;
    deletedProfile = null;
  });

  els.quitBtn.addEventListener("click", async () => {
    try { await invoke("quit_app"); } catch (e) { setStatus("Quit failed: " + e); }
  });

  $("savesBtn").addEventListener("click", async () => {
    try { setStatus(await invoke("open_data_folder", { kind: "saves" })); }
    catch (e) { setStatus("Open saves failed: " + e); }
  });
  $("savesRefreshBtn").addEventListener("click", () => { refreshSaves(); });
  els.propertiesFilter.addEventListener("change", renderProperties);
  els.propertiesSearch.addEventListener("input", renderProperties);
  els.errorScanBtn.addEventListener("click", () => refreshErrorReport(false));
  $("rescueProfileBtn").addEventListener("click", () => applyQuickProfile("rescue"));
  els.errorCopyBtn.addEventListener("click", copyErrorReport);
  ["drawSel", "trafficSel", "crowdSel"].forEach((id) => {
    const el = $(id);
    if (el) { el.addEventListener("input", syncSliderLabels); el.addEventListener("change", syncSliderLabels); }
  });
  $("savesPickBtn").addEventListener("click", async () => {
    try {
      const picked = await invoke("pick_saves_dir");
      if (picked) {
        els.savesDataDirIn.value = picked;
        await invoke("save_settings", { settings: { ...collect(), saves_data_dir: picked } });
        setStatus(`Saves folder set: ${picked}`);
        await refreshSaves();
      }
    } catch (e) { setStatus("Could not pick saves folder: " + e); }
  });
  $("savesOpenBtn").addEventListener("click", async () => {
    try { setStatus(await invoke("open_data_folder", { kind: "saves" })); }
    catch (e) { setStatus("Open saves failed: " + e); }
  });
  $("modsOpenBtn").addEventListener("click", async () => {
    try { setStatus(await invoke("open_data_folder", { kind: "mods" })); }
    catch (e) { setStatus("Open mods failed: " + e); }
  });
  $("launcherSavesBtn").addEventListener("click", async () => {
    try { setStatus(await invoke("open_data_folder", { kind: "saves" })); }
    catch (e) { setStatus("Open saves failed: " + e); }
  });
  $("launcherModsBtn").addEventListener("click", async () => {
    try { setStatus(await invoke("open_data_folder", { kind: "mods" })); }
    catch (e) { setStatus("Open mods failed: " + e); }
  });
  $("launcherDataBtn").addEventListener("click", async () => {
    try { setStatus(await invoke("open_data_folder", { kind: "data" })); }
    catch (e) { setStatus("Open data failed: " + e); }
  });
  $("launcherLogBtn").addEventListener("click", async () => {
    try { setStatus(await invoke("open_log_folder")); }
    catch (e) { setStatus("Open log folder failed: " + e); }
  });
  $("launcherQuitBtn").addEventListener("click", async () => {
    try { await invoke("quit_app"); } catch (e) { setStatus("Quit failed: " + e); }
  });

  $("modsBtn").addEventListener("click", async () => {
    try { setStatus(await invoke("open_data_folder", { kind: "mods" })); }
    catch (e) { setStatus("Open mods failed: " + e); }
  });

  $("diagBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(await invoke("diagnostics"));
      setStatus("Diagnostics copied — personal paths removed, safe to paste in an issue.");
    } catch (e) { setStatus("Diagnostics failed: " + e); }
  });

  $("ramAppsBtn").addEventListener("click", async () => {
    try {
      const apps = await invoke("top_memory_apps");
      $("ramApps").textContent = apps && apps.length
        ? "Biggest memory users:\n" + apps.join("\n") + "\nClose the big ones, then Launch."
        : "Couldn't list memory users on this system.";
    } catch (e) { setStatus("RAM check failed: " + e); }
  });

  $("openGameBtn").addEventListener("click", async () => {
    try { setStatus(await invoke("open_game_folder", { settings: collect() })); }
    catch (e) { setStatus("Open game folder failed: " + e); }
  });

  $("everythingLogBtn").addEventListener("click", async () => {
    try {
      const text = await invoke("everything_log", { settings: collect() });
      els.everythingLogOut.value = text;
      els.everythingLogOut.hidden = false;
      let copied = false;
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (e) {}
      setStatus(copied
        ? "Everything log copied — paste it into the Crown chat and I'll know what to improve next."
        : "Everything log shown below — select all, copy, and paste it into the Crown chat.");
    } catch (e) {
      setStatus("Everything log failed: " + e);
    }
  });
  $("copyLogBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(els.logOut.textContent || "");
      setStatus("Log copied to clipboard.");
    } catch (e) { setStatus("Copy failed: " + e); }
  });

  $("clearLogBtn").addEventListener("click", async () => {
    try {
      setStatus(await invoke("clear_log"));
      refreshLog();
    } catch (e) { setStatus("Clear log failed: " + e); }
  });

  $("openLogBtn").addEventListener("click", async () => {
    try { setStatus(await invoke("open_log_folder")); }
    catch (e) { setStatus("Open folder failed: " + e); }
  });

  // Footer links open in the default browser via the allowlisted Rust
  // command (Crown repository only — no legacy social links).
  document.querySelectorAll("[data-open-url]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try { setStatus(await invoke("open_link", { url: btn.getAttribute("data-open-url") })); }
      catch (e) { setStatus("Open link failed: " + e); }
    });
  });

  // Drag & drop: drop the game .exe (or a core .exe) anywhere on the window.
  try {
    await window.__TAURI__.event.listen("tauri://drag-drop", async (event) => {
      const paths = (event.payload && event.payload.paths) || [];
      if (!paths.length) return;
      const dropped = String(paths[0]);
      const lower = dropped.toLowerCase();
      if (lower.endsWith("crown.exe") || lower.endsWith("vodka.exe")) {
        els.coreOverride.value = dropped;
        await refreshCore();
      } else {
        els.gamePath.value = dropped;
      }
      await save();
      setStatus("Dropped: " + dropped);
    });
  } catch (e) { /* drag-drop unavailable in this runtime — typing still works */ }
}

init();
