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
  perfOverlaySel: $("perfOverlaySel"), panelKeySel: $("panelKeySel"), dlssPresetInput: $("dlssPresetInput"),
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
  logOut: $("logOut"), configOut: $("configOut"),
  launchBtn: $("launchBtn"), stopBtn: $("stopBtn"), quitBtn: $("quitBtn"),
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

function updateProfileSummary() {
  const prof =
    els.preset.value === "ps5pro" ? "PS5 Pro look (Series X)" :
    els.preset.value === "series-x" || els.preset.value === "ultra" ? "Series X" :
    els.preset.value === "custom" ? "Custom" : "Series S";
  const res = els.resolution.value.trim() || "core default";
  const fps = els.frameRate.value.trim() ? els.frameRate.value.trim() + " FPS cap" : "no cap";
  $("profileSummary").textContent =
    "Profile: " + prof + " · " + res + " · " + fps + (els.pacing.checked ? " · pacing on" : " · pacing off");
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
  fgGenSel: "Which tech generates the extra frames: DLSS FG (best quality on RTX), FSR FG (any GPU), XeSS FG.",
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
  drawSel: "Draw distance scale: lower fixes streaming stutter, especially on single-stick RAM. Also tweakable live in F10.",
  trafficSel: "Traffic density scale: road and parked vehicle spawn density. Lower cuts CPU simulation and draw load — smoother driving.",
  crowdSel: "Pedestrian density scale: lower means smoother gameplay in crowds and less CPU load.",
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
  const hint = PRESET_HINTS[els.preset.value];
  if (hint && !keepFields) {
    els.resolution.value = hint.resolution;
    els.frameRate.value = hint.frameRate;
    applyHintExtras(hint);
  }
  applyPresetHint();
  updateProfileSummary();
  refreshConsoleButtons();
}

const QUICK_PROFILES = {
  maxfps: { preset: "potato", upscaler: "fsr", texture_detail: "2 levels down", texture_sharpness: "sharp", sharpening: "0.0", aniso: "off", no_mods: true, draw_scale: "50", traffic_density: "50", crowd_density: "50", render_scale: "1/2", rt_mode: "off", depth_of_field: false, vignette: false, aim_vignette: false, dark_edges: false, heat_haze: false },
  performance: { preset: "low-ram", upscaler: "dlss", texture_detail: "1 level down", texture_sharpness: "sharp", sharpening: "0.3", aniso: "", no_mods: false },
  balanced: { preset: "3060-low-vram", upscaler: "dlss", frame_generation: "2x", frame_generator: "dlss", texture_detail: "full", texture_sharpness: "sharp", sharpening: "0.5", aniso: "", no_mods: false },
  quality: { preset: "ultra", upscaler: "dlss", frame_generation: "2x", frame_generator: "dlss", texture_detail: "full", texture_sharpness: "sharp", sharpening: "0.5", aniso: "", no_mods: false, ray_reconstruction: true, full_reflections: true },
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
}

function applyQuickProfile(key) {
  const p = QUICK_PROFILES[key];
  if (!p) return;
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
    if (p.render_scale !== undefined) els.renderScaleSel.value = p.render_scale;
    if (p.frame_generation !== undefined) els.fgSel.value = p.frame_generation;
    if (p.frame_generator !== undefined) els.fgGenSel.value = p.frame_generator;
    if (p.rt_mode !== undefined) els.rtSel.value = p.rt_mode;
    if (p.depth_of_field !== undefined) els.dofToggle.checked = p.depth_of_field;
    if (p.vignette !== undefined) els.vignetteToggle.checked = p.vignette;
    if (p.aim_vignette !== undefined) els.aimVignetteToggle.checked = p.aim_vignette;
    if (p.dark_edges !== undefined) els.darkEdgesToggle.checked = p.dark_edges;
    if (p.heat_haze !== undefined) els.heatHazeToggle.checked = p.heat_haze;
  }
  updateProfileSummary();
  save();
  setStatus("Profile applied: " + key + " — tweak anything, then Launch.");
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
    draw_scale: els.drawSel.value,
    traffic_density: els.trafficSel.value,
    crowd_density: els.crowdSel.value,
    perf_overlay: els.perfOverlaySel.value,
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
  els.drawSel.value = settings.draw_scale || "";
  els.trafficSel.value = settings.traffic_density || "";
  els.crowdSel.value = settings.crowd_density || "";
  els.perfOverlaySel.value = settings.perf_overlay || "";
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
  await invoke("save_settings", { settings: collect() });
}

