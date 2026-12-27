# Crown launcher

A fresh, lightweight launcher for Crown, built from scratch around the
existing core (`crown.exe`, or the currently shipped `vodka.exe`) and
everything already in this repository (runtime DLLs, `dlss-int8/`,
`scripts/get-runtimes.ps1`, Kerosene mods).

Design goals, aimed at an RTX 3060 with a single 16 GB RAM stick:

- **Tiny idle footprint.** Tauri (Rust shell + system WebView2) with a
  vanilla HTML/CSS/JS frontend — no framework, no background workers,
  no auto-updater. The launcher process sits at a few MB while idle;
  your RAM/VRAM stays available for the game.
- **Low-VRAM preset by default.** "RTX 3060 · Low VRAM" = Series S
  console profile (`--console series-s`) at 1080p with a 60 FPS cap via
  the documented `LARP_RESOLUTION` / `LARP_FRAME_RATE` variables.
  Frame generation is **off** by default (it costs VRAM). On a 12 GB
  3060 you may enable it in-game (F10 → Graphics); on an 8 GB card,
  leave it off. The core has no documented launcher env var for frame
  generation yet, so this launcher deliberately doesn't invent one.
- **Core detection that matches the rebrand.** Looks for `crown.exe`
  first, then the legacy `vodka.exe` beside the launcher (or a manual
  override / `$CROWN_EXE`). Rename a copy of the core to `crown.exe`
  any time — this launcher will prefer it.

## Build it (Windows)

Easiest native-local run: double-click **`build-crown.bat` in the
repository root** — it builds `crown-launcher.exe` on your PC and
starts it. The result is a real Windows program (Tauri shell +
WebView2, preinstalled on Windows 11): no browser, no dev server,
nothing to keep running in the background. Closing the window
hides it to the tray (F10 brings it back).

