# Crown

**[📦 Downloads & source: github.com/kingscottish1/Crown-Vodka-main](https://github.com/kingscottish1/Crown-Vodka-main)**

> [!CAUTION]
> **Official downloads only — get Crown only from this repository's Releases.** Any other site claiming to be Crown (or the old VODKA) is not affiliated with this project. Impersonators have distributed malware alongside launchers like this in the past. Always verify your download against `SHA256SUMS.txt` from the same release before running it.

Crown is a high-performance standalone Windows x64 fork of `larp`, an Xbox Series compatibility layer, continued by the Crown contributors after the original author (skuza, "VODKA") abandoned the project. It runs the title from a copy you supply and focuses on pushing rendered frame rates, VRAM stability, and effortless PC setup.

**This repository contains no original game files, game code, game assets, saves, or caches.** Supply your own copy of the Xbox Series title. The project is independent of the game's developer and publisher. The layer uses replacement HLSL written by hand or adapted from the layer's own shader translation output. See [shader-replace/README.md](shader-replace/README.md). The runtime DLLs under `dlss/`, `fsr/`, `xess/`, `mfg/`, `streamline/` and `D3D12/` are redistributed publisher SDKs; refresh or repair them with `scripts/get-runtimes.ps1`, which verifies each file's SHA-256 hash and Authenticode signature before installing it.

> **Rebrand note — legacy names kept on purpose.** The precompiled binaries still ship as `vodka.exe` / `vodka-launcher.exe` because the launcher hardcodes `vodka.exe` as the core it starts, and the binaries still read `LARP_*` environment variables and the `%LOCALAPPDATA%\larp\` data directory. Renaming the files without a recompiled launcher would break launching, so for now: product name **Crown**, binary filenames unchanged. Crown's own scripts already accept `crown.exe` first with `vodka.exe` as fallback, so a recompiled Crown core can drop in later. "Vice" names (ViceHook, ViceConsole, Vice City) are intentional and stay. Release asset names (`vodka-win64.zip`, `VODKA-Setup.exe`, …) likewise keep their legacy spelling until the Crown release pipeline is restored — see docs/DEVELOPING.md.

## Community & support

- Source and downloads: [github.com/kingscottish1/Crown-Vodka-main](https://github.com/kingscottish1/Crown-Vodka-main)
- Help and news: [GitHub Issues](https://github.com/kingscottish1/Crown-Vodka-main/issues) (the old VODKA website, chat and donation links were retired with the abandoned upstream project)

## Requirements

- **Minimum GPU** is **NVIDIA RTX** or **AMD Radeon RX 6000+ (RDNA 2+)**, with **8 GB or more of VRAM** on either family. NVIDIA RTX is the tested Windows configuration. GPUs without mesh shaders may show missing objects.
- ⚠️ AMD Radeon support is experimental (RDNA 2 or newer). Even high-end GPUs may crash, show missing textures or fail to start. Start with FSR and frame generation off.
- Selected Radeon RX 7000 cards enable the car glass shader by default. RX 6000, RX 9000 and unrecognized Radeon devices skip it because some drivers hang or crash during compilation. Car windows may appear dark or flicker when it is skipped. Set `LARP_AMD_GLASS_PREPASS=0` before starting the launcher to disable the shader on other Radeon cards.
- Windows 10 or 11 x64 and an x86-64-v3 CPU with AVX2. For experimental Linux support, see the Linux guide.
- A Direct3D 12 GPU and driver with enhanced barriers, Shader Model 6.6, Resource Binding Tier 3 for direct descriptor indexing, and support for 32-lane waves. Hardware ray tracing requires DXR. The benchmark below used an RTX 3070 and the Series S preset. Other GPUs, drivers, and the Series X preset may behave differently. [Direct3D 12 descriptor indexing requirements](https://microsoft.github.io/DirectX-Specs/d3d/HLSL_SM_6_6_DynamicResources.html#device-capability).
- On Windows, Microsoft Direct3D 12 Agility SDK 1.620.2 beside the executable. The downloader also offers DLSS, FidelityFX, Streamline, and SDL3 for the features you use.

## Quick start

For a per-user Windows installation, download `VODKA-Setup.exe` and `SHA256SUMS.txt` from the same release. Compare the installer hash using `Get-FileHash -Algorithm SHA256 .\VODKA-Setup.exe` before running it. Choose a dedicated Crown folder.

For a portable installation, download `vodka-win64.zip` and `SHA256SUMS.txt` from the same release. Compare the listed hash with the output of `Get-FileHash -Algorithm SHA256 .\vodka-win64.zip`, then extract the ZIP to a writable folder outside your game directory.

To keep launcher settings beside the executable, create an empty file named `vodka-portable.txt` next to `vodka-launcher.exe` before first launch. Existing saves and settings stay where they are.

New installations follow the Windows display language. Choose **Settings → Launcher → Language** to switch languages or return to **System Default**. This setting only changes the launcher. The game has its own text and subtitle setting.

With multiple controllers connected, Auto checks for duplicate input from remapping software. This can delay PlayStation buttons and triggers by about 16 ms. Two simultaneous button presses on different controllers can look like a duplicate.

If a PlayStation controller does not respond, install **SDL3** under **System → Runtimes** and choose **SDL** under **Settings → Controls → PlayStation controller input**. Restart the game. **Native** gives the controller priority and pauses other controllers while it reports input. **Auto** respects your existing environment overrides. Switching input modes keeps your saved trigger and vibration preferences.

For high polling rates such as 8 kHz, try `LARP_MOUSE_RAW_BATCH=1` to combine queued movement on the dedicated mouse thread. This is off by default.

Set `LARP_HIDE_PAD_CURSOR=1` to hide the pointer on controller input until the mouse moves again. Leave it unset or use `LARP_HIDE_PAD_CURSOR=0` to keep the default behavior. You can also edit `bindings.ini` during play. The game reloads saved changes automatically.

### GUI launcher

Keep `vodka-launcher.exe` beside `vodka.exe` (the Crown core, still shipped under its legacy filename — see the rebrand note at the top). The single-window launcher opens with Crown branding.

1. Choose your game folder in **Settings → Launcher → Folders**. You can also change the paths for saves, settings and the shader cache there.
2. The launcher automatically installs missing runtimes recommended for your GPU. Open **System → Runtimes** to install optional components or select **Repair** for files that fail verification. To manage downloads yourself, turn off **Install runtimes automatically** in **Settings → Launcher**.
3. In **Settings → Graphics**, choose a console profile under **Console quality** and a separate **Quality preset**. **Undo** restores only the settings affected by your last profile or preset change in this session.
4. Set resolution, HDR and the frame rate limit in **Settings → Display**. Remap keys in **Settings → Controls → Key bindings**. Changes save automatically. Select **Play** to start the game.

If the launcher reports a missing Microsoft Edge WebView2 Runtime, install or repair the Evergreen Runtime and reopen the launcher. The `vodka.exe` command line works without WebView2.

To watch the opening videos, turn off **Settings → Game → Skip intro videos** before starting the game.

**Go back to an older version** in **Settings → Launcher → Version → Other versions**. Select an eligible stable release from v0.4.15 onward, then confirm **Install and restart**. This changes the Crown launcher and runtime together. Game files, saves and caches stay in place. Older launchers may ignore newer settings, so keep a copy of custom settings and shaders. Use **Check for updates** to return to the latest release.

### In-game settings and performance

- **F9** is the default performance overlay key. It cycles through the compact overlay, the full overlay and off. Both show the running Crown version, FPS and frame time. The full view plots the last 120 frames and marks hitches with a dot and their duration.
- **F10** opens **Graphics**, **Display**, **Controls**, **Key bindings** and **Advanced**. Click a tab, scroll the list and drag sliders, or use Tab and the arrow keys. On a controller, use the shoulder buttons and D-pad. The info panel shows when each change takes effect. Set the resolution in the launcher before starting the game.
- To restore one setting, choose **Reset to default**, press Delete or use X on a controller. An orange dot marks a saved value that differs from the default.

**Rain fix** is on by default on game version 1.0.2.1. It restores missing rain in free roam and leaves mission and cutscene weather alone. Turn it off under **Settings → Game → Fixes** in the launcher or set `LARP_RAIN_FIX=0` for direct launches. **F10 → Graphics → Effects → Rain fix** overrides that choice immediately. Reset it to default to follow the launcher or environment again.

**Smooth frame pacing** keeps frames evenly spaced when the game runs below the frame rate limit. It is on by default and may add a little input delay. Change it under **F10 → Graphics → Smoothness and response** or **Settings → Display → Screen** in the launcher. Direct `vodka.exe` launches also accept `LARP_FRAME_PACING=0`, which overrides `frame_pacing` in `settings.ini`. On Windows, the launcher clears this variable.

Find these settings under **F10 → Display → Overlays**. The launcher also offers the overlay key, size and alerts under **Settings → Display → Overlays**.

- **Performance overlay key** changes the shortcut immediately. Choose **Off** to disable the shortcut while keeping the launch setting independent. The overlay takes priority over other shortcuts on the same key, including the **F11** alert control. **F10** stays reserved for settings. In `settings.ini`, set `panel_key = f12` or `panel_key = off` under `[picture]`. For direct launches, `LARP_PANEL_KEY` overrides this setting.
- **Performance overlay size** scales the panel from 75% to 200% (default 100%). Enable **Performance overlay** in the launcher to see the size control there. The panel shrinks to fit. `LARP_PANEL_SCALE` overrides the saved size.
- **Performance overlay position** moves the panel to any corner. The default is top left. Set `LARP_PANEL_POSITION` to `top-left`, `top-right`, `bottom-left` or `bottom-right` to override `panel_position`.
- **Settings menu size** scales F10 from 75% to 115% (default 100%). `LARP_MENU_SCALE` overrides `menu_scale`.
- **Overlay opacity** sets the background of the performance overlay, settings menu and notices from 40% to 100% (default 80%). `LARP_OVERLAY_OPACITY` overrides `overlay_opacity`. Both percentage overrides accept `85`, `85%` or `0.85`. F10 saves these choices in `settings.ini`.
- Open **F10 → Display → Performance alerts** to change the default **Auto** mode. Press **F11** during a warning to dismiss alerts until you restart the game. **Always** shows what limits FPS at the top of the screen. In this mode, **F11** hides or shows the bar. Choose **Off** to stop alerts.

### First-person camera

On game version 1.0.2.1, turn on **First-person view** under **F10 → Display → Camera** or **Settings → Game → Camera** in the launcher. **F7** switches views. **First-person field of view** sets the horizontal angle at 16:9 from 70° to 120°. Zoom and camera effects can change the visible angle. Use **Reset to default** in F10 to restore the original angle.

### HDR

Turn on HDR in Windows, enable **HDR** in **Settings → Display**, then restart the game. Adjust the four sliders there or under **F10 → Display → Brightness and HDR** while playing. Each slider overrides the game’s HDR menu until you reset it to default.

- **Peak brightness** (`hdr_peak_brightness`) sets the brightest highlights. Match your display's peak brightness. Choose 400 to 2000 nits in steps of 100, or 2500, 3000 or 4000. The game defaults to 1000.
- **Black level** (`hdr_black_level`) controls shadow depth. Lower values give deeper blacks.
- **Picture brightness** (`hdr_brightness`) controls overall brightness within the peak limit. Both brightness and black level range from 0 to 100 in steps of 5 and default to 50.
- **HUD brightness** (`hdr_paper_white`) sets the brightness of the HUD, menus and overlays. Choose 80, 100, 120, 150 (default), 180, 203, 250, 300, 400 or 500 nits. Direct `vodka.exe` launches also accept `LARP_HDR_PAPER_WHITE` from 80 to 500. The launcher clears this variable, so use the slider when launching from there.

If the picture starts dim, change **Picture brightness** under **F10 → Display** and change it back. The game normally gets a one-frame black level adjustment shortly after the world appears to refresh its HDR settings. Set `LARP_HDR_REFRESH=0` to disable this startup workaround for troubleshooting.

### Linux launcher

Windows and Linux use the same Tauri launcher. On Linux, install GTK 3 and WebKitGTK 4.1, extract `vodka-linux-x86_64.tar.gz` on a Linux filesystem and run `./vodka-launcher` inside the extracted `vodka` directory. In **System**, choose Proton with umu or an initialized Wine prefix for the Windows runtime, then select **Check setup**. Linux support is experimental. See the Linux guide for dependencies, manual updates and command-line helpers.

### Command line

Open PowerShell in the extracted folder. This example downloads the Direct3D runtime, DLSS, Streamline, MFG-Unlocker (for RTX 20/30/40 DLSS Frame Generation), FidelityFX, and SDL3. Use `-Components D3D12` for the Direct3D runtime alone. The downloader verifies pinned SHA-256 digests and saves upstream license terms beside them.

```powershell
.\scripts\get-runtimes.ps1 -Components D3D12,DLSS,Streamline,MFG,FSR,SDL3
$env:LARP_DLSS_PATH = Join-Path $PWD.Path 'dlss'
$env:LARP_STREAMLINE_DIR = Join-Path $PWD.Path 'streamline'
$env:LARP_MFG_UNLOCKER = Join-Path $PWD.Path 'mfg\MFGUnlocker.dll'
$env:LARP_FSR_PATH = Join-Path $PWD.Path 'fsr'
$env:LARP_RESOLUTION = '1920x1080'
$env:LARP_FRAME_RATE = '60'
.\vodka.exe run 'F:\Games\Xbox Series Title\game_scarlett_master.exe' --execute --console series-s
```

Run `.\vodka.exe config` to see the active data and cache paths. On Windows they default to `%LOCALAPPDATA%\larp\data` and `%LOCALAPPDATA%\larp\cache`. If a `data` or `cache` folder already exists beside `vodka.exe`, as in a portable installation, that folder is used instead, and the launcher picks it up on first run too. Set `LARP_DATA_DIR` and `LARP_CACHE_DIR` to use other locations outside the source checkout.

### DLSS 5 Neural Rendering

Neural Rendering is experimental and off by default. It requires native Windows, an active upscaler and a current NVIDIA driver. Install the model under **System → Runtimes**. GeForce RTX 50 and recognized RTX PRO Blackwell workstation and laptop GPUs require a signed NVIDIA model and confirmation from NGX. GeForce RTX 20/30/40 and recognized RTX A-series and RTX Ada workstation and laptop GPUs prefer the signed model and can use the SHA-256-verified openNR fallback with driver 610.88 or newer. A model number alone, such as RTX 5000, does not identify the architecture.

### Native DLSS Frame Generation on RTX 20/30/40/50 (Built-in MFG-Unlocker)

On NVIDIA RTX GPUs (including RTX 20/30/40 series), the launcher integrates [Universal MFG-Unlocker v1.7.3](https://github.com/dashdogy/MFG-Unlocker) directly alongside NVIDIA Streamline so you get **native DLSS Frame Generation (2×–4×) + NVIDIA Reflex** with much higher visual quality than FSR Frame Generation:

```ini
upscaler = dlss
upscaler_mode = quality
frame_generator = dlss
frame_generation = 2x
reflex = on
```

Game Default (TAAU) uses the game’s own upscaler. At 1920×1080 it renders at 1280×720. Existing `upscaler = off` settings keep this behavior.

`upscaler_mode` takes `native` (DLAA with DLSS), `ultra quality`, `quality`, `balanced`, `performance` or `ultra performance`.

For Series S DLAA, select an output resolution up to 2560×1440, then choose DLSS and Native / DLAA. Auto works if it selects DLSS. Native mode is experimental on Series S and falls back to Quality if the memory checks fail.

With DLSS, FSR or XeSS, Auto selects Quality on Series S and Performance on Series X. Scaled render sizes round to whole 16-pixel tiles to keep reflection buffers aligned: at 1920×1080, Quality renders at 1280×720 and Performance renders at 960×544 on either profile (1920×1088 for Series X Performance at 3840×2160). DLAA uses the exact output resolution. The launcher shows the expected input size beside each mode. Open the performance overlay to see the game’s actual render and output sizes. The separate DLSS model preset changes how DLSS processes the image.

**XeSS frame generation** requires **Intel XeSS** from **System → Runtimes**. In **Settings → Graphics**, set **Frame generation** to **2x**, then select **XeSS** under **Frame generation type** on NVIDIA or AMD. Restart the game. You can keep DLSS as your upscaler. This selects Intel’s swap chain and skips MFG Unlocker. It does not load a separate XeSS engine from an external SM86 pack.

FSR is also available for both upscaler and frame generator (`frame_generator = fsr`, `frame_generation = 2x`). The benchmark figures below count native rendered frames with frame generation disabled.

### PC recommendations and save imports

Open **System → Health → PC recommendations** to check the page file, GPU selection, driver, NVIDIA shader cache profile, hardware-accelerated GPU scheduling, game files, controller remappers, overlays, RAM, disk space and VRAM settings. **Apply all recommended** applies eligible fixes together. Page file and GPU scheduling changes require administrator approval and a restart.

To play with saves from LarpCity or another Crown folder, open **Saves**. **Use this folder** switches to them without copying anything. **Import** copies them, and only while your current folder has no saves.

### Mods

Open **Mods → Folders** in the launcher and select **Open folder**. Copy trusted `.dll` or `.asi` files directly into the `mods` folder beside `vodka.exe`. Return to the launcher to refresh the list. Mods can access your files and run code on your PC.

Close the game before switching mods on or off. The next launch uses the enabled files. Check **System → Logs** for load errors. The optional extra folder is searched first. Duplicate names can be skipped, and ViceHook manages nearby ASI files.

**Native mods** and **VISE** are separate. Disabling native mods leaves VISE active. If VISE is installed, manage its loader, plugins and scripts in its own section. Luau scripts need `vise-luau.asi`. The launcher leaves conflicting files alone.

For command-line use, `LARP_MODS_DIR` adds a search folder and `LARP_NO_MODS=1` disables native mods. Native loading is based on LarpCity.

### Ultrawide (built-in VI-Ultrawide)

In **Settings → Display**, use **Aspect ratio** to filter **Resolution** by 16:9, 16:10, 21:9, 32:9, 3:2 or 4:3. Choose **Auto** to see all 24 sizes grouped by aspect ratio, with your display's group first. **Benchmark** offers the same sizes. The launcher shows the expected Auto output and flags black bars or downsampling.

An explicit **Resolution** (or `LARP_RESOLUTION`, for example `3440x1440`) takes precedence over `uw-options.ini`. Crown applies the required aspect and UI fixes automatically using [VI-Ultrawide](https://github.com/outcome/VI-Ultrawide) by **outcome**, built into `vodka.exe` without a separate `dxgi.dll`.

For native display sizing and custom FOV or HUD settings, set **Resolution** to **Auto** and enable **Ultrawide options (uw-options.ini)** (or set `LARP_ULTRAWIDE=1` without an explicit resolution). The first launch with this option enabled creates `ultrawide\uw-options.ini` beside `vodka.exe`. Set `res_x` and `res_y` there to override the detected size, or adjust `fov_scale`, `hud_scale` and `disable_upscaling`. The option is off by default.

On Series X at **3440x1440** or **2560x1080** with default HUD scale, you can try `LARP_UW_MAP=plane` for blocky HDR text or oversized pause-map markers. It draws the interface into a separate buffer at the HUD layout size. Leave `hud_scale` blank. Remove the variable and restart to return to the standard layout.

### Mouse and keyboard

Use **F10 → Controls** for aim sensitivity, driving, **Extra PC keys** and **Button icons**. Open **F10 → Key bindings** to remap an action. Select its key, then press a new key or mouse button. Esc cancels and Delete clears the binding.

Extra PC keys include **H** for headlights, **G** for quick throw or detonation, **X** to switch shoulders, **Ctrl** to dive and the right mouse button to aim from a vehicle without braking. Controls are adapted from `CNF-Mouse-Keyboard`, `Night6767/NativeKeyboardandMouse`, `Darner` and `larpcity/larp` (GPL-3.0-or-later).

Keep your current controller scheme. With the default keyboard bindings, use **Shift** to run, **Space** to jump or use the handbrake, **Ctrl** to crouch or lean, **N** for the horn, and **Enter** to confirm menus. For automatic repeated taps, bind **Shift** to **Auto-sprint** under **F10 → Key bindings** and choose **Tap** under **F10 → Controls → Sprint input**. To mute controller feedback, set **Vibration & Haptics Strength** to **0** in the game's controller settings.

**Partial trigger pressure** — For a minigame that needs a steady trigger, hold **U** for LT or **O** for RT. Each starts at 50%. For a single-trigger prompt, a vehicle interaction, or a minigame that doesn't detect these keys, hold **Alt** as well (the default **RightStickMouse** modifier).

| Hold | Decrease | Increase |
| --- | --- | --- |
| **U** for LT | **7** | **8** |
| **O** for RT | **9** | **0** |

Use the top row of number keys. Release the number to keep that pressure, then release **U** or **O** to let go of the trigger. You can hold both triggers at different levels. For example, to steady engine RPM, hold **Alt + O**, tap **9** or **0** until the gauge is in range, then keep holding **Alt + O**. Existing key assignments take priority. In detected two-trigger minigames, the mouse buttons also raise pressure gradually while held and lower it on release.

**Slow walk** — Walk is unbound by default. Add `Walk = LAlt` to `bindings.ini` and hold **Left Alt** while moving on foot. Set `WalkScale` to a fraction (0.1–1.0) or percentage (10%–100%) of full stick travel. The default is 0.3. Values outside the range are clamped. Vehicles, menus, minigames and the radio keep normal movement. With this example and the default `RightStickMouse = Alt`, use **Right Alt** for mouse stick control and partial triggers.

With **Keyboard vehicle controls** on, pilots use **W/S** for throttle, **Shift/Ctrl** for pitch, **Q/E** for yaw and **G** for landing gear. Throttle follows the forward and back bindings. Choose two non-conflicting pitch keys under **F10 → Key bindings → Aircraft** or **Vehicles and aircraft** in the launcher to keep those keys on throttle. If either direction has no usable key, forward and back control pitch instead.

For a classic PC flight layout, enable **Aircraft bumper yaw** under **F10 → Controls → Aircraft**. Edit the active `bindings.ini`, use **F10 → Key bindings → Aircraft**, or open **Keybinds → Vehicles and aircraft** in the launcher:

```ini
AircraftYawLeft = A
AircraftYawRight = D
AircraftPitchForward = Num8
AircraftPitchBack = Num5
AircraftRollLeft = Num4
AircraftRollRight = Num6
AircraftFire = Space
AircraftGear = G
```

Yaw, pitch and landing gear bindings apply even when **Aircraft bumper yaw** is off. The switch enables separate roll and fire bindings, the tenkeyless option and controller remapping. Save the file to reload valid changes during play. `Num4` means the numeric keypad, while `4` means the top number row; enable Num Lock for the keypad. Throttle continues to follow `MoveUp` / `MoveDown` (W/S by default), so changing those shared bindings also changes movement and ground-vehicle controls.

`AircraftRollLeft`, `AircraftRollRight`, and `AircraftFire` are unbound by default in the launcher. Roll directions accept multiple keys; `AircraftFire` accepts one key. Clear the bindings to keep the original shared roll axis and fire mapping.

Set both roll directions to usable, non-conflicting keys to replace the shared left/right movement axis **only while piloting**. A/D can then supply yaw without also banking. `AircraftFire` sends aircraft weapon fire independently of the yaw keys. On foot, in ground vehicles, as a passenger and in menus, the ordinary bindings remain active. Quick Navigation keeps its menu buttons, and manual right-stick / forced on-foot modes keep their existing behavior.

With **NativeActions** enabled on supported retail build 1.0.2.1, yaw uses dedicated native flight inputs once both directions are connected. Holding the yaw key then no longer sends the virtual X/B buttons shared with phone actions; the explicit cancel binding still works. Until those routes are available, or with native actions disabled, yaw keeps the virtual-pad fallback and can still overlap phone actions.

Leaving the optional roll/fire bindings unassigned preserves the shared roll axis and fire fallback. An incomplete or conflicting roll pair falls back to the shared movement axis. Existing files and the default layout are not rewritten. Keyboard driving must be enabled; some aircraft do not have weapons or retractable landing gear.

Under **Display → Overlays**, select Off, Simple or Full. Cycling the overlay saves the mode for next time. If the file cannot be saved, the shortcut still works for this session. For direct launches, `LARP_PERF_OVERLAY` sets the starting mode and leaves the saved preference alone. You can also choose the settings menu key (F1 to F4 or F10), change the performance overlay key, or turn off the first-person shortcut to free F7. These shortcuts take priority over actions such as the horn or headlights. If the overlay uses F7, move it to another key before using F7 for first person or an action. The controller View + Menu chord also opens settings. If needed, reset `menu_key` to `default` in `settings.ini` to restore F10.

**Other shortcuts** · `F5` temporarily use on-foot controls · `F6` lock or unlock the cursor · `F7` switch views · `F8` cycle vehicle camera auto-center · `[` / `]` adjust aim sensitivity · `Alt+Enter` toggle borderless fullscreen.

`F8` cycles **Camera auto-center** through **Auto**, **Off** and **Original**, and saves the choice to `bindings.ini`. **Auto** waits 1.5 seconds after you move the mouse. **Original** keeps the game's own timing. The launcher calls these **1.5 s** and **Console**, and `bindings.ini` uses `auto` and `on`. If Crown cannot save `bindings.ini`, the camera keeps its current mode.

**Classic PC flight layout on controllers** — Enable **Aircraft bumper yaw** in **F10 → Controls** or the launcher's **Keybinds → Vehicles and aircraft**. It is off by default. With **Extra PC keys** enabled and both native yaw routes connected on supported build 1.0.2.1, Xbox **LB/RB** or DualSense **L1/R1** turn the nose. Hold **X** or **Square** for the weapon wheel, and release to close it. **A** or **Cross** fires and confirms. **B** or **Circle** keeps its usual cancel action. Drone races keep the default controls. For a keyboard without a number pad, also enable **Aircraft tenkeyless** to use the keyboard look keys for pitch and roll.

### Photo mode export

Use the game's capture action in photo mode to save a full-size SDR PNG. The file is in the `screenshots` folder under Crown's active data directory. Run `vodka.exe config` to see the directory, or set `LARP_DATA_DIR` to choose it. HDR10 captures are converted to SDR for the PNG.

### Effects

Find these settings under **Settings → Graphics → Effects** in the launcher and **F10 → Graphics → Effects** in game. You can also edit `settings.ini`.

- **Motion blur** (`motion_blur`) blurs camera and object movement.
- **Depth of field** (`depth_of_field` / `LARP_DEPTH_OF_FIELD=0`) keeps everything in focus when off.
- **Colour filter** (`color_filter` in `[picture]`) reduces the yellow cast in the rendered picture. **F10 → Graphics → Effects** and the launcher offer 0% (default, unchanged), 25%, 50%, 75% and 100% (strongest correction). `LARP_COLOR_FILTER=0..100` overrides the saved choice. Changes take effect live without rebuilding game shaders. The filter also affects UI drawn into the scene. Separately drawn UI stays unchanged.
- **Vignette** (`vignette` / `LARP_VIGNETTE=0`) darkens the corners. Turning it off rebuilds about 13 shaders at the next launch.
- **Aim and speed vignette** (`aim_vignette` / `LARP_AIM_VIGNETTE=0`) darkens the corners and changes exposure while aiming or driving fast. Requires version 1.0.2.1.
- **Dark screen edges** (`dark_edges` / `LARP_DARK_EDGES=0`) darkens the borders. Turn it back on if you see blocky edges.
- **Heat haze** (`heat_haze` / `LARP_HEAT_HAZE=0`) adds a shimmer above hot surfaces. Turning it off leaves the sky and atmosphere intact.

The five effects below **Motion blur** are experimental and default to **On**.

## Performance

Measured on an **RTX 3070 8 GB** + **Ryzen 5 7600 (6C/12T)**, Xbox Series S preset, **1920×1080**, **DLSS Quality (Preset K)**, **Hardware Ray Tracing ON**, **Native / Frame Generation OFF**, 8 subrender workers, warm caches:

### VODKA v0.4.0 vs LarpCity `v1.2.6-rc.2` (Back-to-Back Warm Runs, `-NoCardTimes`)

| Benchmark | **VODKA v0.4.0** | LarpCity `v1.2.6-rc.2` (`06c7b857`) | Gain |
| --- | ---: | ---: | ---: |
| **City — Median (120 s open world)** | **`30.4 fps`** (`33.0 ms`) | `25.4 fps` (`39.4 ms`) | **+19.7%** (`+5.0 fps` / `-6.4 ms`) |
| **City — Matched Draws (`8.4k–9.1k`)** | **`29.8 fps`** | `26.0 fps` | **+14.6%** (`+3.8 fps`) |
| **City — 1% Low (p99 frametime)** | **`23.4 fps`** (`42.8 ms`) | `20.4 fps` (`49.1 ms`) | **+14.7%** (`+3.0 fps`) |
| **City — CPU Frame Prep** | **`3.9 ms`** | `6.3 ms` | **-38.1%** (`-2.4 ms`) |
| **Prologue — Median (best of 2 `rc.2`)** | **`47.0 fps`** | `43.2 fps` | **+8.8%** (`+3.8 fps`) |
| **Prologue — 1% Low (p99 frametime)** | **`36.2 fps`** | `33.0 fps` | **+9.7%** (`+3.2 fps`) |
| **Prologue — Peak VRAM** | **`6,122 MB`** | `6,414 MB` | **-292 MB** |

### Deterministic Prologue Cutscene (Historical Progression, `-NoCardTimes`)

| Metric / Draw Band | Original `cnf` v2 (`ce75e9b`) | **VODKA v0.2.2** | **VODKA v0.3.0 (Fat LTO + PGO)** | Gain vs `cnf` v2 |
| --- | --- | --- | --- | --- |
| **Overall Median FPS** | `40.20 fps` (`25.60 ms`) | `49.70 fps` (`20.10 ms`) | **`49.70 fps`** (`20.10 ms`) | **+23.6%** (`-5.50 ms`) |
| **Overall Mean FPS** | `36.34 fps` | `45.59 fps` | **`47.11 fps`** | **+29.6%** |
| **500–2000 draws** (interior / close-ups) | `43.80 fps` (`23.90 ms`) | `52.50 fps` (`19.10 ms`) | **`55.20 fps`** (`18.10 ms`) | **+26.0%** (`-5.80 ms`) |
| **3000–4500 draws** (heavy outdoor / water) | `27.60 fps` (`36.20 ms`) | `35.90 fps` (`27.80 ms`) | **`38.60 fps`** | **+39.9%** |
| **4500–7000 draws** (peak complexity) | `31.50 fps` (`31.70 ms`) | `35.90 fps` (`27.80 ms`) | **`36.90 fps`** | **+17.1%** |
| **Time to World Entry** | `60.5 s` | `52.4 s` | **`42.4 s`** | **-29.9%** (`-18.1 s`) |
| **Peak VRAM** | `7511 MB` | `7428 MB` | **`6415 MB`** | **-1096 MB** |

### Apples-to-Apples Same-Path `v0.2.2` → `v0.3.0` Progression (`LARP_CARD_TIMES=1`, `-Fast`)

| Build (same binary path & warm cache) | Overall Median | Mean | 1% Low | CPU Prep Median | `500–2000` draws | `3000–4500` draws |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **VODKA v0.2.2** baseline | `38.70 fps` (`26.00 ms`) | `39.67 fps` | `25.40 fps` | `6.20 ms` | `49.50 fps` (`22.00 ms`) | `30.20 fps` |
| **VODKA v0.3.0 (Fat LTO + PGO)** | **`50.00 fps`** (`20.00 ms`) | **`47.14 fps`** | **`33.40 fps`** | **`3.00 ms`** | **`55.70 fps`** (`18.40 ms`) | **`37.60 fps`** |
| **Net `v0.3.0` Gain vs `v0.2.2`** | **+11.30 FPS (+29.2%)** | **+7.47 FPS** | **+8.00 FPS (+31.5%)** | **-3.20 ms (>2×)** | **+6.20 FPS (-3.60 ms)** | **+7.40 FPS (+24.5%)** |

### Open-World City Stress Test (`v0.3.0`, 15 s warmup + 120 s measurement, `-NoCardTimes`, 7000+ draws)

- **Overall:** **`33.00 fps` median** (`30.30 ms`), **`32.96 fps` mean**, **`48.4 s` world entry**, **`5867 MB` peak VRAM** (with NVIDIA DXCache trimmer reclaiming up to **~3.0 GB** of system RAM working set and `sendprep` gaining up to **1.29 ms/frame** of CPU/GPU overlap).
- **By draw band:** `3000–4500`: **`37.70 fps`** · `4500–7000`: **`33.10 fps`** · `7000+`: **`32.00 fps`** (`31.30 ms`).

In addition to Sprints 1–8 (which cut D3D12 command-list submissions from **152.5 to 78 lists/frame** and stripped >28,000 static DXIL instructions while keeping bit-exact unfused `SV_Position` invariance), `v0.3.0` adds Fat LTO + Prologue/City PGO (`x86-64-v3`), `RaytraceVBuffer` release-counter removal & `RAY_FLAG_SKIP_PROCEDURAL_PRIMITIVES` across 81 compute RT shaders, VRAM `LiveSlab` + `PREFER_FAST_TRACE` DXR acceleration, lock-free descriptor & region hot paths, 8 GB VRAM size-segregated heaps + `ownedslab` + `placeline`, split `sendprep` submissions, the complete **Gimzzy v3.0.0** audio-crackling and RAM/VRAM leak fix pack, and `larp-shader` exact mesh output counts & native f16/interp fixes. See the [changelog](CHANGELOG.md) for full details.

### Offline shader prewarming

To pre-translate shaders into the active `LARP_CACHE_DIR\shaders` cache before launching (also integrated into the GUI launcher):

```powershell
.\vodka.exe prepare-shaders 'F:\Games\Xbox Series Title' --pipelines
```

Choose **Settings → Advanced → Shader preparation**. **Full** is the launcher default. **Balanced** prepares compute shaders and graphics shaders used in previous draws. **Fast** translates shaders without preparing pipelines. On the command line, use `--prepare-mode full`, `--prepare-mode balanced` or `--prepare-mode fast`. The CLI defaults to Fast. The existing `--pipelines` flag selects Full and cannot be combined with `--prepare-mode`.

## Diagnosing long frames

For a repeatable GPU crash, enable **Settings → Advanced → GPU crash diagnostics** before launching again. This adds diagnostic overhead. Turn it off after collecting the log. After a graphics failure the launcher records lighter details by itself (`LARP_D3D12_DRED=hw`) until three runs have ended cleanly; **Crash details after a graphics failure** in the same place turns that off. Command-line users can set `LARP_D3D12_DRED=hw` for hardware breadcrumbs on supported devices. A value you set yourself always wins over both launcher settings.

Keep the shader cache when updating. Upgrading to v0.7.7 requires one shader rebuild. Future updates can reuse unchanged translations when your GPU profile and settings match the verified shader table. The first launch can take longer while Crown refreshes the pipeline manifest. It loads previously used pipelines and shadow casters while there is enough free RAM and Windows commit space.

The log reports frame intervals of 65 ms or more after startup. Search for `hitch: frame interval` and `DLSS frame generation: paused`. Times are in milliseconds. The preparation, wait and presentation counters can overlap, so adding them can overstate the delay.

Each hitch report shows the time and volume of data copied from the game's memory during preparation (`copies_ms`, `copies_mb`). `copyback_ms` measures time spent comparing and copying results back, and `copyback_mb` counts the data that changed. Both pairs measure activity between consecutive presents. Worker activity can cross frame boundaries, so compare several reports from the same view before attributing a slowdown to copying or streaming.

Optional environment variables for troubleshooting are listed below. Restart the game after changing one.

| Variable | Effect |
| --- | --- |
| `LARP_HITCH_MS=100` | Log frames of 100 ms or longer. Set to `0` to disable these reports. |
| `LARP_LOG_HITCH_DETAIL=1` | Add a `submission detail for long frame` line to each hitch report. The three parts of `prep_ms` cover initial uploads and write tracking (`prep_setup_ms`), list refreshes and snapshots (`prep_refresh_ms`), then remaining uploads and finalization (`prep_send_ms`). The `send_*_ms` values split `prep_send_ms` into tile mappings (`tiles`), streamed mips (`mips`), texture uploads and views (`textures`), locked buffer objects (`objects`), geometry (`pieces`), buffer uploads (`buffers`), copy queue submission (`copy_queue`), GPU-side copies (`card`) and the upload signal with command list closes (`close`). `submit_lock_ms` measures acquiring the submission lock. `async_submit_ms` covers CPU work after preparation through the asynchronous queue call. `sync_submit_ms` and `relay_wait_ms` separate synchronous CPU time from relay waits. The top relay reason ranks accumulated time. Work can overlap and cross frame boundaries. |
| `LARP_DSTORAGE_SHIELD=0` | Turn off the temporary priority boost for urgent storage reads. |
| `LARP_DSTORAGE_BARRIER_PRIO=0` | Turn off FIFO realtime texture-ring draining and immediate polled synchronous packfile reads. |
| `LARP_SNAPSHOT_SCATTER=0` | Copy shader data snapshots one at a time instead of filling a batch with a GPU shader. |
| `LARP_SNAPSHOT_WIPE=0` | When snapshots are copied individually, clear the padding for each one separately. This has no effect on batches filled by a GPU shader. |
| `LARP_RESET_TARGET_VIEWS=0` | Skip cleanup of unused standalone render target views after a reset. This can keep more video memory in use. |
| `LARP_PLACE_VALUES=0` | Disable an optimization that lets some Radeon compute shaders reuse calculations across branches. Changing this setting can make Crown prepare shaders and pipelines again. |
| `LARP_HELPER_AT_ENTRY` | Set to `0` to disable the early helper-lane check used by five pixel shaders on native RDNA 3 drivers. Changing this setting can make Crown prepare shaders and pipelines again. |
| `LARP_SCRIPT_GUARD=0` | Disable recovery from two known script crashes on game version 1.0.2.1. Use this only to reproduce a crash. |
| `LARP_RR_SPECULAR_MOTION=0` | Stop generating motion vectors for reflections when DLSS Ray Reconstruction is active. |
| `LARP_STREAM_SPEED_RULE` | Experimental. At driving speed, `title` (default) keeps the game's limit on texture upgrades, `soft` relaxes it when memory and the loading queue have room, and `off` removes it. |
| `LARP_STREAM_SCORE=1` | Log how long texture updates take and how long detail is held back. Search for `stream score`. |
| `LARP_RR_CHECK=1` | Log missing or delayed inputs to DLSS Ray Reconstruction and whether reflection motion vectors are in use. Search for `RR check`. |
| `LARP_MESH_DRAIN` | To diagnose GPU hangs, set this to a comma-separated list of 16-digit hexadecimal mesh shader hashes or `all`. This adds waits before selected mesh draws and can slow the game. |
| `LARP_HOST_RAM_FLOOR_MB=768` | Skip new optional GPU copies when free system memory drops below 768 MiB. Off by default. Host copies may take more memory and run slower. |
| `LARP_THIN_PRIORITY=normal` | Restore the previous translator thread priority and Windows power policy. |
| `LARP_THIN_PRIORITY=normal-unthrottled` | Keep translator threads at normal priority while requesting the same Windows power policy as the default demand mode. Use this to test priority inheritance separately from power throttling. |
| `LARP_REFLEX_CPU_SLEEP=always` | Let Reflex delay every game tick when it runs directly through the NVIDIA driver. By default (`auto`), Crown skips that delay and pauses the driver's low latency mode while the processor limits the frame rate and the driver reports idle GPU time, and restores both when the GPU becomes the limit or the driver gives no report. `never` also skips it when the GPU is the limit. Frame generation keeps the delay in every mode. Has no effect when Reflex runs through Streamline. See [which Reflex setting applies](#which-reflex-setting-applies). |
| `LARP_BG_ECORES=0` | Disable background efficiency-core placement on hybrid CPUs. |
| `LARP_ADAPTIVE_MIP_LIMITS=1` | Experimental. Allow up to four times as many texture requests per frame after two slow frames. Keeps the game's page budget and returns to normal under RAM or VRAM pressure. Off by default. |
| `LARP_IN_WORLD_PIPELINE_WORKERS=2` | Limit pipeline workers after startup to two, capped by the startup worker count. |
| `LARP_D3D12_BG_MODE=no-work` | For [NVIDIA crash #1176](https://github.com/skuza-oss/vodka/issues/1176) on Windows with Developer Mode already enabled, set this before starting the launcher. After startup pipelines drain, look for `D3D12 background processing mode applied` in the log. This stops new D3D12 background shader recompiles and may reduce performance. Remove the variable and restart the launcher to undo it. |
| `LARP_LAZY_PIPELINES=1` | Skip replay of the full pipeline list. Compute, bake, cull and previously used graphics pipelines still load at startup. Leave Lazy Pipeline Compilation off for the smoothest first visit to a scene. |
| `LARP_PIPELINE_BANNER=startup` | Show compilation progress only during startup. The launcher's hide option still takes precedence. |
| `LARP_KEEP_GRAPHICS_PIPELINES=base` | Keep extra base pipelines in RAM. `all` adds quad variants. Both can increase startup time and memory use. Extra retention stops below 4 GiB of physical or commit headroom. Leave unset for selective preloading. |
| `LARP_RR_HOLD_FRAMES=0` | Do not repeat the last Ray Reconstruction picture when a frame misses its inputs. The number is the most upscaling passes in a row that may repeat it, `0` to `60` (default `8`). Whatever the number, a picture is never repeated later than two shown frames after it was made. |
| `LARP_RR_IN_ORDER=0` | With raw reflections: record Ray Reconstruction where the game asks for it instead of behind the frame's reflections. For troubleshooting only. |
| `LARP_RR_PREWARM_SR=0` | Skip early creation of the fallback upscaler on high-memory GPUs. |
| `LARP_RR_RAW=1` | Raw reflections: the game traces reflections at the full render size and hands them on unfiltered, and DLSS Ray Reconstruction cleans them. Sharper, fuller reflections, most of all on water and glass, at the cost of some FPS and VRAM. Off by default. Needs an RTX card, DLSS and Ray Reconstruction turned on at the start (`LARP_RR=1` or the setting); both stay on while raw reflections run. If a raw pass keeps failing, the game goes back to its own filters for the rest of the run, and DLSS and Ray Reconstruction can be changed again. It keeps tracing at the full render size until you quit, so most of the FPS cost stays until then. Some pipelines are prepared at the next start after a change. Same as **Raw reflections** in F10 and the launcher. While set, the variable wins, but the Windows launcher clears it. |
| `LARP_ANISO_16=0` | Use the game's own anisotropic filtering instead of 16x, which is on by default. Some pipelines are prepared again at the next start after a change. Same as **16x anisotropic filtering** in F10 and the launcher. While set, the variable wins, but the Windows launcher clears it. |
| `LARP_FULL_REFLECTIONS=1` | Trace reflections at full detail at every quality level, as the game's own Ultra level does. Off by default. Costs some FPS. Does not rebuild shaders. Same as **Full-detail reflections** in F10 and the launcher. While set, the variable wins, but the Windows launcher clears it. |
| `LARP_SECONDARY_MIP_BIAS=soft` | Softer textures with upscaling, for less shimmer on fine patterns such as metal grating and fabric. The default, `sharp`, uses the sharpness the game sets for its upscaler. `off` ignores it, which looks blurrier. Does not rebuild shaders. Same as **Texture sharpness** in F10 and the launcher. While set, the variable wins, but the Windows launcher clears it. |
| `LARP_DLSS_KEEP_SR=1` | Keep Super Resolution resident alongside Ray Reconstruction on all GPUs. By default, idle Super Resolution is released after 3 s of clean Ray Reconstruction to avoid duplicate VRAM use, with a bounded 60 s to 10 min hold backoff if the game alternates rapidly (shortened under severe VRAM pressure). Set `=0` to always release on any GPU. |

### Which Reflex setting applies

Before each game tick, the first rule that matches decides whether Reflex may delay it. Frame markers continue whenever Reflex is on.

1. **Reflex is off:** there is no delay and there are no markers. DLSS Frame Generation turns Reflex on when it is set to off. XeSS Frame Generation pauses Reflex unless `LARP_REFLEX_WITH_XEFG=1` is set.
2. **Reflex runs through Streamline:** the log shows `Reflex: through Streamline`. `LARP_REFLEX_CPU_SLEEP` has no effect.
   1. `LARP_SL_REFLEX_SLEEP=1` always allows the delay and `LARP_SL_REFLEX_SLEEP=0` always skips it.
   2. A frame limit set by `LARP_SL_REFLEX_LIMIT` keeps the delay.
   3. The delay is skipped while DLSS Frame Generation runs with MFG Unlocker or DLSS INT8. It stays on in all other cases, including native DLSS Frame Generation.
3. **Reflex runs directly through the NVIDIA driver:** frame generation that is requested or running keeps the delay, whatever `LARP_REFLEX_CPU_SLEEP` says. Otherwise `always`, `never` or `auto` decides. `LARP_SL_REFLEX_SLEEP` and `LARP_SL_REFLEX_LIMIT` have no effect.

Scheduling, pipeline retention and long-frame diagnostics incorporate work from [recompdev/Tequila v0.1.0](https://github.com/recompdev/tequila/tree/b1bafc74a939a183e36f98b175cb277c15a50b1f) under the GNU GPL.

## Building Crown

> **Status:** this continuation checkout ships the precompiled Windows binaries, the publisher runtimes and the Linux wrapper scripts. On 2026-12-27 the published Vodka Continued source was ported in (core app `apps/larp`, six shared crates, build/evidence scripts, Linux build scripts, guides — GPL-3.0-or-later, see CHANGELOG); seven internal crates and Vodka Continued's launcher source are not published anywhere, so a from-source core build is not possible yet. Remaining restore work is tracked in docs/DEVELOPING.md.

Until the build pipeline is restored, you can still:

- Refresh or repair the publisher runtimes (each file SHA-256 + Authenticode verified) from PowerShell:

  ```powershell
  .\scripts\get-runtimes.ps1
  ```

- Build the experimental Crown launcher scaffold (low-memory Tauri shell, crown.exe-first core detection): see [launcher/README.md](launcher/README.md).

- Run the offline Linux wrapper tests:

  ```bash
  bash linux/tests/launcher.sh
  ```

- Keep `shader-replace` beside the core executable when moving a build, and keep it version-matched to the core — see [shader-replace/README.md](shader-replace/README.md). You can also point `LARP_SHADER_REPLACE` to an existing compiled shader folder.

## License and credits

Crown is licensed under **GPL-3.0-or-later**. Third-party source retains its upstream notices. Publish each binary release alongside equivalent access to the complete corresponding source for that exact build at no additional charge, including its build scripts, shader sources, and launcher sources when applicable. See [LICENSE](LICENSE) and [GPLv3 section 6](https://www.gnu.org/licenses/gpl-3.0.html#section6). Crown continues the upstream VODKA work under the same GPL-3.0-or-later terms; see docs/DEVELOPING.md for the current source/build status of this checkout.

- **VIctory**, by Marvisak and contributors, provides the original Xbox Series compatibility layer. [VIctory](https://github.com/Marvisak/VIctory).
- **XCL**, by ivall and contributors, served as a reference for title behavior. The resulting fixes were written in VIctory's code. [XCL](https://github.com/ivall/xcl).
- **[@frizzynero](https://github.com/nerofrizzy)** (GitHub nerofrizzy) contributed the ideas and implementation behind the shader cache write fallback and opt-in sun-shadow tile packing adapted from [Whiskey v0.1.1](https://github.com/nerofrizzy/Whiskey/releases/tag/v0.1.1).
- **[oVolkra](https://github.com/skuza-oss/vodka/pull/991)** corrected the layout of 3D texture mip levels across depth blocks in Crown and [LarpCity](https://github.com/larpcity/larp/pull/4123).
- **[wh0am-i](https://github.com/skuza-oss/vodka/pull/1314)** contributed the design for retaining warm pipeline lists across configurations.
- **[borxR](https://github.com/skuza-oss/vodka/pull/1324)** contributed save read size checks.
- **[YCX81](https://github.com/skuza-oss/vodka/pull/1327)** contributed launcher diagnostics for fatal missing imports.
- **[CreativeNa](https://github.com/skuza-oss/vodka/issues/1323)** reported a compiler compatibility problem in two replacement shaders.
- **[VGLALALA](https://github.com/VGLALALA/vodka-rdna/pull/63)** identified five pixel shaders for the optional Radeon discard workaround.
- **[joshdude/PengVIn](https://git.gtahub.st/joshdude/PengVIn)** (GPL-3.0-or-later) provided the basis for Linux PCIe and Resizable BAR diagnostics, log search that ignores ANSI escape sequences, and the sharded texture layout cache.
- **[larp-more-better](https://github.com/larp-more-better/larp-more-better)** (GPL-3.0-or-later): **EmanuelErnesto** provided single-pass mip-0 detiling and direct plain-file DirectStorage reads (larp-more-better PR #219). Crown also adapted v0.6.3's small-buffer packing, streaming category floors and graphics presets (the latter also from recompdev/tequila v0.3.0, `49973e7`). Later ports include resource cleanup, frame timing and descriptor waits from v0.8.0.
- **[larpalpatin/LarpCeption](https://github.com/larpalpatin/LarpCeption)** v2 (REA's `super4-gpu-only`, `35bfab6`, GPL-3.0-or-later) originated dynamic LPT scheduling with ready-phase hoisting, the lighting splits and the phase 11 scene/water/SSR split. Crown adapted this work via **[cuddlyblanket/larp-frontier](https://git.gtahub.st/cuddlyblanket/larp-frontier)** and larp-more-better. See [Frontier's credits](https://git.gtahub.st/cuddlyblanket/larp-frontier/src/commit/2d1a38811dfb9806b04db75a51a4eaf5ba389fcc/CREDITS.md).
- **[mythical](https://git.gtahub.st/cuddlyblanket/larp-frontier/commit/96e6ddc141e05df91d8282e8d45e2327834d3d66)** wrote the screen-space reflection ray pre-pass and idle LDS read rules in larpcity/larp #4059 (GPL-3.0-or-later). Crown adapted the rules in `whole.rs` and `idle_lds_reads.rs` via Frontier, SousaTrashBin/larp (`959b4f0`) and [VGLALALA/vodka-rdna #39](https://github.com/VGLALALA/vodka-rdna/pull/39).
- **[MrEikka/jaxe](https://git.gtahub.st/MrEikka/jaxe)** provided the XeSS frame generation port's source (`crates/jaxe-gpu/src/xefg.rs`, GPL-3.0), cube range checks via ByBogdy and half-float rounding and tests (`735b23a27d`, ported by @notgoodatstocks in #4879).
- **[ka1qux/Clancy](https://github.com/ka1qux/clancy-larp)** provided the translation manifest framework, per-profile output digests and script frame layout. **LinkoArts** contributed the entity search recovery used by the script guard.
- **[megafist-dragon](https://github.com/skuza-oss/vodka/pull/468)** contributed local shadow rules via recompdev/tequila. [Frontier credits affluentlizard](https://git.gtahub.st/cuddlyblanket/larp-frontier/commit/d46b4937e5addbca2390cfe41917d8e7376a2a9c) for its related plain-visibility shadow atlas fix. Crown packs visibility and class together and uses the filter normalization from [Zedjones](https://github.com/skuza-oss/vodka/pull/4057).
- **[iws322112](https://github.com/larpcity/larp/pull/183)** contributed the facial animation shader adapted via lucasreis1 and vodka-rdna #51.
- **[geektechniquestudios](https://github.com/larpcity/larp/pull/2998)** developed the fog tile bounds fix, ported to Crown by **[rinsrevenge](https://github.com/skuza-oss/vodka/pull/404)**.
- **Darner**, by TrustNo1 and contributors, provided mouse and keyboard bindings, 1:1 mouse look, map and menu hooks, and post-processing shader/hook strips (`depth_of_field`, `vignette`, `aim_vignette`, `dark_edges`, originally by way of VIda and ZiZc3's VI-Patch) ported from `v2026.12.04.01`. Darner also provided the benchmark baseline. [Darner](https://git.gtahub.st/TrustNo1/Darner).
- **larp (CNF build)** and its contributors provided the direct source base for this fork. Upstream author [roystonfernz21](https://github.com/roystonfernz21).
- **Community Enhanced larp** (`gamingwithhomie/larp`) and its contributors provided several ported correctness, stability, performance, and screen-effect toggles (save recovery, indirect-record validation, BC7 dictionary decoding, GPU buffer sync/readback, `Wait32BitValueX` mask, Chapter 1 hang fix, upload deduplication, VRAM/RT/query optimizations, and PR #591 screen-effect wiring). [gamingwithhomie/larp](https://github.com/gamingwithhomie/larp).
- **VI-Ultrawide**, by outcome, provides ultrawide and any-resolution support with a scaled HUD (v0.1.9, built in as `crates/larp-ultrawide`). [outcome/VI-Ultrawide](https://github.com/outcome/VI-Ultrawide).
- **Universal MFG-Unlocker** (`dashdogy/MFG-Unlocker`), downloaded on demand with pinned SHA-256 verification by the launcher and `scripts/get-runtimes.ps1`, unlocks native Streamline DLSS Frame Generation on RTX 20/30/40 GPUs. [dashdogy/MFG-Unlocker](https://github.com/dashdogy/MFG-Unlocker).
- **OceanDrive**, by SpaYco and contributors (GPL-3.0), provided async depth-tested geometry / depth-only / shadow / quad-mask PSO compilation, slow PSO stall diagnostics, Series S native TAAU upscaler fallback, and automatic NVIDIA shader-heap profile setup. [OceanDrive](https://oceanport.site/SpaYco/OceanDrive).
- **Upstream `larpcity/larp`** contributors (GPL-3.0-or-later) provided dozens of ported CPU/GPU/DXR/shader/correctness improvements integrated across `v0.3.0`–`v0.4.0` (including `#930`, `#1017`, `#1092`, `#1127`, `#1140`, `#1400`, `#1403`, `#1418`, `#1432`, `#1436`, `#1437`, `#1444`, `#1447`, `#1459`, `#1465`, `#1477`, `#1526`, `#1549`, `#1585`, `#1640`, `#1679`, `#1684`, `#1700`, `#1712`, `#1713`, `#1716`, `#1717`, `#1719`, `#1735`, `#1755`, `#1769`, `#1774`, `#1818`, `#1820`, `#1837`, `#1860`, `#1864`, `#1874`, `#1965`, `#2458`, `#3096`, `#3121`, `#3145`, `#3251`, `#3531`). [larpcity/larp](https://github.com/larpcity/larp).
- **GIMZZY** (`GimzzyLarpSrcV3.0.0`, GPL-3.0-or-later) provided the audio crackling fix suite (MMCSS `"Pro Audio"` + `THREAD_PRIORITY_TIME_CRITICAL`, x86_64 MXCSR FTZ+DAZ denormal flushing, 60 ms XMA decoded-ahead lead buffer, pooled XMA/Opus buffers, non-blocking refill, 50 ms dry-hold), RAM/VRAM leak & settle-hitch cures (`drivercache` NVIDIA DXCache working-set trimmer, `sweepfree`, `cardwait`, placed-view shape ring & descriptor normalization), GPU overlap/RT improvements (`sendprep`, `placeline`, `LARP_RT_FAST_TRACE`), and `larp-shader` passes (`meshexact`, `interphigh`, `f16native`).
- **DropItLikeItsHot** (DILIH, `RicerBoy/DropItLikeItsHot`, GPL-3.0-or-later) provided `LARP_FILLED_LEVELS` (`#764`) and `DILIH_CULL_FIRST` (`cullwatch`), ported as `cullfirst` (`LARP_CULL_FIRST`) to wait for depth-pyramid and culling pipelines.
- **MiniXS** (`Androtim/MiniXS`, GPL-3.0-or-later) and **Boxon** (`CaullenOmdahl/Boxon`, GPL-3.0-or-later) provided the `descriptor::remake` / `with_host_or_pending` fixes (`#469`/`#471`) and 64-way address-striped `watch.rs` + 4 KiB dirty tracking + 2 MiB `cold_skip` + hybrid `frame.rs` spin-sleep + dynamic MMCSS `"Games"` worker boost (`MiniXS #482`).

---

## Crown launcher — all added features (by kingscottish1)

> Everything below is the **Crown desktop launcher** (`launcher/`, built by `build-crown.bat`) and its bundled content, added on top of the Crown core described above. Built low-footprint first — RTX 3060 + a single 16 GB stick — with every dial in your hands.

### Download & build — one ZIP, double-click

- Fresh ZIP → unzip → double-click **`build-crown.bat`**. It auto-downloads anything missing from official sources only (Rust via rustup, Node.js LTS, WebView2, Visual Studio C++ Build Tools + Windows SDK), then builds `crown-launcher.exe` beside the repo. No manual installs, no git commands.

### Interface

- GTA sunset theme (neon pink / violet / cyan) over a live Matrix-rain backdrop
- Wavy pill buttons with travelling sheen + press depth; flowing tab pills; glowing switch toggles; futuristic dropdowns
- Tabs keep everything sorted: **Launcher · Graphics · Performance · Advanced · Mods · Saves · System**
- **Hover help on every control** — a plain-English line explains each dial before you touch it
- Draw distance / traffic / crowd are drag **sliders** with live % readouts (leftmost = core default)
- **Big-readable text** — larger labels & hints, brighter muted text, roomier cards/controls, unit-labelled dials (FPS cap in frames/sec, resolution example, % scales, MB RAM floor)
- **Presets say what they set:** applying a preset / quick profile / saved profile **flashes every dial it changed**, and the Active line tracks the mix's origin — edit anything afterwards and it flips to **Custom (edited from …)**
- **Launch summary bar:** next-launch preset · resolution · upscaler · frame generation · rough VRAM estimate range, plus what applies at launch vs live in F10 — updates on every change
- **Safer profile flow:** inline confirmation by the name field (empty name focuses the field), delete asks twice with the profile name shown — plus a 20-second **Undo**
- **Keyboard & small windows:** strong focus rings, Tab through everything, ←/→ switch tabs and ride sliders, Space toggles, single-column layout when narrow, reduced-motion respected
- **Home screen:** first-run lands on a big **▶ Play** button with the selected game and profile in plain sight, plus one-tap simple presets
- **Simple presets — Low · Balanced · Stable 30 FPS · Rescue:** plain names, each with a note saying exactly what it changes; applying any preset/profile shows a **before/after summary** (changed dials also flash pink) with **Undo**, and **Restore defaults** lives by the Launch buttons (your paths are kept)
- **System at a glance:** big status tiles (setup ready?, errors/hitches in log, next-launch setup, free RAM) before the technical log, which expands on demand; every scanner ⚠ now prints the **likely cause + safe next step** (also inside Copy error report)
- **Performance check:** guided 60-second test (launch → your usual spot → Start) that records the core’s long-frame times from the log — count/min, average & worst — saved on-PC with vs-previous deltas, so a change’s effect is provable instead of vibes. Checks also record average VRAM, minimum free RAM and crash-class lines seen during the window
- **Benchmark route test-and-tune loop (System):** save one fixed route (starting spot, drive/traversal, duration 30–120s) — the first completed run becomes the **baseline** with its exact settings snapshot. Change **exactly one dial** (“Check my one change” names the diff vs baseline and warns if it's more than one), re-run the identical route, and get a plain-language verdict per axis (“Loading improved by ~8s; FPS unchanged”, “More frame spikes”, “This change caused instability”) — never a single opaque score. Runs record average FPS when the core logs it, spike count/min + average/worst/p95 frame times, launch-to-first-frames loading time (via **Launch & time loading**), VRAM/RAM extremes, enabled mods and crash outcome; any clean run can be saved as a **best-known profile** in one click. Crown can't drive for you — you park at the start spot and drive hands-on, which is exactly what makes the comparison honest
- **Automatic crash recovery:** every settings change (preset, profile, loading mode, or a single dial) saves the previous settings first (`crown.pendingChange`); if the next launch crashes, a **Restore previous settings** bar appears by Launch — even after restarting Crown — with separate **Restore previous mods** and **Keep the change** options. Clean exits promote the launched settings to last-known-good
- **Mod combination tester (Mods tab):** guided 1-2-3 — **base game** (all mods off) → **selected mod alone** → **all mods together** — each step launches and records clean/crashed with a plain verdict (single-mod culprit vs combination conflict vs not-mods-at-all), and **Restore my previous mod setup** puts the exact pre-test setup + No-mods switch back
- **Crash & stutter investigation mode (System):** for “crashes when driving fast” — press **Ctrl+Shift+M** in game (global hotkey, stays live during play) the moment a hitch/problem happens, or use the marker button. A rolling telemetry tape (sampled every 3s while playing: FPS/frame spikes, VRAM, free RAM, committed memory, disk space) plus your markers is **preserved with the crash report** when the game closes unexpectedly, and survives Crown restarts. The focused report shows the last event, the 30s of tape and log lines just before it, a first-third vs last-third memory trend (rising VRAM/committed or falling free RAM), and one **safe next test** to run — suggestions are hypotheses to test, never claimed causes. Copyable for chat reports
- **Normal vs fast driving, labelled:** benchmark runs now carry a Drive-test label (Normal / Fast / Free); the investigation card compares your latest completed normal-speed run against your latest fast run on the same route (FPS, spikes/min, worst frame, VRAM, crash counts) and calls out fast-only patterns
- **Loading milestones, honestly labelled:** “first frames” remains the automatic proxy (core rendering — explicitly **not** fully loaded) and is now always named as such; optional manual markers **🌍 World visible** and **🎮 Playable now** timestamp when you actually see the world / can play, stored and reported as three separate numbers
- **FPS ≠ Fast Loading:** Home separates **⚡ FPS/visuals** (Low · Balanced · Quality) from **💾 Fast loading** (Title default · Fast streaming · Preloaded) — loading modes touch only streaming/memory/preload dials, with the RAM cost stated up front; neither axis silently assumes the other
- **SSD check + pre-launch health check:** if the game sits on a hard drive you get a plain warning (moving to an SSD is usually the biggest loading fix — Crown never moves your files). The health check (Settings → Game) covers disk space, game files, storage type, enabled mods, free RAM and whether the game is already running, offering Repair runtimes only when folders are actually missing
- **Mod testing:** one-click **launch without mods** test plus a newest-first .asi list (recent additions badged) with reversible Enable/Disable toggles — disabling renames to `.asi.disabled`, nothing is deleted; re-enable one at a time to find a conflict
- **Crash summary + kept reports:** a short last-crash card (first problem, counts, safe next steps) with the full log one click away; the last crash report is kept across restarts
- **Recovery:** every preset/profile change snapshots your settings to disk first — **Undo** works even after restarting Crown, and **Restore defaults** lives by Launch (paths kept). Stable 30 FPS (fast-driving troubleshooting) starts conservative with verified dials only and explains each one
- Closes to the **tray**; **F10** brings it back and can stop the game — near-zero background footprint

### Presets & quick profiles

- Console presets: Potato · Low-RAM · RTX 3060 Low-VRAM · Series S · Series X · Smooth · Ultra · **PS5 Pro** (max-quality preset name riding Series X)
- One-tap quick profiles: **Max FPS · Performance · Stable driving** (anti-crash fast-travel setup) **· Balanced · Quality · Custom** — presets only pre-fill; every dial stays tweakable

### Launch & monitoring

- **Live run timer** on Launch (`Running MM:SS`, flips to `Last run MM:SS` on exit/crash — handy for reports)
- **Prepare shaders** with live timer + **progress bar** (real shader counts from the core log; cache-growth estimate between runs)
- Core output captured to `crown-last-run.log`; stray console windows auto-hidden (never killed)

### Settings — 149 dials, all in the UI, none in code

- Resolution/refresh, console mode, upscaler (DLSS/FSR/XeSS + render scale + sharpening), frame generation 2× (DLSS/FSR/XeSS — DLSS FG auto-falls back to FSR on GPUs that can't run it, e.g. RTX 3060, with a launch-status note), ray reconstruction & reflections, texture detail/sharpness/anisotropy
- Performance sliders plus frame batch pool / subrender / pipeline workers (source-verified core dials)
- Streaming safety: texture streaming speed rule, **RAM floor for GPU copies** (single-stick guard), DirectStorage cache size + min-free guard, adaptive mip limits
- Advanced drawer: colour, HDR, overlay themes/keys, worker counts, cache sizes, per-quality ini keys — applied at launch; **game files are never edited**

### Crown core branding

- Launches a same-folder copy renamed to **`crown.exe`** with display text patched VODKA → Crown, so **F9/F10 say Crown**; your stock `vodka.exe` is never modified
- The **F9 performance overlay and F10 settings menu wear the kingscottish Vice-sunset colours** by default — neon pink `#FF2E88` → violet `#8B3DFF` → cyan `#00E5FF`, matching this launcher and the mod menu (changeable under Settings → Display → Overlays)
- **F10 controls live mid-game, synced both ways:** draw/traffic/crowd density, frame generation with a ready generator, gamma, TAA, motion blur, DLSS preset, texture detail and quality levels apply instantly in F10 with **no restart**; only upscaler mode and render-scale type are next-launch (core pipelines build at startup). Crown imports every F10 change back into its own settings while you play (note in the System tab), so F10 choices stick and are never clobbered
- Same backup-first display patching for installed `.asi` mod menus (restorable from `.crown-backup`)

### The mod menu — kingscottish (in-game)

- Ships a **kingscottish theme** for the mod menu: neon sunset colours, banner logo replaced with the kingscottish banner, `kerosene.gg` site text hidden — installed automatically at launch (backup-first `settings.ini` swap)
- The binary banner-title slot is repacked to the 12-letter name **kingscottish** (byte-exact; neighbouring labels preserved). Internal config keys, paths and workshop URL stay untouched — renaming those would break the mod
- **Crown Places:** 1,414 real locations (homes, businesses, shops, restaurants, hotels…) merged data-only into the menu's table with backup — open the menu → Teleport → Locations
- Mods tab also has a clean **No mods** low-RAM mode and mod-folder status

### Crown Properties — buy businesses & houses

- **801 purchasable properties** from Crown Places (331 businesses · 216 shops · 160 food & drink · 94 homes) with deterministic prices ($60k–$8.3M by type and area)
- Registry cash starting at $1,000,000; **Buy / Sell (90% refund)** persisted in `crown-properties.json` beside the launcher
- In-game buy prompts + daily income via a ViceHook plugin is the roadmap (the 307-function ViceHook API was audited from the shipped DLL; full spec in this repo's git history)

### Saves — your old VODKA saves just work

- Auto-find scores candidate folders by actual save files, uses the richest one, and warns if an even richer folder exists; manual picker as fallback

### Problems scanner + Everything Log

- **Problems scanner** (System tab): every error/warning line from all logs extracted and colour-grouped, plus setup problems (missing core/game/runtimes, low disk, low RAM) — **and a performance doctor** that reads the core's own numbers from your last run (`commit_limit_mb`, `pc_ram_free_mb`, `pc_commit_free_mb`, `dlssfg_ms`, hitch count) and tells you the exact fix for low FPS. Auto-scans on startup and when the game exits
- **Copy error report**: setup problems + log errors + frontend errors + diagnostics in one paste
- **🛟 Rescue profile (low-FPS fix):** one click in the scanner card (or the Rescue quick-profile button) applies the single-stick survival mix — Low-RAM 1080p/30 base, DLSS render 2/3, **FSR frame generation 2×** (DLSS FG can't run on an RTX 3060), textures 2 levels down, draw 50% / traffic+crowd 35%, **mods off**, 2048 MB RAM floor, batch 32 / subrender 8 — with every changed dial flashing pink
- **Everything Log**: system, setup, saves, caches, settings and log tails in a single copy-paste report for the chat
- Diagnostics include **free-disk readouts** (core drive + system drive)

### Performance notes (16 GB single-stick PCs)

- Use **Stable driving** for fast travel; keep **~20 GB free on C:** for the pagefile (a bigger custom pagefile on C: is the free crash-fix); close heavy apps before launching
- RAM floor 2048 MB + Title-default texture streaming speed stop the thrash/crash spiral
- Full history in [`CHANGELOG.md`](CHANGELOG.md); plugin roadmap in git history

### Safety

- Crown never edits, moves or deletes game files. It writes only its own settings beside the exe, core data/cache folders, and backup-first edits inside the mods folder (locations merge, theme install, display-text patches — each restorable from `.crown-backup`)
- Runtime DLL installs are SHA-256 + Authenticode verified (`scripts/get-runtimes.ps1`)

**Socials:** [GitHub](https://github.com/kingscottish1) · [TikTok](https://www.tiktok.com/@kingscottish1live) · [Facebook](https://www.facebook.com/KingScottishWully/) — also linked in the launcher footer.