async function init() {
  try { apply(await invoke("load_settings")); } catch (e) { setStatus("settings: " + e); }
  await refreshCore();
  await refreshLog();

  els.preset.addEventListener("change", () => applyPresetSelection(false));
  applyPresetHint();
  updateProfileSummary();
  refreshConsoleButtons();
  els.coreOverride.addEventListener("change", refreshCore);
  els.gamePath.addEventListener("change", save);
  els.coreOverride.addEventListener("change", save);

  window.addEventListener("focus", () => { refreshCore(); refreshLog(); });
  let launchArmed = false;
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
      startLogTimer();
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
    } catch (e) { setStatus("Prepare failed: " + e); }
    refreshLog();
  });

  els.stopBtn.addEventListener("click", async () => {
    stopLogTimer();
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

  ["preset", "resolution", "frameRate", "pacing", "noMods", "highPriority", "upscalerSel", "fgSel", "fgGenSel", "texDetailSel", "texSharpSel", "sharpenSel", "displaySel", "anisoSel", "rrToggle", "rawToggle", "fullReflToggle", "reflexSel", "vsyncSel", "renderScaleSel", "drawSel", "trafficSel", "crowdSel", "perfOverlaySel", "panelKeySel", "dlssPresetInput", "ultrawideToggle", "letterboxToggle", "hdrToggle", "asyncToggle", "prepareModeSel", "streamSel", "adaptiveToggle", "hitchToggle", "rtSel", "colorFilterSel", "dlssJitterSel", "menuScaleSel", "panelScaleSel", "panelPosSel", "overlayOpacitySel", "hdrPaperSel", "warpReachSel", "swapBuffersSel", "presentInflightSel", "reflexSleepSel", "slReflexSleepSel", "rrPresetSel", "rrHoldSel", "keepPipelinesSel", "inWorldWorkersSel", "keptMipsSel", "dstorageCacheSel", "cardHeapSel", "geomChunkSel", "ramFloorSel", "dofToggle", "vignetteToggle", "aimVignetteToggle", "darkEdgesToggle", "heatHazeToggle", "rainFixToggle", "weatherFixToggle", "firstPersonToggle", "warpFgToggle", "submitAheadToggle", "reflexXefgToggle", "rrSpecToggle", "rrInOrderToggle", "noTearingToggle", "lazyToggle", "hideBannerToggle", "thinPrioritySel", "pipelineBannerSel", "dlssKeepSrSel", "d3d12BgSel", "keepMinFreeSel", "driverCacheWarmToggle", "bgEcoresToggle", "scriptGuardToggle", "helperEntryToggle", "filledLevelsToggle", "cullFirstToggle", "rtFastTraceToggle", "gpuTimingToggle", "streamScoreToggle", "rrCheckToggle", "keepDrawnToggle", "keepWorldToggle", "quadPrewarmToggle"].forEach((id) =>
    $(id).addEventListener("change", () => { save(); updateProfileSummary(); })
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
    const name = $("profileName").value.trim();
    if (!name) { setStatus("Type a profile name first."); return; }
    try {
      setStatus(await invoke("save_profile", { name, settings: collect() }));
      await refreshProfiles(name);
    } catch (e) { setStatus("Save profile failed: " + e); }
  });

  $("profileSelect").addEventListener("change", async () => {
    const name = $("profileSelect").value;
    if (!name) return;
    try {
      apply(await invoke("load_profile", { name }));
      applyPresetHint();
      updateProfileSummary();
      await save();
      refreshCore();
      setStatus("Profile loaded: " + name);
    } catch (e) { setStatus("Load profile failed: " + e); }
  });

  let deleteProfileArmed = false;
  $("deleteProfileBtn").addEventListener("click", async () => {
    const btn = $("deleteProfileBtn");
    const name = $("profileSelect").value;
    if (!name) { setStatus("Pick a profile to delete first."); return; }
    if (!deleteProfileArmed) {
      deleteProfileArmed = true;
      btn.textContent = "Sure? Click again";
      setTimeout(() => { deleteProfileArmed = false; btn.textContent = "Delete"; }, 5000);
      return;
    }
    deleteProfileArmed = false;
    btn.textContent = "Delete";
    try {
      setStatus(await invoke("delete_profile", { name }));
      await refreshProfiles();
    } catch (e) { setStatus("Delete profile failed: " + e); }
  });

  els.quitBtn.addEventListener("click", async () => {
    try { await invoke("quit_app"); } catch (e) { setStatus("Quit failed: " + e); }
  });

  $("savesBtn").addEventListener("click", async () => {
    try { setStatus(await invoke("open_data_folder", { kind: "saves" })); }
    catch (e) { setStatus("Open saves failed: " + e); }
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