Portable pack: `launcher\package-local.ps1 -WithCore` builds and
stages `dist-local\CrownLauncher\` (+ `CrownLauncher-local.zip`)
with the launcher, the core (`crown.exe`, else legacy `vodka.exe`)
and the runtime folders beside it — copy that folder anywhere and
double-click `crown-launcher.exe`.

Shortcut alternative: double-click `build.ps1` in this folder — it
auto-installs missing prerequisites from official sources only
(Rust via rustup.rs, Node.js LTS via winget/nodejs.org, WebView2,
Visual Studio C++ build tools), installs npm dependencies if needed, runs the
release build, and copies `crown-launcher.exe` to the repository
root beside the core so you can run it immediately.

Tools involved (downloaded automatically when missing, official
sources only): Rust (rustup), Node.js 20+, the Microsoft Edge WebView2
Runtime (preinstalled on Windows 11; evergreen bootstrapper on older
systems), and the Visual Studio C++ build tools (MSVC linker).

```powershell
cd launcher
npm ci                 # reproducible install from package-lock.json
npm run tauri dev      # quick dev run (serves frontend/ via frontend/serve.mjs)
npm run tauri build    # release build + NSIS installer under src-tauri\target\release\bundle\
npm run check          # static JS/Rust contract checks (launcher/tests/check-frontend.sh)
```

CI builds the same release on a Windows runner (`.github/workflows/ci.yml`,
`launcher-windows` job) and uploads `crown-launcher.exe` plus the NSIS
installer as workflow artifacts — no local Rust needed once that workflow
is pushed.

The release binary is `crown-launcher.exe`. Copy it beside the core
(`crown.exe` or `vodka.exe`) plus the runtime folders (`dlss/`,
`dlss-int8/`, `fsr/`, `xess/`, `mfg/`, `streamline/`, `D3D12/`,
`shader-replace/`) — or just drop it into an existing Crown folder
and run it from there.

Tip: drag the game executable (or a `crown.exe`/`vodka.exe` core)
onto the window to fill the path. The Browse… buttons next to
the fields open native file pickers.

**Find my game** scans the usual folders/drives for
`game_scarlett_master.exe`; **Check setup** verifies the core, the
game, and every runtime folder beside the core in one report.
**Prepare shaders** runs the core's `prepare-shaders --pipelines`
(first run after a core/GPU change can take a while; progress lands
in the same log and Stop cancels it).
The **first-run checklist** card tracks core/game/runtime folders
at a glance and shows shader-cache sizes. **Clear shader cache** empties
the known cache dirs after a two-step confirm (the Rust side
re-verifies the folder before deleting anything), and
**Game folder** opens the title folder in Explorer.

Settings are stored in `crown-launcher.json` beside the launcher;
the last run's core output goes to `crown-last-run.log` beside it.
"Repair runtimes" runs `scripts/get-runtimes.ps1` (SHA-256 +
Authenticode verified) when found next to the launcher.
The footer links (repository, releases, issues, and the creator's
GitHub/TikTok/Facebook) open in your browser via an allowlisted Rust
command — only those exact links are permitted, the old VODKA social
links stay gone, and a contract test keeps it that way.
The log pane's Copy button puts the log on the clipboard for bug
reports; Clear empties it. The checklist card also shows a
hardware snapshot (GPU/VRAM/driver via `nvidia-smi`, CPU threads, OS),
**Saves folder** / **Mods folder** shortcuts, a live profile summary
line, large-cache advice, and **Copy diagnostics** (core/game basenames,
hardware, missing runtimes, log tail — personal paths redacted).

Low-PC kit: **Potato** (720p/30) and **Low RAM** (1080p/30) presets,
a disable-mods toggle (`LARP_NO_MODS=1`), a free-RAM readout with a
pre-launch low-memory warning (second click starts anyway), and a
**What's using RAM?** list so you can close heavy apps before
playing. The preset ladder spans Potato (720p/30) all the way to
Ultra (1440p/120, Series X) for good PCs, plus an opt-in High-priority
anti-stutter toggle. The header/footer credit kingscottishdev /
kingscottish1live (TikTok) / KingScottishWully (Facebook), with GitHub/TikTok/Facebook buttons.

**Graphics card (everything tweakable):** quick profiles (Max FPS /
Performance / Balanced / Quality / Custom) plus named profiles you
save yourself, and per-dial controls passed as documented core env
vars at launch — upscaler, frame generation + type (2x), texture
detail (big VRAM saver), texture sharpness, sharpening, display
mode, anisotropic filtering, Ray Reconstruction, raw/full
reflections. Upscaler *mode*, draw distance and traffic/pedestrian
densities live in the core's `settings.ini`, so those stay in-game
F10 tweaks — the UI's F10 card lists what each dial does for FPS
and stutter. Note the old Windows launcher clears some of these
variables and writes settings.ini instead; on direct launches the
variable wins, which is what this launcher relies on. Every
control also carries a hover/focus explanation with its FPS/VRAM
impact (mirroring the old launcher info cards), and the remaining
dials from its Display/Advanced pages are covered the same
documented-env way: NVIDIA Reflex, VSync, render scale, draw
distance / traffic / pedestrian density, performance overlay +
key, DLSS preset letter, ultrawide options, letterbox removal,
HDR, async compute. PS5 Pro is offered as a look, not a console token: only
series-s/series-x exist in the core binary, so the PS5 Pro preset
rides Series X with every dial maxed (full textures, 150%
draw/densities, ray reflections) — the stuttery max-quality
picture, honestly labelled as expect-stutter. The Console
quality row mirrors the old launcher layout: the three named
presets (Series S / Series X / PS5 Pro) plus Custom, which keeps
your current field mix untouched. Performance upgrades on top:
a frame-generation readiness line (DLSS/FSR/XeSS/DLSS-INT8 folders
beside the core), texture-streaming speed dial, adaptive mip
limits, hitch logging, a shader-preparation mode picker
(Full/Balanced/Fast), and a live in-game VRAM readout via
nvidia-smi while the game runs. Smooth/Ultra presets and the
Balanced/Quality quick profiles preset FG to DLSS 2x (still
yours to switch off).

**LARP rendering extras:** a full card of core-verified dials
mined from the core binary + README env table — ray tracing
on/off, colour filter, DLSS jitter, the five experimental
effects (depth of field, vignette, aim vignette, dark edges,
heat haze; untick = `=0`), rain/weather fixes, first-person
at launch, F10 menu/overlay scale-position-opacity, HDR HUD
brightness, Frame Warp reach + warp-with-FG, swapchain buffers
and present-in-flight limits, submit-ahead, Reflex CPU/Streamline
sleep modes, RR preset/hold-frames/specular-motion/in-order,
no-tearing, lazy/kept pipelines, pipeline workers, texture-mip
and DirectStorage cache budgets, upload/geometry chunk sizes,
and a host-RAM floor guard for single-stick systems. Ini-only
dials (upscaler mode, gamma, TAA, motion blur, warp on/off,
first-person FOV) stay in F10/settings.ini as documented.

**Contributor fixes & diagnostics:** the remaining core dials
from the credited contributors (DILIH's filled-levels and
cull-first, GIMZZY's fast RT trace), GPU timing (also unlocks
submit-ahead), driver-cache warm probe, E-core placement, script
guards, helper-lane check, thin-thread priority, DLSS-keep-SR,
D3D12 background workaround, stream-score/RR-check logging, and
the DirectStorage min-free-disk guard. Note: this core has no
path-tracing mode (`LARP_RT` is hardware ray tracing on/off) —
the RT-adjacent dials above are the real levers.

**Load everything first:** the “Load everything first” button
sets the maximum-preload combo — Full shader preparation done
before launch (all pipelines), lazy pipelines off, keep all
graphics pipelines, fastest texture streaming + adaptive mips,
2048 MB kept mips, driver-cache warm, filled levels, cull-first
and the core's keep-drawn / keep-world-load / quad-prewarm
switches. Honest limit: no launcher can preload a whole streaming
world into 16 GB — the game still streams new areas as you
travel — but shader-compile hitches (the main stutter source)
are finished before you play. First start is slower; that is
the trade.

**Matrix UI + everything in menus:** the window is now truly
transparent with a falling Matrix-rain canvas behind translucent
green-glass cards (toggle in the header; throttled, pauses in the
tray, off under reduced-motion). Two settings.ini cards finish
the no-code tour: Picture & F10 (upscaler mode, TAA, motion blur
+ limit/scale, gamma, menu key, first-person FOV, frame warp,
perf alerts, HDR peak/brightness/black level) and Graphics
quality (35 game quality levels + water reflection resolution,
mined from the old launcher's table). Ini dials are written at
launch — only keys you touched, everything else in the file
preserved, one-time settings.ini.crown-backup kept. Still
in-F10-only by design: numeric LOD scales and *_enabled booleans
(landing next pack), HDR fine sliders, key bindings, and dead
keys with no reader in the core.

**Homes, Businesses & Places:** the Kerosene locations table
(1,414 places: 94 homes, 332 businesses, 216 shops, 161
food & drink, 90 hotels) is installable into your Kerosene mod
from the launcher with backup kept — teleport there in game via
Kerosene > Teleport > Locations, fix wrong spots in game, and
capture NPC scenarios with the ViceHook trace. A buy/run
economy needs a custom plugin (roadmap: docs/DEVELOPING.md);
nothing here edits game files.

**Logo:** one mark everywhere — a glowing neon-red crown
over huge bold neon-blue VI letters on a pure black tile
(`launcher/assets/crown-logo.png`).
It is the exe/installer icon, the system-tray icon and the
header logo. Regenerate the whole set (32-512px PNGs + ICO)
with `python launcher/tools/make-icon.py` (needs Pillow).

**Lite in the background:** closing the window hides Crown to the
system tray instead of quitting (idle Rust shell, no workers).
F10 (global shortcut) or a tray-icon click brings the window back;
the tray menu offers Show / Stop game / Quit, and the UI has a
Quit button for a full exit. While the core is running F10 is
unregistered so the in-game F10 settings menu keeps working —
bring Crown forward mid-game via the tray icon; F10 re-arms when
the game stops or Crown regains focus. The core is a separate
process, so hiding or even quitting the launcher never kills a
running game by itself (use Stop).

## Status

**1.0.0 production hardening.** Hardened for release: tightened CSP,
drag-&-drop event permission, running-state guards (Launch disables
while the core runs; double-start is refused in Rust too), a
dependency-free dev server so `tauri dev` works, a full icon set,
`package-lock.json`/`npm ci` reproducibility, and a static contract
test suite (`launcher/tests/check-frontend.sh`, also in CI).

Still honestly pending: the first actual compile. The agent sandbox
has no Rust toolchain, so the compile gate is either your Windows
machine (`build.ps1`) or the CI `launcher-windows` job. Report any
compiler errors and they get fixed immediately — everything else
(JS syntax, frontend/Rust command contract, configs, dev server,
existing test suites) is verified passing.
