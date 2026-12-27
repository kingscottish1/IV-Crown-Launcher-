// Crown launcher frontend — vanilla JS, no framework (keeps idle RAM tiny).
// Talks to the Rust side via Tauri's global invoke (withGlobalTauri).

const invoke = (cmd, args) => window.__TAURI__.core.invoke(cmd, args || {});
const $ = (id) => document.getElementById(id);
const els = {
  coreStatus: $("coreStatus"), corePath: $("corePath"),
  gamePath: $("gamePath"), coreOverride: $("coreOverride"),
  preset: $("preset"), resolution: $("resolution"), frameRate: $("frameRate"),
  pacing: $("pacing"), noMods: $("noMods"), highPriority: $("highPriority"), statusLine: $("statusLine"),
  logOut: $("logOut"), configOut: $("configOut"),
  launchBtn: $("launchBtn"), stopBtn: $("stopBtn"),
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
  },
  ultra: {
    resolution: "2560x1440", frameRate: "120",
    text: "Beast tuning: Series X profile at 1440p / 120 FPS for strong GPUs. If it stutters, drop to Smooth, keep frame pacing on, and Prepare shaders once.",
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
    els.preset.value === "series-x" || els.preset.value === "ultra" ? "Series X" :
    els.preset.value === "custom" ? "Custom" : "Series S";
  const res = els.resolution.value.trim() || "core default";
  const fps = els.frameRate.value.trim() ? els.frameRate.value.trim() + " FPS cap" : "no cap";
  $("profileSummary").textContent =
    "Profile: " + prof + " · " + res + " · " + fps + (els.pacing.checked ? " · pacing on" : " · pacing off");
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
    applyPresetHint();
    updateProfileSummary();
  });
  applyPresetHint();
  updateProfileSummary();
  els.coreOverride.addEventListener("change", refreshCore);
  els.gamePath.addEventListener("change", save);
  els.coreOverride.addEventListener("change", save);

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

  $("refreshLog").addEventListener("click", refreshLog);
  $("refreshStatus").addEventListener("click", refreshSetup);

  ["preset", "resolution", "frameRate", "pacing", "noMods", "highPriority"].forEach((id) =>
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
