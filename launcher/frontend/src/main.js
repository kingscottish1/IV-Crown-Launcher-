// Crown launcher frontend — vanilla JS, no framework (keeps idle RAM tiny).
// Talks to the Rust side via Tauri's global invoke (withGlobalTauri).

const invoke = (cmd, args) => window.__TAURI__.core.invoke(cmd, args || {});
const $ = (id) => document.getElementById(id);
const els = {
  coreStatus: $("coreStatus"), corePath: $("corePath"),
  gamePath: $("gamePath"), coreOverride: $("coreOverride"),
  preset: $("preset"), resolution: $("resolution"), frameRate: $("frameRate"),
  pacing: $("pacing"), statusLine: $("statusLine"),
  logOut: $("logOut"), configOut: $("configOut"),
  launchBtn: $("launchBtn"), stopBtn: $("stopBtn"),
};

const PRESET_HINTS = {
  "3060-low-vram": { resolution: "1920x1080", frameRate: "60" },
  "series-s": { resolution: "", frameRate: "" },
  "series-x": { resolution: "", frameRate: "" },
  custom: { resolution: "", frameRate: "" },
};

function collect() {
  return {
    game_path: els.gamePath.value.trim(),
    core_override: els.coreOverride.value.trim(),
    preset: els.preset.value,
    resolution: els.resolution.value.trim(),
    frame_rate: els.frameRate.value.trim(),
    frame_pacing: els.pacing.checked,
  };
}

function apply(settings) {
  els.gamePath.value = settings.game_path || "";
  els.coreOverride.value = settings.core_override || "";
  els.preset.value = settings.preset || "3060-low-vram";
  els.resolution.value = settings.resolution || "";
  els.frameRate.value = settings.frame_rate || "";
  els.pacing.checked = settings.frame_pacing !== false;
}

function setStatus(text) { els.statusLine.textContent = text || ""; }

async function refreshCore() {
  try {
    const info = await invoke("get_core_info", { coreOverride: els.coreOverride.value.trim() });
    if (info.found) {
      els.launchBtn.disabled = false;
      els.coreStatus.textContent = info.legacy ? "legacy vodka.exe found" : "crown.exe found";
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
}

async function refreshLog() {
  try {
    els.logOut.textContent = await invoke("read_log", { lines: 120 });
  } catch (e) {
    els.logOut.textContent = String(e);
  }
}

async function save() {
  await invoke("save_settings", { settings: collect() });
}

async function init() {
  try { apply(await invoke("load_settings")); } catch (e) { setStatus("settings: " + e); }
  await refreshCore();
  await refreshLog();

  els.preset.addEventListener("change", () => {
    const hint = PRESET_HINTS[els.preset.value];
    if (hint) { els.resolution.value = hint.resolution; els.frameRate.value = hint.frameRate; }
  });
  els.coreOverride.addEventListener("change", refreshCore);
  els.gamePath.addEventListener("change", save);
  els.coreOverride.addEventListener("change", save);

  let logTimer = null;
  const startLogTimer = () => {
    stopLogTimer();
    logTimer = setInterval(refreshLog, 2000);
  };
  const stopLogTimer = () => {
    if (logTimer) { clearInterval(logTimer); logTimer = null; }
  };

  els.launchBtn.addEventListener("click", async () => {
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

  els.stopBtn.addEventListener("click", async () => {
    stopLogTimer();
    try { setStatus(await invoke("stop_app")); }
    catch (e) { setStatus("Stop failed: " + e); }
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

  $("refreshLog").addEventListener("click", refreshLog);

  ["preset", "resolution", "frameRate", "pacing"].forEach((id) =>
    $(id).addEventListener("change", save)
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

  $("openLogBtn").addEventListener("click", async () => {
    try { setStatus(await invoke("open_log_folder")); }
    catch (e) { setStatus("Open folder failed: " + e); }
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
