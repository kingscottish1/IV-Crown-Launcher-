// Crown launcher — a deliberately small Tauri shell around the Crown core.
//
// The core ships today as `vodka.exe` (the old launcher hardcoded that name);
// this launcher prefers a future `crown.exe` and falls back to `vodka.exe`,
// so either binary works beside it today.
//
// Memory goals (RTX 3060 + 16 GB single-stick target machine):
// - No background workers, updaters, or telemetry. When idle this process
//   just waits on the UI event loop.
// - Only documented core levers are passed through: the `--console` profile
//   argument and the LARP_RESOLUTION / LARP_FRAME_RATE / LARP_FRAME_PACING
//   environment variables (see the main README). Frame generation has no
//   documented launcher env var yet, so the low-VRAM preset simply does not
//   enable it — enable it in-game (F10) only with VRAM headroom.

use serde::{Deserialize, Serialize};
use tauri::tray::{TrayIconBuilder, TrayIconEvent};
use tauri::{Emitter, Manager, WindowEvent};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};
use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::Mutex;

#[derive(Serialize, Deserialize, Clone)]
#[serde(default)]
struct Settings {
    game_path: String,
    core_override: String,
    /// "3060-low-vram" (default) | "series-s" | "series-x" | "custom"
    preset: String,
    /// e.g. "1920x1080"; empty = core default.
    resolution: String,
    /// e.g. "60"; empty = no cap set by the launcher.
    frame_rate: String,
    /// Smooth frame pacing (core default: on).
    frame_pacing: bool,
    /// LARP_NO_MODS=1: run without mods (less RAM/VRAM on weak PCs).
    no_mods: bool,
    /// Opt-in: raise the core process priority after launch (anti-stutter).
    high_priority: bool,
    // Graphics dials passed as documented core env vars at launch.
    // Empty = unset (core/settings.ini default applies).
    upscaler: String,
    frame_generation: String,
    frame_generator: String,
    texture_detail: String,
    texture_sharpness: String,
    sharpening: String,
    aniso: String,
    display_mode: String,
    ray_reconstruction: bool,
    raw_reflections: bool,
    full_reflections: bool,
    reflex: String,
    vsync: String,
    render_scale: String,
    draw_scale: String,
    traffic_density: String,
    crowd_density: String,
    perf_overlay: String,
    overlay_theme: String,
    saves_data_dir: String,
    frame_batch_pool: String,
    subrender_workers: String,
    pipeline_workers: String,
    panel_key: String,
    dlss_preset: String,
    ultrawide: bool,
    no_letterbox: bool,
    hdr: bool,
    async_compute: bool,
    prepare_mode: String,
    stream_speed: String,
    adaptive_mips: bool,
    log_hitches: bool,
    // LARP rendering extras (verified core env vars; empty = unset).
    rt_mode: String,
    color_filter: String,
    dlss_jitter: String,
    menu_scale: String,
    panel_scale: String,
    panel_position: String,
    overlay_opacity: String,
    hdr_paper_white: String,
    warp_reach: String,
    swapchain_buffers: String,
    present_max_inflight: String,
    reflex_cpu_sleep: String,
    sl_reflex_sleep: String,
    rr_preset: String,
    rr_hold_frames: String,
    keep_graphics_pipelines: String,
    in_world_workers: String,
    kept_mips_mb: String,
    dstorage_cache_gb: String,
    card_heap_mb: String,
    geometry_chunk_mb: String,
    host_ram_floor_mb: String,
    depth_of_field: bool,
    vignette: bool,
    aim_vignette: bool,
    dark_edges: bool,
    heat_haze: bool,
    rain_fix: bool,
    rr_specular_motion: bool,
    weather_fix: bool,
    first_person: bool,
    frame_warp_with_fg: bool,
    submit_ahead: bool,
    reflex_with_xefg: bool,
    rr_in_order: bool,
    no_tearing: bool,
    lazy_pipelines: bool,
    hide_pipeline_banner: bool,
    // Contributor leftovers + diagnostics (verified core env vars).
    thin_priority: String,
    pipeline_banner: String,
    dlss_keep_sr: String,
    d3d12_bg_mode: String,
    keep_min_free_mb: String,
    driver_cache_warm: bool,
    bg_ecores: bool,
    script_guard: bool,
    helper_at_entry: bool,
    filled_levels: bool,
    cull_first: bool,
    rt_fast_trace: bool,
    gpu_timing: bool,
    stream_score: bool,
    rr_check: bool,
    keep_drawn_pipelines: bool,
    keep_world_load: bool,
    quad_prewarm: bool,
    // settings.ini dials: written at launch (non-empty only), section in comment.
    ini_upscaler_mode: String,
    ini_taa: String,
    ini_motion_blur: String,
    ini_motion_blur_limit: String,
    ini_motion_blur_scale: String,
    ini_gamma: String,
    ini_menu_key: String,
    ini_first_person_fov: String,
    ini_frame_warp: String,
    ini_perf_alerts: String,
    ini_hdr_peak_brightness: String,
    ini_hdr_brightness: String,
    ini_hdr_black_level: String,
    directional_shadow_quality: String,
    global_illumination_quality: String,
    lighting_quality: String,
    local_shadow_quality: String,
    mirror_quality: String,
    particle_quality: String,
    reflection_quality: String,
    subsurface_scatter_quality: String,
    tessellation: String,
    volumetrics_quality: String,
    water_quality: String,
    alpha_transmission: String,
    bvh_quality: String,
    decal_quality: String,
    deepsurface_quality: String,
    directional_screen_space_shadow_quality: String,
    fur_display_quality: String,
    hair_simulation_quality: String,
    pom_quality: String,
    shadow_alpha_shadow_quality: String,
    shadow_alpha_tinted_shadows: String,
    shadow_grass_shadows: String,
    shadow_long_shadows: String,
    shadow_particle_shadows: String,
    shadow_soft_shadows: String,
    tree_quality: String,
    imposter_quality: String,
    volumetrics_lighting_quality: String,
    water_lighting_quality: String,
    water_simulation_quality: String,
    water_surface_wave_sim_quality: String,
    water_tessellation_quality: String,
    world_height_shadow_quality: String,
    timecycle_quality: String,
    texture_streaming_quality: String,
    water_reflection_res_x: String,
    water_reflection_res_y: String,
    /// UI-only: Matrix rain background on/off.
    matrix_rain: bool,
    patch_mod_branding: bool,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            game_path: String::new(),
            core_override: String::new(),
            preset: "3060-low-vram".to_string(),
            resolution: "1920x1080".to_string(),
            frame_rate: "60".to_string(),
            frame_pacing: true,
            no_mods: false,
            high_priority: false,
            upscaler: String::new(),
            frame_generation: String::new(),
            frame_generator: String::new(),
            texture_detail: String::new(),
            texture_sharpness: String::new(),
            sharpening: String::new(),
            aniso: String::new(),
            display_mode: String::new(),
            ray_reconstruction: false,
            raw_reflections: false,
            full_reflections: false,
            reflex: String::new(),
            vsync: String::new(),
            render_scale: String::new(),
            draw_scale: String::new(),
            traffic_density: String::new(),
            crowd_density: String::new(),
            perf_overlay: String::new(),
            overlay_theme: "kingscottish".to_string(),
            saves_data_dir: String::new(),
            frame_batch_pool: String::new(),
            subrender_workers: String::new(),
            pipeline_workers: String::new(),
            panel_key: String::new(),
            dlss_preset: String::new(),
            ultrawide: false,
            no_letterbox: false,
            hdr: false,
            async_compute: false,
            prepare_mode: "full".to_string(),
            stream_speed: String::new(),
            adaptive_mips: false,
            log_hitches: false,
            rt_mode: String::new(),
            color_filter: String::new(),
            dlss_jitter: String::new(),
            menu_scale: String::new(),
            panel_scale: String::new(),
            panel_position: String::new(),
            overlay_opacity: String::new(),
            hdr_paper_white: String::new(),
            warp_reach: String::new(),
            swapchain_buffers: String::new(),
            present_max_inflight: String::new(),
            reflex_cpu_sleep: String::new(),
            sl_reflex_sleep: String::new(),
            rr_preset: String::new(),
            rr_hold_frames: String::new(),
            keep_graphics_pipelines: String::new(),
            in_world_workers: String::new(),
            kept_mips_mb: String::new(),
            dstorage_cache_gb: String::new(),
            card_heap_mb: String::new(),
            geometry_chunk_mb: String::new(),
            host_ram_floor_mb: String::new(),
            depth_of_field: true,
            vignette: true,
            aim_vignette: true,
            dark_edges: true,
            heat_haze: true,
            rain_fix: true,
            rr_specular_motion: true,
            weather_fix: false,
            first_person: false,
            frame_warp_with_fg: false,
            submit_ahead: false,
            reflex_with_xefg: false,
            rr_in_order: false,
            no_tearing: false,
            lazy_pipelines: false,
            hide_pipeline_banner: false,
            thin_priority: String::new(),
            pipeline_banner: String::new(),
            dlss_keep_sr: String::new(),
            d3d12_bg_mode: String::new(),
            keep_min_free_mb: String::new(),
            driver_cache_warm: true,
            bg_ecores: true,
            script_guard: true,
            helper_at_entry: true,
            filled_levels: false,
            cull_first: false,
            rt_fast_trace: false,
            gpu_timing: false,
            stream_score: false,
            rr_check: false,
            keep_drawn_pipelines: false,
            keep_world_load: false,
            quad_prewarm: false,
            ini_upscaler_mode: String::new(),
            ini_taa: String::new(),
            ini_motion_blur: String::new(),
            ini_motion_blur_limit: String::new(),
            ini_motion_blur_scale: String::new(),
            ini_gamma: String::new(),
            ini_menu_key: String::new(),
            ini_first_person_fov: String::new(),
            ini_frame_warp: String::new(),
            ini_perf_alerts: String::new(),
            ini_hdr_peak_brightness: String::new(),
            ini_hdr_brightness: String::new(),
            ini_hdr_black_level: String::new(),
            directional_shadow_quality: String::new(),
            global_illumination_quality: String::new(),
            lighting_quality: String::new(),
            local_shadow_quality: String::new(),
            mirror_quality: String::new(),
            particle_quality: String::new(),
            reflection_quality: String::new(),
            subsurface_scatter_quality: String::new(),
            tessellation: String::new(),
            volumetrics_quality: String::new(),
            water_quality: String::new(),
            alpha_transmission: String::new(),
            bvh_quality: String::new(),
            decal_quality: String::new(),
            deepsurface_quality: String::new(),
            directional_screen_space_shadow_quality: String::new(),
            fur_display_quality: String::new(),
            hair_simulation_quality: String::new(),
            pom_quality: String::new(),
            shadow_alpha_shadow_quality: String::new(),
            shadow_alpha_tinted_shadows: String::new(),
            shadow_grass_shadows: String::new(),
            shadow_long_shadows: String::new(),
            shadow_particle_shadows: String::new(),
            shadow_soft_shadows: String::new(),
            tree_quality: String::new(),
            imposter_quality: String::new(),
            volumetrics_lighting_quality: String::new(),
            water_lighting_quality: String::new(),
            water_simulation_quality: String::new(),
            water_surface_wave_sim_quality: String::new(),
            water_tessellation_quality: String::new(),
            world_height_shadow_quality: String::new(),
            timecycle_quality: String::new(),
            texture_streaming_quality: String::new(),
            water_reflection_res_x: String::new(),
            water_reflection_res_y: String::new(),
            matrix_rain: true,
            patch_mod_branding: true,
        }
    }
}

#[derive(Serialize)]
struct CoreInfo {
    found: bool,
    path: String,
    name: String,
    /// True when the found core is the legacy-named vodka.exe.
    legacy: bool,
}

struct AppState {
    child_pid: Mutex<Option<u32>>,
}

/// settings.ini content captured at launch and after each F10 import,
/// plus a human note about the latest imported F10 change.
static F10_INI_SNAPSHOT: Mutex<Option<String>> = Mutex::new(None);
static F10_SYNC_NOTE: Mutex<String> = Mutex::new(String::new());

fn exe_dir() -> PathBuf {
    std::env::current_exe()
        .ok()
        .and_then(|p| p.parent().map(|d| d.to_path_buf()))
        .unwrap_or_else(|| PathBuf::from("."))
}

fn settings_path() -> PathBuf {
    exe_dir().join("crown-launcher.json")
}

fn log_path() -> PathBuf {
    exe_dir().join("crown-last-run.log")
}

/// First existing core candidate: explicit override, $CROWN_EXE, then
/// crown.exe before legacy vodka.exe beside the launcher / in cwd.
fn find_core(over: &str) -> Option<PathBuf> {
    let mut candidates: Vec<PathBuf> = Vec::new();
    let over = over.trim();
    if !over.is_empty() {
        candidates.push(PathBuf::from(over));
    }
    if let Ok(v) = std::env::var("CROWN_EXE") {
        if !v.trim().is_empty() {
            candidates.push(PathBuf::from(v.trim()));
        }
    }
    let dir = exe_dir();
    for name in ["crown.exe", "vodka.exe"] {
        candidates.push(dir.join(name));
        candidates.push(dir.join("..").join(name));
    }
    if let Ok(cwd) = std::env::current_dir() {
        for name in ["crown.exe", "vodka.exe"] {
            candidates.push(cwd.join(name));
        }
    }
    candidates.into_iter().find(|p| p.is_file())
}

/// Display-brand strings swapped in the patched core copy. Every
/// replacement is the same byte length as the original ("Vodka" and
/// "Crown" are both 5 letters), so all offsets/lengths inside the
/// binary stay valid. Lowercase identifiers (file names such as
/// vodka.log, module paths) are deliberately left untouched.
const BRAND_REPLACEMENTS: &[(&[u8], &[u8])] = &[
    (b"VODKA", b"CROWN"),
    (b"Vodka", b"Crown"),
    (b"vodka-launcher.exe", b"crown-launcher.exe"),
    (b"vodka-manifest-", b"crown-manifest-"),
    (b"vodka-win64.zip", b"crown-win64.zip"),
    (b"vodka.exe", b"crown.exe"),
    (b"vodka.pdb", b"crown.pdb"),
    (b"vodka build", b"crown build"),
    (b"vodka run", b"crown run"),
    (b"V\x00O\x00D\x00K\x00A\x00", b"C\x00R\x00O\x00W\x00N\x00"),
    (b"V\x00o\x00d\x00k\x00a\x00", b"C\x00r\x00o\x00w\x00n\x00"),
];

fn patch_fingerprint(bytes: &[u8]) -> String {
    // v2: broader (lowercase display-phrase) swaps than v1 -- the
    // version bump makes existing crown.exe copies get re-patched.
    format!("v2:{}:{:016x}", bytes.len(), fnv1a64(bytes))
}

fn fnv1a64(bytes: &[u8]) -> u64 {
    let mut hash: u64 = 0xcbf29ce484222325;
    for &b in bytes {
        hash ^= b as u64;
        hash = hash.wrapping_mul(0x100000001b3);
    }
    hash
}

fn replace_all_bytes(hay: &mut [u8], needle: &[u8], repl: &[u8]) -> usize {
    if needle.is_empty() || repl.len() != needle.len() || hay.len() < needle.len() {
        return 0;
    }
    let mut count = 0usize;
    let mut i = 0usize;
    while i + needle.len() <= hay.len() {
        if &hay[i..i + needle.len()] == needle {
            hay[i..i + needle.len()].copy_from_slice(repl);
            count += 1;
            i += needle.len();
        } else {
            i += 1;
        }
    }
    count
}

fn count_bytes(hay: &[u8], needle: &[u8]) -> usize {
    if needle.is_empty() || hay.len() < needle.len() {
        return 0;
    }
    let mut count = 0usize;
    let mut i = 0usize;
    while i + needle.len() <= hay.len() {
        if &hay[i..i + needle.len()] == needle {
            count += 1;
            i += needle.len();
        } else {
            i += 1;
        }
    }
    count
}

/// Brand words swapped inside .asi mods (any casing): mod menus
/// drawn by a mod itself carry the old name in the mod's own binary,
/// which the core patch cannot reach. Same-length swaps only.
const MOD_BRAND_REPLACEMENTS: &[(&[u8], &[u8])] = &[
    (b"VODKA", b"CROWN"),
    (b"Vodka", b"Crown"),
    (b"vodka", b"crown"),
    (b"V\x00O\x00D\x00K\x00A\x00", b"C\x00R\x00O\x00W\x00N\x00"),
    (b"V\x00o\x00d\x00k\x00a\x00", b"C\x00r\x00o\x00w\x00n\x00"),
    // Mod-menu title slot in Kerosene.asi: adjacent strings share one
    // 20-byte cluster; repacked so the 12-letter name + terminator
    // leaves the neighbouring "Active" label byte-identical.
    (b"Kerosene\x00\x00\x00\x00Active\x00\x00", b"kingscottish\x00Active\x00"),
];

fn collect_asi_files(dir: &Path, depth: usize, out: &mut Vec<PathBuf>) {
    if depth == 0 {
        return;
    }
    let entries = match fs::read_dir(dir) {
        Ok(e) => e,
        Err(_) => return,
    };
    for entry in entries.flatten() {
        let p = entry.path();
        if p.is_dir() {
            collect_asi_files(&p, depth - 1, out);
        } else if p
            .extension()
            .map(|e| e.eq_ignore_ascii_case("asi"))
            .unwrap_or(false)
        {
            out.push(p);
        }
    }
}

/// Rebrands mod menus: patches VODKA words to Crown inside .asi
/// files under the mods folder (depth 2), keeping the first-seen
/// original as `<name>.asi.crown-backup` beside it (restore by
/// renaming the backup back over the .asi). Already-patched files
/// contain no brand words, so repeat launches are no-ops. Returns a
/// report line per patched file.
const KINGSCOTTISH_THEME_INI: &str =
    include_str!("../../../mods/Kerosene/themes/kingscottish.ini");
const KINGSCOTTISH_LOGO_PNG: &[u8] =
    include_bytes!("../../../mods/Kerosene/themes/kingscottish-logo.png");

/// Installs the kingscottish mod-menu theme (banner logo + theme
/// name, kerosene.gg site text hidden) into the installed mods
/// folder and points its settings.ini at it. Backup-first like
/// patch_mod_branding; settings.ini belongs to the menu itself.
/// Returns a launch note only when something actually changed.
/// The .asi binary's internal "Kerosene" identifiers (config keys,
/// paths, workshop URL) deliberately stay byte-identical: renaming
/// those would break the mod, and the 8-char title slot cannot
/// safely hold the longer name in place.
fn ensure_kingscottish_theme(mods_dir: &Path) -> Vec<String> {
    let mut notes = Vec::new();
    let themes_dir = mods_dir.join("Kerosene").join("themes");
    if fs::create_dir_all(&themes_dir).is_ok() {
        let theme_path = themes_dir.join("kingscottish.ini");
        let logo_path = themes_dir.join("kingscottish-logo.png");
        if fs::read_to_string(&theme_path).unwrap_or_default() != KINGSCOTTISH_THEME_INI {
            if fs::write(&theme_path, KINGSCOTTISH_THEME_INI).is_ok() {
                notes.push("kingscottish mod-menu theme installed.".to_string());
            }
        }
        if fs::read(&logo_path).unwrap_or_default() != KINGSCOTTISH_LOGO_PNG {
            let _ = fs::write(&logo_path, KINGSCOTTISH_LOGO_PNG);
        }
    }
    let settings_path = mods_dir.join("Kerosene").join("settings.ini");
    if let Ok(text) = fs::read_to_string(&settings_path) {
        if !text.contains("theme_file=kingscottish.ini") {
            let backup = mods_dir.join("Kerosene").join("settings.ini.crown-backup");
            if !backup.exists() {
                let _ = fs::copy(&settings_path, &backup);
            }
            let mut out: Vec<String> = Vec::new();
            let mut replaced = false;
            for line in text.lines() {
                if line.starts_with("theme_file=") {
                    out.push("theme_file=kingscottish.ini".to_string());
                    replaced = true;
                } else {
                    out.push(line.to_string());
                }
            }
            if !replaced {
                out.push("theme_file=kingscottish.ini".to_string());
            }
            if fs::write(&settings_path, out.join("\n") + "\n").is_ok() {
                notes.push("Mod menu now uses the kingscottish theme.".to_string());
            }
        }
    }
    notes
}

fn patch_mod_branding(mods_dir: &Path) -> Vec<String> {
    let mut patched = Vec::new();
    if !mods_dir.is_dir() {
        return patched;
    }
    let mut files = Vec::new();
    collect_asi_files(mods_dir, 2, &mut files);
    for path in files {
        let bytes = match fs::read(&path) {
            Ok(b) => b,
            Err(_) => continue,
        };
        let mut swapped = bytes.clone();
        let mut count = 0usize;
        for (from, to) in MOD_BRAND_REPLACEMENTS {
            count += replace_all_bytes(&mut swapped, from, to);
        }
        if count == 0 {
            continue;
        }
        let backup = path.with_extension("asi.crown-backup");
        if !backup.exists() && fs::copy(&path, &backup).is_err() {
            continue;
        }
        let tmp = path.with_extension("asi.crown-tmp");
        if fs::write(&tmp, &swapped).is_err() {
            continue;
        }
        let _ = fs::remove_file(&path);
        if fs::rename(&tmp, &path).is_ok() {
            patched.push(format!("{} ({count} brand words)", path.display()));
        }
    }
    patched
}

/// Creates/refreshes `crown.exe` beside the stock `vodka.exe` with
/// the VODKA display words swapped to Crown (same byte lengths), so
/// the in-game F9/F10 overlays stop saying VODKA. The stock binary
/// is never modified -- delete crown.exe to go back to stock. A
/// marker file records the stock size+hash the copy was patched
/// from, so a replaced/updated vodka.exe gets re-patched. Any
/// failure falls back to launching the stock core.
fn patch_core_copy(stock: &Path, target: &Path) -> Result<(), String> {
    let bytes = fs::read(stock).map_err(|e| format!("read {}: {e}", stock.display()))?;
    let fingerprint = patch_fingerprint(&bytes);
    let marker = target.with_file_name("crown-core-patch.txt");
    if target.is_file() {
        if let Ok(m) = fs::read_to_string(&marker) {
            if m.trim() == fingerprint {
                return Ok(());
            }
        }
    }
    let mut patched = bytes;
    let mut replaced = 0usize;
    for (from, to) in BRAND_REPLACEMENTS {
        replaced += replace_all_bytes(&mut patched, from, to);
    }
    if replaced == 0 {
        return Err("no VODKA brand strings found in stock core".to_string());
    }
    let tmp = target.with_file_name("crown.exe.tmp");
    fs::write(&tmp, &patched).map_err(|e| format!("write {}: {e}", tmp.display()))?;
    let _ = fs::remove_file(target);
    fs::rename(&tmp, target).map_err(|e| format!("rename to {}: {e}", target.display()))?;
    fs::write(&marker, &fingerprint).map_err(|e| format!("write {}: {e}", marker.display()))?;
    Ok(())
}

/// Core to actually run: a branded crown.exe copy when using the
/// default beside-launcher core; the user's chosen binary untouched
/// when they set an override (or $CROWN_EXE).
fn ensure_branded_core(over: &str) -> Option<PathBuf> {
    let custom = !over.trim().is_empty()
        || std::env::var("CROWN_EXE")
            .map(|v| !v.trim().is_empty())
            .unwrap_or(false);
    if custom {
        return find_core(over);
    }
    let base = exe_dir();
    let stock = [base.join("vodka.exe"), base.join("..").join("vodka.exe")]
        .into_iter()
        .find(|p| p.is_file());
    match stock {
        Some(stock) => {
            let target = stock.with_file_name("crown.exe");
            match patch_core_copy(&stock, &target) {
                Ok(()) => Some(target),
                Err(_) => Some(stock),
            }
        }
        None => find_core(over),
    }
}

#[cfg(windows)]
fn hide_console(cmd: &mut Command) {
    use std::os::windows::process::CommandExt;
    const CREATE_NO_WINDOW: u32 = 0x0800_0000;
    cmd.creation_flags(CREATE_NO_WINDOW);
}

#[cfg(not(windows))]
fn hide_console(_cmd: &mut Command) {}

#[cfg(windows)]
type ConsoleHwnd = *mut std::ffi::c_void;

#[cfg(windows)]
fn console_window_ids() -> Vec<isize> {
    unsafe extern "system" fn collect(hwnd: ConsoleHwnd, lparam: isize) -> i32 {
        extern "system" {
            fn GetClassNameW(hwnd: ConsoleHwnd, buf: *mut u16, cap: i32) -> i32;
        }
        let mut buf = [0u16; 64];
        let n = GetClassNameW(hwnd, buf.as_mut_ptr(), buf.len() as i32);
        if n > 0 && String::from_utf16_lossy(&buf[..n as usize]) == "ConsoleWindowClass" {
            let ids = &mut *(lparam as *mut Vec<isize>);
            ids.push(hwnd as isize);
        }
        1
    }
    extern "system" {
        fn EnumWindows(
            cb: unsafe extern "system" fn(ConsoleHwnd, isize) -> i32,
            lparam: isize,
        ) -> i32;
    }
    let mut ids: Vec<isize> = Vec::new();
    unsafe {
        EnumWindows(collect, &mut ids as *mut Vec<isize> as isize);
    }
    ids
}

#[cfg(not(windows))]
fn console_window_ids() -> Vec<isize> {
    Vec::new()
}

#[cfg(windows)]
fn hide_new_console_windows(before: &[isize]) {
    extern "system" {
        fn IsWindowVisible(hwnd: ConsoleHwnd) -> i32;
        fn ShowWindow(hwnd: ConsoleHwnd, cmd: i32) -> i32;
    }
    for id in console_window_ids() {
        if before.contains(&id) {
            continue;
        }
        unsafe {
            if IsWindowVisible(id as ConsoleHwnd) != 0 {
                ShowWindow(id as ConsoleHwnd, 0);
            }
        }
    }
}

#[cfg(not(windows))]
fn hide_new_console_windows(_before: &[isize]) {}

/// Best-effort: the core launches the game itself, and that grandchild
/// can pop a classic console window even though Crown spawns the core
/// windowless with output redirected to the Crown log. Hide console
/// windows that appear shortly after spawn (never ones already open,
/// never killing anything — the game keeps running and its core log
/// stays in Crown's log view).
#[cfg(windows)]
fn schedule_console_hide(before: Vec<isize>) {
    std::thread::spawn(move || {
        for _ in 0..12 {
            std::thread::sleep(std::time::Duration::from_millis(500));
            hide_new_console_windows(&before);
        }
    });
}

#[cfg(not(windows))]
fn schedule_console_hide(_before: Vec<isize>) {}

#[tauri::command]
fn get_core_info(core_override: String) -> CoreInfo {
    match find_core(&core_override) {
        Some(path) => {
            let name = path
                .file_name()
                .map(|n| n.to_string_lossy().into_owned())
                .unwrap_or_default();
            CoreInfo {
                legacy: name.eq_ignore_ascii_case("vodka.exe"),
                path: path.to_string_lossy().into_owned(),
                name,
                found: true,
            }
        }
        None => CoreInfo {
            found: false,
            path: String::new(),
            name: String::new(),
            legacy: false,
        },
    }
}

#[tauri::command]
fn load_settings() -> Settings {
    fs::read_to_string(settings_path())
        .ok()
        .and_then(|text| serde_json::from_str(&text).ok())
        .unwrap_or_default()
}

#[tauri::command]
fn save_settings(settings: Settings) -> Result<(), String> {
    let text = serde_json::to_string_pretty(&settings)
        .map_err(|e| format!("settings serialise: {e}"))?;
    fs::write(settings_path(), text).map_err(|e| format!("settings write: {e}"))
}

fn resolve_game_file(settings: &Settings) -> Result<PathBuf, String> {
    let mut game = settings.game_path.trim().trim_matches('"').to_string();
    if game.is_empty() {
        if let Ok(v) = std::env::var("LARP_GAME_EXE") {
            game = v.trim().trim_matches('"').to_string();
        }
    }
    if game.is_empty() {
        return Err("Set the game executable path first (game_scarlett_master.exe).".into());
    }
    // Accept a folder too (the folder containing game_scarlett_master.exe).
    let game_path = Path::new(&game);
    let game_file = if game_path.is_dir() {
        game_path.join("game_scarlett_master.exe")
    } else {
        game_path.to_path_buf()
    };
    if !game_file.is_file() {
        return Err(format!(
            "Game executable not found: {}",
            game_file.display()
        ));
    }
    Ok(game_file)
}

fn apply_env(cmd: &mut Command, settings: &Settings, include_pacing: bool) {
    if !settings.resolution.trim().is_empty() {
        cmd.env("LARP_RESOLUTION", settings.resolution.trim());
    }
    if !settings.frame_rate.trim().is_empty() {
        cmd.env("LARP_FRAME_RATE", settings.frame_rate.trim());
    }
    if include_pacing && !settings.frame_pacing {
        cmd.env("LARP_FRAME_PACING", "0");
    }
    // Pin the documented data dir — the same computation the old VODKA
    // launcher used (LARP_DATA_DIR override, else beside-core data/,
    // else %LOCALAPPDATA%\larp\data) — so existing VODKA saves and
    // settings.ini live in exactly the folder Crown launches with.
    cmd.env("LARP_DATA_DIR", effective_data_dir(settings));
}

fn spawn_to_log(cmd: &mut Command, state: &AppState) -> Result<u32, String> {
    let existing = *state.child_pid.lock().unwrap_or_else(|e| e.into_inner());
    if let Some(pid) = existing {
        if pid_alive(pid) {
            return Err(format!(
                "A core process is already running (pid {pid}). Stop it first."
            ));
        }
    }
    let before_windows = console_window_ids();
    let out = fs::File::create(log_path()).map_err(|e| format!("log create: {e}"))?;
    let err = out.try_clone().map_err(|e| format!("log clone: {e}"))?;
    cmd.stdin(Stdio::null())
        .stdout(Stdio::from(out))
        .stderr(Stdio::from(err));
    hide_console(cmd);
    let child = cmd.spawn().map_err(|e| format!("spawn failed: {e}"))?;
    let pid = child.id();
    schedule_console_hide(before_windows);
    *state.child_pid.lock().unwrap_or_else(|e| e.into_inner()) = Some(pid);
    Ok(pid)
}

/// Core data dir (mirrors the documented locations: LARP_DATA_DIR
/// override, else beside-core `data/` in portable installs, else
/// %LOCALAPPDATA%\larp\data).
fn core_data_dir() -> PathBuf {
    if let Ok(v) = std::env::var("LARP_DATA_DIR") {
        if !v.trim().is_empty() {
            return PathBuf::from(v.trim());
        }
    }
    let core_dir = find_core("")
        .and_then(|p| p.parent().map(|d| d.to_path_buf()))
        .unwrap_or_else(exe_dir);
    let beside = core_dir.join("data");
    if beside.is_dir() {
        return beside;
    }
    match std::env::var("LOCALAPPDATA") {
        Ok(local) if !local.trim().is_empty() => {
            Path::new(local.trim()).join("larp").join("data")
        }
        _ => beside,
    }
}

/// settings.ini upsert: set `key = value` inside `[section]`,
/// preserving every other line. Creates body/section/key as needed.
fn ini_upsert(lines: &mut Vec<String>, section: &str, key: &str, value: &str) {
    let header = format!("[{section}]");
    let mut section_at: Option<usize> = None;
    for (i, line) in lines.iter().enumerate() {
        if line.trim().eq_ignore_ascii_case(&header) {
            section_at = Some(i);
            break;
        }
    }
    let Some(start) = section_at else {
        lines.push(header);
        lines.push(format!("{key} = {value}"));
        return;
    };
    let mut end = lines.len();
    for i in (start + 1)..lines.len() {
        let trimmed = lines[i].trim();
        if trimmed.starts_with('[') && trimmed.ends_with(']') {
            end = i;
            break;
        }
    }
    for i in (start + 1)..end {
        let trimmed = lines[i].trim();
        if let Some(eq) = trimmed.find('=') {
            if trimmed[..eq].trim().eq_ignore_ascii_case(key) {
                lines[i] = format!("{key} = {value}");
                return;
            }
        }
    }
    lines.insert(start + 1, format!("{key} = {value}"));
}

/// Write the settings.ini dials at launch. Only non-empty fields are
/// touched; everything else in the file is preserved, and a one-time
/// backup (settings.ini.crown-backup) is kept before the first write.
/// Best-effort: failures never block a launch.
fn apply_ini_settings(settings: &Settings) {
    let mut writes: Vec<(String, String, String)> = Vec::new();
    let mut put = |section: &'static str, key: &'static str, value: &String| {
        if !value.trim().is_empty() {
            writes.push((section.to_string(), key.to_string(), value.trim().to_string()));
        }
    };
    put("picture", "upscaler_mode", &settings.ini_upscaler_mode);
    put("picture", "taa", &settings.ini_taa);
    put("picture", "motion_blur", &settings.ini_motion_blur);
    put("picture", "motion_blur_limit", &settings.ini_motion_blur_limit);
    put("picture", "motion_blur_scale", &settings.ini_motion_blur_scale);
    put("picture", "gamma", &settings.ini_gamma);
    put("picture", "menu_key", &settings.ini_menu_key);
    put("picture", "first_person_fov", &settings.ini_first_person_fov);
    put("picture", "frame_warp", &settings.ini_frame_warp);
    put("picture", "perf_alerts", &settings.ini_perf_alerts);
    put("picture", "hdr_peak_brightness", &settings.ini_hdr_peak_brightness);
    put("picture", "hdr_brightness", &settings.ini_hdr_brightness);
    put("picture", "hdr_black_level", &settings.ini_hdr_black_level);
        put("graphics", "directional_shadow_quality", &settings.directional_shadow_quality);
    put("graphics", "global_illumination_quality", &settings.global_illumination_quality);
    put("graphics", "lighting_quality", &settings.lighting_quality);
    put("graphics", "local_shadow_quality", &settings.local_shadow_quality);
    put("graphics", "mirror_quality", &settings.mirror_quality);
    put("graphics", "particle_quality", &settings.particle_quality);
    put("graphics", "reflection_quality", &settings.reflection_quality);
    put("graphics", "subsurface_scatter_quality", &settings.subsurface_scatter_quality);
    put("graphics", "tessellation", &settings.tessellation);
    put("graphics", "volumetrics_quality", &settings.volumetrics_quality);
    put("graphics", "water_quality", &settings.water_quality);
    put("graphics", "alpha_transmission", &settings.alpha_transmission);
    put("graphics", "bvh_quality", &settings.bvh_quality);
    put("graphics", "decal_quality", &settings.decal_quality);
    put("graphics", "deepsurface_quality", &settings.deepsurface_quality);
    put("graphics", "directional_screen_space_shadow_quality", &settings.directional_screen_space_shadow_quality);
    put("graphics", "fur_display_quality", &settings.fur_display_quality);
    put("graphics", "hair_simulation_quality", &settings.hair_simulation_quality);
    put("graphics", "pom_quality", &settings.pom_quality);
    put("graphics", "shadow_alpha_shadow_quality", &settings.shadow_alpha_shadow_quality);
    put("graphics", "shadow_alpha_tinted_shadows", &settings.shadow_alpha_tinted_shadows);
    put("graphics", "shadow_grass_shadows", &settings.shadow_grass_shadows);
    put("graphics", "shadow_long_shadows", &settings.shadow_long_shadows);
    put("graphics", "shadow_particle_shadows", &settings.shadow_particle_shadows);
    put("graphics", "shadow_soft_shadows", &settings.shadow_soft_shadows);
    put("graphics", "tree_quality", &settings.tree_quality);
    put("graphics", "imposter_quality", &settings.imposter_quality);
    put("graphics", "volumetrics_lighting_quality", &settings.volumetrics_lighting_quality);
    put("graphics", "water_lighting_quality", &settings.water_lighting_quality);
    put("graphics", "water_simulation_quality", &settings.water_simulation_quality);
    put("graphics", "water_surface_wave_sim_quality", &settings.water_surface_wave_sim_quality);
    put("graphics", "water_tessellation_quality", &settings.water_tessellation_quality);
    put("graphics", "world_height_shadow_quality", &settings.world_height_shadow_quality);
    put("graphics", "timecycle_quality", &settings.timecycle_quality);
    put("graphics", "texture_streaming_quality", &settings.texture_streaming_quality);
    put("graphics", "water_reflection_res_x", &settings.water_reflection_res_x);
    put("graphics", "water_reflection_res_y", &settings.water_reflection_res_y);
    if writes.is_empty() {
        return;
    }
    let dir = effective_data_dir(settings);
    if fs::create_dir_all(&dir).is_err() {
        return;
    }
    let path = dir.join("settings.ini");
    if path.exists() {
        let backup = dir.join("settings.ini.crown-backup");
        if !backup.exists() {
            let _ = fs::copy(&path, &backup);
        }
    }
    let content = fs::read_to_string(&path).unwrap_or_default();
    let mut lines: Vec<String> = content.lines().map(|l| l.to_string()).collect();
    for (section, key, value) in writes {
        ini_upsert(&mut lines, &section, &key, &value);
    }
    let mut out = lines.join("\n");
    if !out.is_empty() {
        out.push('\n');
    }
    let _ = fs::write(&path, out);
}

/// Documented core env vars for the graphics dials (README env table /
/// Parse settings.ini into (section, key, value) triples, tolerating
/// `key = value` / `key=value`, comments and blank lines.
fn parse_ini_kv(text: &str) -> Vec<(String, String, String)> {
    let mut out = Vec::new();
    let mut section = String::new();
    for raw in text.trim_start_matches('\u{feff}').lines() {
        let line = raw.trim();
        if line.is_empty() || line.starts_with(';') || line.starts_with('#') {
            continue;
        }
        if line.starts_with('[') && line.ends_with(']') {
            section = line[1..line.len() - 1].trim().to_lowercase();
            continue;
        }
        if let Some((k, v)) = line.split_once('=') {
            out.push((
                section.clone(),
                k.trim().to_lowercase(),
                v.trim().trim_matches('"').to_string(),
            ));
        }
    }
    out
}

fn f10_set(field: &mut String, value: &str, changed: &mut Vec<String>, label: &str) {
    if field.as_str() != value {
        *field = value.to_string();
        changed.push(format!("{label}={value}"));
    }
}

/// F10 writes densities as fractions ("0.65") or percents ("65");
/// Crown dials are percents 0-150.
fn f10_density_percent(value: &str) -> Option<String> {
    let v: f64 = value.trim().parse().ok()?;
    let pct = if v <= 1.5 { v * 100.0 } else { v };
    Some(format!("{}", pct.round().clamp(0.0, 150.0) as i64))
}

/// Import F10-menu writes (settings.ini) into Crown settings so in-game
/// F10 choices stick instead of being clobbered by stale launcher
/// values (and launcher env pinning) on the next launch.
fn f10_import_into(settings: &mut Settings, kvs: &[(String, String, String)]) -> Vec<String> {
    let mut changed: Vec<String> = Vec::new();
    for (_section, key, value) in kvs {
        let v = value.trim();
        if v.is_empty() || v.chars().any(|c| c.is_whitespace()) {
            continue;
        }
        match key.as_str() {
            "upscaler_mode" => f10_set(&mut settings.ini_upscaler_mode, v, &mut changed, "upscaler_mode"),
            "taa" => f10_set(&mut settings.ini_taa, v, &mut changed, "taa"),
            "motion_blur" => f10_set(&mut settings.ini_motion_blur, v, &mut changed, "motion_blur"),
            "motion_blur_limit" => f10_set(&mut settings.ini_motion_blur_limit, v, &mut changed, "motion_blur_limit"),
            "motion_blur_scale" => f10_set(&mut settings.ini_motion_blur_scale, v, &mut changed, "motion_blur_scale"),
            "gamma" => f10_set(&mut settings.ini_gamma, v, &mut changed, "gamma"),
            "menu_key" => f10_set(&mut settings.ini_menu_key, v, &mut changed, "menu_key"),
            "first_person_fov" => f10_set(&mut settings.ini_first_person_fov, v, &mut changed, "first_person_fov"),
            "frame_warp" => f10_set(&mut settings.ini_frame_warp, v, &mut changed, "frame_warp"),
            "perf_alerts" => f10_set(&mut settings.ini_perf_alerts, v, &mut changed, "perf_alerts"),
            "hdr_peak_brightness" => f10_set(&mut settings.ini_hdr_peak_brightness, v, &mut changed, "hdr_peak_brightness"),
            "hdr_brightness" => f10_set(&mut settings.ini_hdr_brightness, v, &mut changed, "hdr_brightness"),
            "hdr_black_level" => f10_set(&mut settings.ini_hdr_black_level, v, &mut changed, "hdr_black_level"),
            "directional_shadow_quality" => f10_set(&mut settings.directional_shadow_quality, v, &mut changed, "directional_shadow_quality"),
            "global_illumination_quality" => f10_set(&mut settings.global_illumination_quality, v, &mut changed, "global_illumination_quality"),
            "lighting_quality" => f10_set(&mut settings.lighting_quality, v, &mut changed, "lighting_quality"),
            "local_shadow_quality" => f10_set(&mut settings.local_shadow_quality, v, &mut changed, "local_shadow_quality"),
            "mirror_quality" => f10_set(&mut settings.mirror_quality, v, &mut changed, "mirror_quality"),
            "particle_quality" => f10_set(&mut settings.particle_quality, v, &mut changed, "particle_quality"),
            "reflection_quality" => f10_set(&mut settings.reflection_quality, v, &mut changed, "reflection_quality"),
            "subsurface_scatter_quality" => f10_set(&mut settings.subsurface_scatter_quality, v, &mut changed, "subsurface_scatter_quality"),
            "tessellation" => f10_set(&mut settings.tessellation, v, &mut changed, "tessellation"),
            "volumetrics_quality" => f10_set(&mut settings.volumetrics_quality, v, &mut changed, "volumetrics_quality"),
            "water_quality" => f10_set(&mut settings.water_quality, v, &mut changed, "water_quality"),
            "alpha_transmission" => f10_set(&mut settings.alpha_transmission, v, &mut changed, "alpha_transmission"),
            "bvh_quality" => f10_set(&mut settings.bvh_quality, v, &mut changed, "bvh_quality"),
            "decal_quality" => f10_set(&mut settings.decal_quality, v, &mut changed, "decal_quality"),
            "deepsurface_quality" => f10_set(&mut settings.deepsurface_quality, v, &mut changed, "deepsurface_quality"),
            "directional_screen_space_shadow_quality" => f10_set(&mut settings.directional_screen_space_shadow_quality, v, &mut changed, "directional_screen_space_shadow_quality"),
            "fur_display_quality" => f10_set(&mut settings.fur_display_quality, v, &mut changed, "fur_display_quality"),
            "hair_simulation_quality" => f10_set(&mut settings.hair_simulation_quality, v, &mut changed, "hair_simulation_quality"),
            "pom_quality" => f10_set(&mut settings.pom_quality, v, &mut changed, "pom_quality"),
            "shadow_alpha_shadow_quality" => f10_set(&mut settings.shadow_alpha_shadow_quality, v, &mut changed, "shadow_alpha_shadow_quality"),
            "shadow_alpha_tinted_shadows" => f10_set(&mut settings.shadow_alpha_tinted_shadows, v, &mut changed, "shadow_alpha_tinted_shadows"),
            "shadow_grass_shadows" => f10_set(&mut settings.shadow_grass_shadows, v, &mut changed, "shadow_grass_shadows"),
            "shadow_long_shadows" => f10_set(&mut settings.shadow_long_shadows, v, &mut changed, "shadow_long_shadows"),
            "shadow_particle_shadows" => f10_set(&mut settings.shadow_particle_shadows, v, &mut changed, "shadow_particle_shadows"),
            "shadow_soft_shadows" => f10_set(&mut settings.shadow_soft_shadows, v, &mut changed, "shadow_soft_shadows"),
            "tree_quality" => f10_set(&mut settings.tree_quality, v, &mut changed, "tree_quality"),
            "imposter_quality" => f10_set(&mut settings.imposter_quality, v, &mut changed, "imposter_quality"),
            "volumetrics_lighting_quality" => f10_set(&mut settings.volumetrics_lighting_quality, v, &mut changed, "volumetrics_lighting_quality"),
            "water_lighting_quality" => f10_set(&mut settings.water_lighting_quality, v, &mut changed, "water_lighting_quality"),
            "water_simulation_quality" => f10_set(&mut settings.water_simulation_quality, v, &mut changed, "water_simulation_quality"),
            "water_surface_wave_sim_quality" => f10_set(&mut settings.water_surface_wave_sim_quality, v, &mut changed, "water_surface_wave_sim_quality"),
            "water_tessellation_quality" => f10_set(&mut settings.water_tessellation_quality, v, &mut changed, "water_tessellation_quality"),
            "world_height_shadow_quality" => f10_set(&mut settings.world_height_shadow_quality, v, &mut changed, "world_height_shadow_quality"),
            "timecycle_quality" => f10_set(&mut settings.timecycle_quality, v, &mut changed, "timecycle_quality"),
            "texture_streaming_quality" => f10_set(&mut settings.texture_streaming_quality, v, &mut changed, "texture_streaming_quality"),
            "water_reflection_res_x" => f10_set(&mut settings.water_reflection_res_x, v, &mut changed, "water_reflection_res_x"),
            "water_reflection_res_y" => f10_set(&mut settings.water_reflection_res_y, v, &mut changed, "water_reflection_res_y"),
            "draw_scale" => {
                if let Some(pct) = f10_density_percent(v) {
                    f10_set(&mut settings.draw_scale, &pct, &mut changed, "draw_scale");
                }
            }
            "crowd_density" => {
                if let Some(pct) = f10_density_percent(v) {
                    f10_set(&mut settings.crowd_density, &pct, &mut changed, "crowd_density");
                }
            }
            "traffic_density" => {
                if let Some(pct) = f10_density_percent(v) {
                    f10_set(&mut settings.traffic_density, &pct, &mut changed, "traffic_density");
                }
            }
            "scaling_mode" => {
                let mapped = if v == "1/1" {
                    ""
                } else if ["1/2", "2/3", "3/4", "5/6", "7/8", "9/10"].contains(&v) {
                    v
                } else {
                    continue;
                };
                f10_set(&mut settings.render_scale, mapped, &mut changed, "render_scale");
            }
            _ => {}
        }
    }
    changed
}

/// While the game runs, import F10-menu writes (settings.ini) back into
/// Crown settings (polled by the frontend run timer). Returns a note
/// describing the latest imported F10 change.
#[tauri::command]
fn f10_sync() -> String {
    let mut settings = load_settings();
    let path = effective_data_dir(&settings).join("settings.ini");
    let current = fs::read_to_string(&path).unwrap_or_default();
    let mut snapshot = F10_INI_SNAPSHOT.lock().unwrap_or_else(|e| e.into_inner());
    if snapshot.is_none() {
        *snapshot = Some(current);
    } else if snapshot.as_deref() != Some(current.as_str()) {
        let changed = f10_import_into(&mut settings, &parse_ini_kv(&current));
        *snapshot = Some(current);
        if !changed.is_empty() {
            let _ = save_settings(settings);
            let mut note = F10_SYNC_NOTE.lock().unwrap_or_else(|e| e.into_inner());
            *note = format!(
                "F10 menu changed settings in game: {} — synced into Crown settings. Live dials (draw/traffic/crowd density, frame generation with a ready generator, gamma, TAA, motion blur, DLSS preset, quality levels) already apply in game with no restart; upscaler mode and render-scale type are core next-launch changes.",
                changed.join(", ")
            );
        }
    }
    F10_SYNC_NOTE.lock().unwrap_or_else(|e| e.into_inner()).clone()
}

/// settings.ini overrides: "while set, the variable wins" on direct
/// launches). Empty fields stay unset so core defaults apply.
fn env_set(cmd: &mut Command, key: &str, value: &str) {
    if !value.trim().is_empty() {
        cmd.env(key, value.trim());
    }
}

const KINGSCOTTISH_OVERLAY_THEME: &str = "vice;bg=#12002b;panel=#1b0533;surface=#2a0a4a;surface-hover=#3b1166;border=#5a2a8a;border-strong=#ff2e88;fg=#ffe9f6;fg-muted=#c9a7e8;fg-subtle=#8f6fc0;accent=#ff2e88;accent-fg=#1b0533;ok=#00e5ff;warn=#ffb454;danger=#ff5470;glow=#00e5ff;sky-top=#2a0a4a;sky-mid=#8b3dff;sky-low=#ff2e88;night=#12002b;day=#ffe9f6";

fn overlay_theme_spec(choice: &str) -> &str {
    match choice.trim() {
        // "crown" is the pre-rename saved value; it now means kingscottish.
        "kingscottish" | "crown" => KINGSCOTTISH_OVERLAY_THEME,
        "ember" | "obsidian" | "paper" | "vice" | "ocean" | "leonida" | "zinc" | "chalk" | "ink" => {
            choice.trim()
        }
        _ => KINGSCOTTISH_OVERLAY_THEME,
    }
}

/// GPU model name via nvidia-smi (cached for the session).
fn gpu_model_name() -> String {
    static NAME: std::sync::OnceLock<String> = std::sync::OnceLock::new();
    NAME.get_or_init(|| {
        let mut cmd = Command::new("nvidia-smi");
        cmd.args(["--query-gpu=name", "--format=csv,noheader"]);
        hide_console(&mut cmd);
        cmd.output().ok().and_then(|o| {
            String::from_utf8_lossy(&o.stdout)
                .lines()
                .next()
                .map(|l| l.trim().to_string())
        }).unwrap_or_default()
    })
    .clone()
}

/// DLSS frame generation needs an RTX 40/50-series GPU in the core.
fn dlss_fg_supported(gpu: &str) -> bool {
    let up = gpu.to_uppercase();
    let Some(pos) = up.find("RTX") else { return false };
    let rest = up[pos + 3..].trim_start();
    let digits: String = rest.chars().take_while(|c| c.is_ascii_digit()).collect();
    match digits.parse::<u32>() {
        Ok(n) => n >= 4000,
        Err(_) => false,
    }
}

/// Effective FG generator: DLSS FG silently never runs on pre-40-series
/// cards (dlssfg_ms stays 0.0), so fall back to FSR there when present.
fn effective_fg_generator(settings: &Settings) -> String {
    let gen = settings.frame_generator.trim().to_string();
    let fg_on = !settings.frame_generation.trim().is_empty()
        && settings.frame_generation.trim() != "off";
    if fg_on && gen.eq_ignore_ascii_case("dlss") && fg_status().fsr && !dlss_fg_supported(&gpu_model_name()) {
        "fsr".to_string()
    } else {
        gen
    }
}

fn apply_graphics_env(cmd: &mut Command, settings: &Settings) {
    env_set(cmd, "LARP_UPSCALER", &settings.upscaler);
    env_set(cmd, "LARP_FRAME_GENERATION", &settings.frame_generation);
    env_set(cmd, "LARP_FRAME_GENERATOR", &effective_fg_generator(settings));
    env_set(cmd, "LARP_TEXTURE_DETAIL", &settings.texture_detail);
    env_set(cmd, "LARP_SECONDARY_MIP_BIAS", &settings.texture_sharpness);
    env_set(cmd, "LARP_SHARPENING", &settings.sharpening);
    env_set(cmd, "LARP_DISPLAY_MODE", &settings.display_mode);
    env_set(cmd, "LARP_REFLEX", &settings.reflex);
    env_set(cmd, "LARP_VSYNC", &settings.vsync);
    env_set(cmd, "LARP_UPSCALER_SCALE", &settings.render_scale);
    env_set(cmd, "LARP_DRAW_SCALE", &settings.draw_scale);
    env_set(cmd, "LARP_TRAFFIC_DENSITY", &settings.traffic_density);
    env_set(cmd, "LARP_CROWD_DENSITY", &settings.crowd_density);
    env_set(cmd, "LARP_PERF_OVERLAY", &settings.perf_overlay);
    env_set(cmd, "LARP_OVERLAY_THEME", overlay_theme_spec(&settings.overlay_theme));
    env_set(cmd, "LARP_FRAME_BATCH_POOL", &settings.frame_batch_pool);
    env_set(cmd, "LARP_SUBRENDER_WORKERS", &settings.subrender_workers);
    env_set(cmd, "LARP_PIPELINE_WORKERS", &settings.pipeline_workers);
    env_set(cmd, "LARP_PANEL_KEY", &settings.panel_key);
    env_set(cmd, "LARP_DLSS_PRESET", &settings.dlss_preset);
    if settings.aniso == "off" {
        cmd.env("LARP_ANISO_16", "0");
    }
    if settings.ray_reconstruction {
        cmd.env("LARP_RR", "1");
    }
    if settings.raw_reflections {
        cmd.env("LARP_RR_RAW", "1");
    }
    if settings.full_reflections {
        cmd.env("LARP_FULL_REFLECTIONS", "1");
    }
    if settings.ultrawide {
        cmd.env("LARP_ULTRAWIDE", "1");
    }
    if settings.no_letterbox {
        cmd.env("LARP_NO_LETTERBOX", "1");
    }
    if settings.hdr {
        cmd.env("LARP_HDR", "1");
    }
    if settings.async_compute {
        cmd.env("LARP_ASYNC_COMPUTE", "1");
    }
    env_set(cmd, "LARP_STREAM_SPEED_RULE", &settings.stream_speed);
    if settings.adaptive_mips {
        cmd.env("LARP_ADAPTIVE_MIP_LIMITS", "1");
    }
    if settings.log_hitches {
        cmd.env("LARP_HITCH_MS", "50");
    }
    // LARP rendering extras — all names/values verified against the
    // core binary and the README env table. Effects default ON in the
    // core, so unticked toggles send =0; opt-in helpers send =1.
    env_set(cmd, "LARP_RT", &settings.rt_mode);
    env_set(cmd, "LARP_COLOR_FILTER", &settings.color_filter);
    env_set(cmd, "LARP_DLSS_JITTER", &settings.dlss_jitter);
    if !settings.depth_of_field {
        cmd.env("LARP_DEPTH_OF_FIELD", "0");
    }
    if !settings.vignette {
        cmd.env("LARP_VIGNETTE", "0");
    }
    if !settings.aim_vignette {
        cmd.env("LARP_AIM_VIGNETTE", "0");
    }
    if !settings.dark_edges {
        cmd.env("LARP_DARK_EDGES", "0");
    }
    if !settings.heat_haze {
        cmd.env("LARP_HEAT_HAZE", "0");
    }
    if !settings.rain_fix {
        cmd.env("LARP_RAIN_FIX", "0");
    }
    if settings.weather_fix {
        cmd.env("LARP_WEATHER_FIX", "1");
    }
    if settings.first_person {
        cmd.env("LARP_FIRST_PERSON", "1");
    }
    env_set(cmd, "LARP_MENU_SCALE", &settings.menu_scale);
    env_set(cmd, "LARP_PANEL_SCALE", &settings.panel_scale);
    env_set(cmd, "LARP_PANEL_POSITION", &settings.panel_position);
    env_set(cmd, "LARP_OVERLAY_OPACITY", &settings.overlay_opacity);
    env_set(cmd, "LARP_HDR_PAPER_WHITE", &settings.hdr_paper_white);
    env_set(cmd, "LARP_FRAME_WARP_MAX_DEG", &settings.warp_reach);
    if settings.frame_warp_with_fg {
        cmd.env("LARP_FRAME_WARP_WITH_FG", "1");
    }
    env_set(cmd, "LARP_SWAPCHAIN_BUFFERS", &settings.swapchain_buffers);
    env_set(cmd, "LARP_PRESENT_MAX_INFLIGHT", &settings.present_max_inflight);
    if settings.submit_ahead {
        cmd.env("LARP_SUBMIT_AHEAD", "1");
    }
    if settings.no_tearing {
        cmd.env("LARP_NO_TEARING", "1");
    }
    env_set(cmd, "LARP_REFLEX_CPU_SLEEP", &settings.reflex_cpu_sleep);
    if settings.reflex_with_xefg {
        cmd.env("LARP_REFLEX_WITH_XEFG", "1");
    }
    env_set(cmd, "LARP_SL_REFLEX_SLEEP", &settings.sl_reflex_sleep);
    env_set(cmd, "LARP_RR_PRESET", &settings.rr_preset);
    env_set(cmd, "LARP_RR_HOLD_FRAMES", &settings.rr_hold_frames);
    if !settings.rr_specular_motion {
        cmd.env("LARP_RR_SPECULAR_MOTION", "0");
    }
    if settings.rr_in_order {
        cmd.env("LARP_RR_IN_ORDER", "0");
    }
    if settings.lazy_pipelines {
        cmd.env("LARP_LAZY_PIPELINES", "1");
    }
    env_set(cmd, "LARP_KEEP_GRAPHICS_PIPELINES", &settings.keep_graphics_pipelines);
    env_set(cmd, "LARP_IN_WORLD_PIPELINE_WORKERS", &settings.in_world_workers);
    if settings.hide_pipeline_banner {
        cmd.env("LARP_HIDE_PIPELINE_BANNER", "1");
    }
    env_set(cmd, "LARP_KEPT_MIPS_MB", &settings.kept_mips_mb);
    env_set(cmd, "LARP_DSTORAGE_CACHE_GB", &settings.dstorage_cache_gb);
    env_set(cmd, "LARP_CARD_HEAP_MB", &settings.card_heap_mb);
    env_set(cmd, "LARP_GEOMETRY_CHUNK_MB", &settings.geometry_chunk_mb);
    env_set(cmd, "LARP_HOST_RAM_FLOOR_MB", &settings.host_ram_floor_mb);
    // Contributor leftovers + diagnostics: DILIH (filled levels, cull
    // first), GIMZZY (RT fast trace), plus core-documented guards.
    env_set(cmd, "LARP_THIN_PRIORITY", &settings.thin_priority);
    env_set(cmd, "LARP_PIPELINE_BANNER", &settings.pipeline_banner);
    env_set(cmd, "LARP_DLSS_KEEP_SR", &settings.dlss_keep_sr);
    env_set(cmd, "LARP_D3D12_BG_MODE", &settings.d3d12_bg_mode);
    env_set(cmd, "LARP_KEEP_MIN_FREE_MB", &settings.keep_min_free_mb);
    if !settings.driver_cache_warm {
        cmd.env("LARP_DRIVER_CACHE_WARM", "0");
    }
    if !settings.bg_ecores {
        cmd.env("LARP_BG_ECORES", "0");
    }
    if !settings.script_guard {
        cmd.env("LARP_SCRIPT_GUARD", "0");
    }
    if !settings.helper_at_entry {
        cmd.env("LARP_HELPER_AT_ENTRY", "0");
    }
    if settings.filled_levels {
        cmd.env("LARP_FILLED_LEVELS", "1");
    }
    if settings.cull_first {
        cmd.env("LARP_CULL_FIRST", "1");
    }
    if settings.rt_fast_trace {
        cmd.env("LARP_RT_FAST_TRACE", "1");
    }
    if settings.gpu_timing {
        cmd.env("LARP_GPU_TIMING", "1");
    }
    if settings.stream_score {
        cmd.env("LARP_STREAM_SCORE", "1");
    }
    if settings.rr_check {
        cmd.env("LARP_RR_CHECK", "1");
    }
    if settings.keep_drawn_pipelines {
        cmd.env("LARP_KEEP_DRAWN_PIPELINES", "1");
    }
    if settings.keep_world_load {
        cmd.env("LARP_KEEP_WORLD_LOAD", "1");
    }
    if settings.quad_prewarm {
        cmd.env("LARP_QUAD_PREWARM", "1");
    }
}

#[cfg(windows)]
fn set_high_priority(pid: u32) {
    // Best-effort anti-stutter nudge: raise the core's priority class.
    // Failures are ignored — the game still runs either way.
    let mut cmd = Command::new("powershell");
    cmd.args([
        "-NoProfile",
        "-Command",
        &format!("(Get-Process -Id {pid} -ErrorAction SilentlyContinue).PriorityClass = 'High'"),
    ]);
    hide_console(&mut cmd);
    let _ = cmd.status();
}

#[cfg(not(windows))]
fn set_high_priority(_pid: u32) {}

#[tauri::command]
fn launch(
    app: tauri::AppHandle,
    state: tauri::State<'_, AppState>,
    settings: Settings,
) -> Result<String, String> {
    let core = ensure_branded_core(&settings.core_override).ok_or(
        "Crown core not found. Looked for crown.exe, then legacy vodka.exe, \
         beside this launcher — or set a core override.",
    )?;

    let mut mod_note = String::new();
    if settings.patch_mod_branding {
        let mods_dir = match std::env::var("LARP_MODS_DIR") {
            Ok(v) if !v.trim().is_empty() => PathBuf::from(v.trim()),
            _ => core
                .parent()
                .map(|d| d.join("mods"))
                .unwrap_or_else(|| PathBuf::from("mods")),
        };
        let mut patched = patch_mod_branding(&mods_dir);
        patched.extend(ensure_kingscottish_theme(&mods_dir));
        if !patched.is_empty() {
            mod_note = format!(" Rebranded mod menu(s): {}", patched.join("; "));
        }
    }

    let game_file = resolve_game_file(&settings)?;

    let mut cmd = Command::new(&core);
    cmd.arg("run").arg(&game_file).arg("--execute");
    match settings.preset.as_str() {
        // The 3060 low-VRAM preset rides on the Series S console profile.
        "3060-low-vram" | "series-s" | "potato" | "low-ram" | "smooth" => {
            cmd.arg("--console").arg("series-s");
        }
        "series-x" | "ultra" | "ps5pro" => {
            cmd.arg("--console").arg("series-x");
        }
        _ => {}
    }
    apply_env(&mut cmd, &settings, true);
    if settings.no_mods {
        cmd.env("LARP_NO_MODS", "1");
    }
    apply_graphics_env(&mut cmd, &settings);
    apply_ini_settings(&settings);

    let pid = spawn_to_log(&mut cmd, &state)?;
    if settings.high_priority {
        set_high_priority(pid);
    }
    // Snapshot settings.ini: F10-menu writes during play are imported
    // back into Crown settings by f10_sync, so they stick.
    {
        let ini_path = effective_data_dir(&settings).join("settings.ini");
        let text = fs::read_to_string(&ini_path).unwrap_or_default();
        *F10_INI_SNAPSHOT.lock().unwrap_or_else(|e| e.into_inner()) = Some(text);
        F10_SYNC_NOTE.lock().unwrap_or_else(|e| e.into_inner()).clear();
    }
    // F10 while the game runs belongs to the game's own settings menu;
    // the tray icon brings Crown forward mid-game instead.
    let _ = app.global_shortcut().unregister("F10");
    let fg_note = if effective_fg_generator(&settings).eq_ignore_ascii_case("fsr")
        && settings.frame_generator.trim().eq_ignore_ascii_case("dlss")
        && !settings.frame_generation.trim().is_empty()
        && settings.frame_generation.trim() != "off"
    {
        " Note: DLSS frame generation cannot run on this GPU (needs RTX 40/50), so FSR frame generation was launched instead — FG 2x is ON via FSR."
    } else {
        ""
    };
    Ok(format!(
        "Launched core pid {pid} ({}) — output: {}{mod_note}{fg_note}",
        core.display(),
        log_path().display()
    ))
}

#[tauri::command]
fn prepare_shaders(
    state: tauri::State<'_, AppState>,
    settings: Settings,
) -> Result<String, String> {
    let core = ensure_branded_core(&settings.core_override).ok_or(
        "Crown core not found. Looked for crown.exe, then legacy vodka.exe, \
         beside this launcher — or set a core override.",
    )?;
    let game_file = resolve_game_file(&settings)?;
    let game_dir = game_file
        .parent()
        .map(|p| p.to_path_buf())
        .ok_or("Could not determine the game folder.")?;
    let mut cmd = Command::new(&core);
    cmd.arg("prepare-shaders").arg(&game_dir);
    match settings.prepare_mode.as_str() {
        "balanced" => {
            cmd.arg("--prepare-mode").arg("balanced");
        }
        "fast" => {
            cmd.arg("--prepare-mode").arg("fast");
        }
        _ => {
            cmd.arg("--pipelines");
        }
    }
    apply_env(&mut cmd, &settings, false);
    let pid = spawn_to_log(&mut cmd, &state)?;
    Ok(format!(
        "Preparing shaders (pid {pid}) in {} — output: {}",
        game_dir.display(),
        log_path().display()
    ))
}

#[cfg(windows)]
fn pid_alive(pid: u32) -> bool {
    let out = Command::new("tasklist")
        .args(["/FI", &format!("PID eq {pid}"), "/NH"])
        .output();
    match out {
        Ok(o) => {
            let text = String::from_utf8_lossy(&o.stdout);
            let want = pid.to_string();
            text.split_whitespace().any(|tok| tok == want)
        }
        Err(_) => false,
    }
}

#[cfg(not(windows))]
fn pid_alive(pid: u32) -> bool {
    Command::new("kill")
        .args(["-0", &pid.to_string()])
        .status()
        .map(|s| s.success())
        .unwrap_or(false)
}

#[tauri::command]
fn is_running(app: tauri::AppHandle, state: tauri::State<'_, AppState>) -> bool {
    let pid = *state.child_pid.lock().unwrap_or_else(|e| e.into_inner());
    match pid {
        Some(p) if pid_alive(p) => true,
        Some(_) => {
            *state.child_pid.lock().unwrap_or_else(|e| e.into_inner()) = None;
            let _ = app.global_shortcut().register("F10");
            false
        }
        None => false,
    }
}

fn stop_child(state: &AppState) -> Result<String, String> {
    let pid = {
        state
            .child_pid
            .lock()
            .unwrap_or_else(|e| e.into_inner())
            .take()
    };
    let pid = pid.ok_or("Nothing is running.")?;
    match kill_pid(pid) {
        Ok(()) => Ok(format!("Stopped pid {pid}.")),
        Err(_) => Ok(format!("Pid {pid} had already exited.")),
    }
}

#[tauri::command]
fn stop_app(
    app: tauri::AppHandle,
    state: tauri::State<'_, AppState>,
) -> Result<String, String> {
    let result = stop_child(&state);
    let _ = app.global_shortcut().register("F10");
    result
}

#[tauri::command]
fn quit_app(app: tauri::AppHandle) {
    app.exit(0);
}

#[tauri::command]
fn read_log(lines: usize) -> String {
    match fs::read_to_string(log_path()) {
        Ok(text) => {
            let all: Vec<&str> = text.lines().collect();
            let start = all.len().saturating_sub(lines.max(1));
            if all.is_empty() {
                "(log is empty)".to_string()
            } else {
                all[start..].join("\n")
            }
        }
        Err(_) => "(no log yet — launch the game once)".to_string(),
    }
}

#[tauri::command]
fn clear_log() -> Result<String, String> {
    fs::write(log_path(), "").map_err(|e| format!("clear log: {e}"))?;
    Ok("Log cleared.".to_string())
}

#[tauri::command]
fn core_config(core_override: String) -> Result<String, String> {
    let core = find_core(&core_override).ok_or("Crown core not found.")?;
    let mut cmd = Command::new(&core);
    cmd.arg("config");
    hide_console(&mut cmd);
    let out = cmd.output().map_err(|e| format!("config failed: {e}"))?;
    let mut text = String::from_utf8_lossy(&out.stdout).into_owned();
    let stderr = String::from_utf8_lossy(&out.stderr);
    if !stderr.trim().is_empty() {
        if !text.is_empty() {
            text.push('\n');
        }
        text.push_str(&stderr);
    }
    if text.trim().is_empty() {
        text = format!("(core exited with status {})", out.status);
    }
    Ok(text)
}

#[tauri::command]
fn repair_runtimes() -> Result<String, String> {
    let dir = exe_dir();
    let cwd = std::env::current_dir().unwrap_or_else(|_| dir.clone());
    let candidates = [
        dir.join("scripts").join("get-runtimes.ps1"),
        dir.join("..").join("scripts").join("get-runtimes.ps1"),
        cwd.join("scripts").join("get-runtimes.ps1"),
    ];
    let script = candidates
        .iter()
        .find(|p| p.is_file())
        .ok_or("scripts/get-runtimes.ps1 not found beside the launcher.")?;
    let mut cmd = Command::new("powershell");
    cmd.args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-File"])
        .arg(script);
    hide_console(&mut cmd);
    cmd.spawn()
        .map_err(|e| format!("repair failed to start: {e}"))?;
    Ok("Runtime repair started in a PowerShell window.".to_string())
}

#[cfg(windows)]
fn kill_pid(pid: u32) -> Result<(), String> {
    let mut cmd = Command::new("taskkill");
    cmd.args(["/PID", &pid.to_string(), "/T", "/F"]);
    hide_console(&mut cmd);
    let status = cmd.status().map_err(|e| format!("stop failed: {e}"))?;
    if status.success() {
        Ok(())
    } else {
        Err(format!("taskkill exit {status}"))
    }
}

#[cfg(not(windows))]
fn kill_pid(pid: u32) -> Result<(), String> {
    let status = Command::new("kill")
        .arg(pid.to_string())
        .status()
        .map_err(|e| format!("stop failed: {e}"))?;
    if status.success() {
        Ok(())
    } else {
        Err(format!("kill exit {status}"))
    }
}

#[cfg(windows)]
fn open_folder(dir: &Path) -> Result<(), String> {
    let mut cmd = Command::new("explorer.exe");
    cmd.arg(dir);
    hide_console(&mut cmd);
    cmd.spawn()
        .map_err(|e| format!("open folder failed: {e}"))?;
    Ok(())
}

#[cfg(not(windows))]
fn open_folder(dir: &Path) -> Result<(), String> {
    Command::new("xdg-open")
        .arg(dir)
        .spawn()
        .map_err(|e| format!("open folder failed: {e}"))?;
    Ok(())
}

fn pick_exe(title: &str) -> Result<String, String> {
    let picked = rfd::FileDialog::new()
        .set_title(title)
        .add_filter("Executable", &["exe"])
        .pick_file();
    Ok(picked
        .map(|p| p.to_string_lossy().into_owned())
        .unwrap_or_default())
}

#[tauri::command]
fn pick_game_exe() -> Result<String, String> {
    pick_exe("Select the game executable (game_scarlett_master.exe)")
}

#[tauri::command]
fn pick_core_exe() -> Result<String, String> {
    pick_exe("Select the Crown core (crown.exe)")
}

#[tauri::command]
fn pick_saves_dir() -> Result<String, String> {
    let picked = rfd::FileDialog::new()
        .set_title("Select the folder holding your saves (data folder with a <SCID>/saves folder inside)")
        .pick_folder();
    Ok(picked
        .map(|p| p.to_string_lossy().into_owned())
        .unwrap_or_default())
}

#[tauri::command]
fn open_log_folder() -> Result<String, String> {
    let dir = exe_dir();
    open_folder(&dir)?;
    Ok(format!("Opened {}", dir.display()))
}

#[cfg(windows)]
fn open_url(url: &str) -> Result<(), String> {
    let mut cmd = Command::new("cmd");
    cmd.args(["/C", "start", "", url]);
    hide_console(&mut cmd);
    cmd.spawn().map_err(|e| format!("open link failed: {e}"))?;
    Ok(())
}

#[cfg(not(windows))]
fn open_url(url: &str) -> Result<(), String> {
    Command::new("xdg-open")
        .arg(url)
        .spawn()
        .map_err(|e| format!("open link failed: {e}"))?;
    Ok(())
}

const ALLOWED_LINK_PREFIXES: &[&str] = &[
    "https://github.com/kingscottish1/Crown-Vodka-main",
    "https://github.com/kingscottish1",
    "https://www.tiktok.com/@kingscottish1live",
    "https://www.facebook.com/KingScottishWully",
    "https://facebook.com/KingScottishWully",
];

/// Opens a footer link in the default browser. Allowlisted to the Crown
/// repository and the creator's own GitHub/TikTok/Facebook only — the
/// launcher never opens arbitrary URLs and carries none of the old
/// VODKA social links.
#[tauri::command]
fn open_link(url: String) -> Result<String, String> {
    let url = url.trim();
    let allowed = ALLOWED_LINK_PREFIXES.iter().any(|prefix| {
        url == *prefix || url.starts_with(&format!("{prefix}/"))
    });
    if !allowed {
        return Err("Only Crown repository and creator links can be opened from the launcher.".into());
    }
    open_url(url)?;
    Ok(format!("Opened {url}"))
}

#[tauri::command]
fn app_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

fn exe_in(dir: &Path) -> Option<PathBuf> {
    let direct = dir.join("game_scarlett_master.exe");
    if direct.is_file() {
        return Some(direct);
    }
    let nested = dir.join("game").join("game_scarlett_master.exe");
    if nested.is_file() {
        return Some(nested);
    }
    None
}

fn note_candidate(out: &mut Vec<String>, found: Option<PathBuf>) {
    if let Some(p) = found {
        let s = p.to_string_lossy().into_owned();
        if !out.iter().any(|x| x == &s) {
            out.push(s);
        }
    }
}

#[cfg(windows)]
fn drive_roots() -> Vec<PathBuf> {
    (b'A'..=b'Z')
        .map(|c| PathBuf::from(format!("{}:\\", c as char)))
        .filter(|p| p.exists())
        .collect()
}

#[cfg(not(windows))]
fn drive_roots() -> Vec<PathBuf> {
    vec![PathBuf::from("/")]
}

/// Bounded scan for the game executable in the usual places: env var,
/// beside/above the launcher, the working directory, and (Windows)
/// drive roots plus common game-folder names, one directory deep.
/// Keeps to a small budget of directory reads so it stays snappy.
#[tauri::command]
fn find_game_candidates() -> Vec<String> {
    let mut out: Vec<String> = Vec::new();
    let mut budget: usize = 600;

    if let Ok(v) = std::env::var("LARP_GAME_EXE") {
        let p = PathBuf::from(v.trim().trim_matches('"'));
        if p.is_file() {
            note_candidate(&mut out, Some(p));
        }
    }

    let mut roots: Vec<PathBuf> = Vec::new();
    let dir = exe_dir();
    roots.push(dir.clone());
    roots.push(dir.join(".."));
    if let Ok(cwd) = std::env::current_dir() {
        roots.push(cwd);
    }
    for root in &roots {
        note_candidate(&mut out, exe_in(root));
        if budget == 0 {
            continue;
        }
        if let Ok(entries) = fs::read_dir(root) {
            for entry in entries.flatten() {
                budget = budget.saturating_sub(1);
                let path = entry.path();
                if path.is_dir() {
                    note_candidate(&mut out, exe_in(&path));
                }
                if budget == 0 {
                    break;
                }
            }
        }
    }

    for root in drive_roots() {
        note_candidate(&mut out, exe_in(&root));
        for sub in ["Games", "Xbox Games", "XboxGames", "Game"] {
            if budget == 0 {
                break;
            }
            if let Ok(entries) = fs::read_dir(root.join(sub)) {
                for entry in entries.flatten() {
                    budget = budget.saturating_sub(1);
                    let path = entry.path();
                    if path.is_dir() {
                        note_candidate(&mut out, exe_in(&path));
                    }
                    if budget == 0 {
                        break;
                    }
                }
            }
        }
    }

    out
}

#[tauri::command]
fn check_setup(core_override: String) -> String {
    let mut lines: Vec<String> = Vec::new();
    let core = find_core(&core_override);
    let core_dir = match &core {
        Some(p) => {
            let name = p.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
            let legacy = if name.eq_ignore_ascii_case("vodka.exe") {
                " (legacy name)"
            } else {
                ""
            };
            lines.push(format!("Core: {}{}", p.display(), legacy));
            p.parent().map(|d| d.to_path_buf()).unwrap_or_else(exe_dir)
        }
        None => {
            lines.push("Core: NOT FOUND (looked for crown.exe, then vodka.exe)".to_string());
            exe_dir()
        }
    };

    let settings = load_settings();
    let mut game_text = settings.game_path.trim().trim_matches('"').to_string();
    if game_text.is_empty() {
        if let Ok(v) = std::env::var("LARP_GAME_EXE") {
            game_text = v.trim().to_string();
        }
    }
    if !game_text.is_empty() && Path::new(&game_text).exists() {
        lines.push(format!("Game: {game_text}"));
    } else {
        let found = find_game_candidates();
        if let Some(first) = found.first() {
            lines.push(format!("Game: not set — found candidate: {first}"));
        } else {
            lines.push("Game: NOT FOUND (use Browse or Find my game)".to_string());
        }
    }

    lines.push("Runtime folders beside the core:".to_string());
    for name in [
        "dlss",
        "dlss-int8",
        "fsr",
        "xess",
        "mfg",
        "streamline",
        "D3D12",
        "shader-replace",
        "mods",
    ] {
        let mark = if core_dir.join(name).is_dir() { "OK " } else { "MISS" };
        lines.push(format!("  [{mark}] {name}"));
    }
    lines.push(format!("Settings: {}", settings_path().display()));
    lines.push(format!("Log: {}", log_path().display()));
    lines.join("\n")
}

#[derive(Serialize)]
struct SetupStatus {
    core_found: bool,
    core_path: String,
    core_legacy: bool,
    game_path: String,
    game_candidates: Vec<String>,
    missing_runtime: Vec<String>,
    game_drive_media: String,
    core_free_gb: f64,
    system_free_gb: f64,
    game_running: bool,
}

/// Physical media type ("SSD"/"HDD"/…) for a path's drive, via
/// PowerShell Get-Disk. Empty when unknown. Read-only; never moves files.
fn drive_media_type(path: &Path) -> String {
    let Some(letter) = path
        .to_string_lossy()
        .chars()
        .find(|c| c.is_ascii_alphabetic())
    else {
        return String::new();
    };
    let script = format!(
        "$p = Get-Partition -DriveLetter '{letter}' -ErrorAction SilentlyContinue; if ($p) {{ (Get-Disk -Number $p.DiskNumber).MediaType }}"
    );
    let mut cmd = Command::new("powershell");
    cmd.args(["-NoProfile", "-Command", &script]);
    hide_console(&mut cmd);
    cmd.output()
        .ok()
        .filter(|o| o.status.success())
        .map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string())
        .unwrap_or_default()
}

#[cfg(windows)]
fn exe_running(name: &str) -> bool {
    if name.trim().is_empty() {
        return false;
    }
    let mut cmd = Command::new("tasklist");
    cmd.args(["/FI", &format!("IMAGENAME eq {name}"), "/NH"]);
    hide_console(&mut cmd);
    match cmd.output() {
        Ok(out) => {
            String::from_utf8_lossy(&out.stdout)
                .to_lowercase()
                .contains(&name.to_lowercase())
        }
        Err(_) => false,
    }
}

#[cfg(not(windows))]
fn exe_running(_name: &str) -> bool {
    false
}

#[tauri::command]
fn setup_status(core_override: String) -> SetupStatus {
    let core = find_core(&core_override);
    let (core_found, core_path, core_legacy, core_dir) = match &core {
        Some(p) => {
            let name = p
                .file_name()
                .map(|n| n.to_string_lossy().into_owned())
                .unwrap_or_default();
            (
                true,
                p.to_string_lossy().into_owned(),
                name.eq_ignore_ascii_case("vodka.exe"),
                p.parent().map(|d| d.to_path_buf()).unwrap_or_else(exe_dir),
            )
        }
        None => (false, String::new(), false, exe_dir()),
    };

    let mut missing_runtime: Vec<String> = Vec::new();
    for name in [
        "dlss",
        "dlss-int8",
        "fsr",
        "xess",
        "mfg",
        "streamline",
        "D3D12",
        "shader-replace",
        "mods",
    ] {
        if !core_dir.join(name).is_dir() {
            missing_runtime.push(name.to_string());
        }
    }

    let settings = load_settings();
    let mut game = settings.game_path.trim().trim_matches('"').to_string();
    if game.is_empty() {
        if let Ok(v) = std::env::var("LARP_GAME_EXE") {
            game = v.trim().trim_matches('"').to_string();
        }
    }
    let (game_path, game_candidates) = if !game.is_empty() && Path::new(&game).exists() {
        (game, Vec::new())
    } else {
        (String::new(), find_game_candidates())
    };

    let game_drive_media = if game_path.is_empty() {
        String::new()
    } else {
        drive_media_type(Path::new(&game_path))
    };
    let game_running = if game_path.is_empty() {
        false
    } else {
        let exe = Path::new(&game_path)
            .file_name()
            .map(|n| n.to_string_lossy().into_owned())
            .unwrap_or_default();
        exe_running(&exe)
    };
    let core_free_gb = free_disk_gb(&core_dir).unwrap_or(-1.0);
    let system_free_gb = std::env::var("SystemDrive")
        .ok()
        .filter(|v| !v.trim().is_empty())
        .and_then(|drive| free_disk_gb(Path::new(&format!("{}\\", drive.trim()))))
        .unwrap_or(-1.0);
    SetupStatus {
        core_found,
        core_path,
        core_legacy,
        game_path,
        game_candidates,
        missing_runtime,
        game_drive_media,
        core_free_gb,
        system_free_gb,
        game_running,
    }
}

#[derive(Serialize)]
struct CacheInfo {
    path: String,
    bytes: u64,
}

fn dir_size(root: &Path) -> u64 {
    let mut total: u64 = 0;
    let mut stack: Vec<PathBuf> = vec![root.to_path_buf()];
    let mut visited: usize = 0;
    while let Some(dir) = stack.pop() {
        if visited > 50_000 {
            break;
        }
        if let Ok(entries) = fs::read_dir(&dir) {
            for entry in entries.flatten() {
                visited += 1;
                let path = entry.path();
                if path.is_dir() {
                    stack.push(path);
                } else if let Ok(md) = entry.metadata() {
                    total += md.len();
                }
            }
        }
    }
    total
}

fn cache_dirs() -> Vec<PathBuf> {
    let mut dirs: Vec<PathBuf> = Vec::new();
    if let Ok(v) = std::env::var("LARP_CACHE_DIR") {
        if !v.trim().is_empty() {
            dirs.push(PathBuf::from(v.trim()));
        }
    }
    if let Some(core) = find_core("") {
        if let Some(parent) = core.parent() {
            dirs.push(parent.join("cache"));
        }
    }
    dirs.push(exe_dir().join("cache"));
    if let Ok(local) = std::env::var("LOCALAPPDATA") {
        dirs.push(Path::new(&local).join("larp").join("cache"));
    }
    dirs
}

/// Clears one known shader-cache directory (contents only). The path is
/// re-checked against the same candidate list cache_sizes reports, so
/// the UI can never aim this at an arbitrary folder.
#[tauri::command]
fn clear_cache(path: String) -> Result<String, String> {
    let want = PathBuf::from(path.trim());
    let canon_want = want
        .canonicalize()
        .map_err(|e| format!("cache path not found: {e}"))?;
    let allowed: Vec<PathBuf> = cache_dirs()
        .iter()
        .filter_map(|d| d.canonicalize().ok())
        .filter(|d| d.is_dir())
        .collect();
    if !allowed.iter().any(|d| d == &canon_want) {
        return Err(
            "Refusing to clear: that folder is not a known shader-cache directory.".into(),
        );
    }
    // Safety rails: never the launcher folder itself, never a drive root.
    let exe_canon = exe_dir().canonicalize().unwrap_or_else(|_| exe_dir());
    if canon_want == exe_canon || canon_want.parent().is_none() {
        return Err("Refusing to clear that folder.".into());
    }
    let freed = dir_size(&canon_want);
    let entries: Vec<PathBuf> = fs::read_dir(&canon_want)
        .map_err(|e| format!("read cache dir: {e}"))?
        .flatten()
        .map(|e| e.path())
        .collect();
    let mut removed: usize = 0;
    for entry in entries {
        let result = if entry.is_dir() {
            fs::remove_dir_all(&entry)
        } else {
            fs::remove_file(&entry)
        };
        result.map_err(|e| format!("clear {}: {e}", entry.display()))?;
        removed += 1;
    }
    Ok(format!(
        "Cleared {removed} item(s) from {} (freed about {freed} bytes).",
        canon_want.display()
    ))
}

#[tauri::command]
fn open_game_folder(settings: Settings) -> Result<String, String> {
    let game_file = resolve_game_file(&settings)?;
    let dir = game_file
        .parent()
        .map(|p| p.to_path_buf())
        .ok_or("Could not determine the game folder.")?;
    open_folder(&dir)?;
    Ok(format!("Opened {}", dir.display()))
}

#[tauri::command]
fn cache_sizes() -> Vec<CacheInfo> {
    let dirs = cache_dirs();

    let mut out: Vec<CacheInfo> = Vec::new();
    for dir in dirs {
        if !dir.is_dir() {
            continue;
        }
        let text = dir.to_string_lossy().into_owned();
        if out.iter().any(|c| c.path == text) {
            continue;
        }
        out.push(CacheInfo {
            bytes: dir_size(&dir),
            path: text,
        });
    }
    out
}

#[derive(Serialize)]
struct SystemInfo {
    gpu: String,
    vram: String,
    driver: String,
    cpu_threads: u32,
    os: String,
}

fn gpu_info() -> (String, String, String) {
    let mut cmd = Command::new("nvidia-smi");
    cmd.args([
        "--query-gpu=name,memory.total,driver_version",
        "--format=csv,noheader,nounits",
    ]);
    hide_console(&mut cmd);
    if let Ok(out) = cmd.output() {
        if out.status.success() {
            let text = String::from_utf8_lossy(&out.stdout);
            if let Some(line) = text.lines().next() {
                let parts: Vec<&str> = line.split(',').map(|p| p.trim()).collect();
                if parts.len() >= 3 {
                    let mib: f64 = parts[1].parse().unwrap_or(0.0);
                    return (
                        parts[0].to_string(),
                        format!("{:.0} GB", mib / 1024.0),
                        parts[2].to_string(),
                    );
                }
            }
        }
    }
    ("unknown".to_string(), "unknown".to_string(), "unknown".to_string())
}

#[cfg(windows)]
fn os_info() -> String {
    let mut cmd = Command::new("reg");
    cmd.args([
        "query",
        r"HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion",
        "/v",
        "CurrentBuildNumber",
    ]);
    hide_console(&mut cmd);
    if let Ok(out) = cmd.output() {
        if out.status.success() {
            let text = String::from_utf8_lossy(&out.stdout);
            if let Some(tok) = text.split_whitespace().last() {
                if tok.chars().all(|c| c.is_ascii_digit()) && !tok.is_empty() {
                    return format!("Windows (build {tok})");
                }
            }
        }
    }
    "Windows".to_string()
}

#[cfg(not(windows))]
fn os_info() -> String {
    std::env::consts::OS.to_string()
}

/// On-demand hardware snapshot for the checklist card (mirrors the old
/// launcher's System page: GPU/VRAM/driver, CPU threads, OS). Spawns
/// `nvidia-smi` only when the UI asks.
#[tauri::command]
fn system_info() -> SystemInfo {
    let (gpu, vram, driver) = gpu_info();
    SystemInfo {
        gpu,
        vram,
        driver,
        cpu_threads: std::thread::available_parallelism()
            .map(|n| n.get() as u32)
            .unwrap_or(0),
        os: os_info(),
    }
}

#[cfg(windows)]
fn free_disk_gb(dir: &Path) -> Option<f64> {
    use std::os::windows::ffi::OsStrExt;
    extern "system" {
        fn GetDiskFreeSpaceExW(
            dir: *const u16,
            free_avail: *mut u64,
            total: *mut u64,
            free_total: *mut u64,
        ) -> i32;
    }
    let mut wide: Vec<u16> = dir.as_os_str().encode_wide().collect();
    wide.push(0);
    let mut avail: u64 = 0;
    let ok = unsafe {
        GetDiskFreeSpaceExW(
            wide.as_ptr(),
            &mut avail,
            std::ptr::null_mut(),
            std::ptr::null_mut(),
        )
    };
    if ok != 0 {
        Some(avail as f64 / 1_073_741_824.0)
    } else {
        None
    }
}

#[cfg(not(windows))]
fn free_disk_gb(_dir: &Path) -> Option<f64> {
    None
}

/// One-shot help text for bug reports, like the old launcher's
/// "Copy diagnostics": personal paths are replaced before it leaves
/// the machine.
#[tauri::command]
fn diagnostics() -> String {
    let settings = load_settings();
    let core = find_core(&settings.core_override);
    let core_name = core
        .as_ref()
        .and_then(|p| p.file_name())
        .map(|n| n.to_string_lossy().into_owned())
        .unwrap_or_else(|| "not found".to_string());
    let game_name = {
        let g = settings.game_path.trim().trim_matches('"');
        if g.is_empty() {
            "not set".to_string()
        } else {
            Path::new(g)
                .file_name()
                .map(|n| n.to_string_lossy().into_owned())
                .unwrap_or_else(|| "set".to_string())
        }
    };
    let core_dir = core
        .as_ref()
        .and_then(|p| p.parent().map(|d| d.to_path_buf()))
        .unwrap_or_else(exe_dir);
    let mut missing: Vec<String> = Vec::new();
    for name in [
        "dlss",
        "dlss-int8",
        "fsr",
        "xess",
        "mfg",
        "streamline",
        "D3D12",
        "shader-replace",
        "mods",
    ] {
        if !core_dir.join(name).is_dir() {
            missing.push(name.to_string());
        }
    }
    let sys = system_info();
    let mut text = format!(
        "Crown launcher {}\ncore: {}\ngame: {}\npreset: {} resolution: {} fps: {} pacing: {} no_mods: {} priority_high: {}\nupscaler: {} frame_gen: {}/{}\ngpu: {} ({}) driver {}\ncpu threads: {} os: {}\nmissing runtime folders: {}\n",
        env!("CARGO_PKG_VERSION"),
        core_name,
        game_name,
        settings.preset,
        if settings.resolution.trim().is_empty() { "core default".to_string() } else { settings.resolution.trim().to_string() },
        if settings.frame_rate.trim().is_empty() { "unlimited".to_string() } else { settings.frame_rate.trim().to_string() },
        settings.frame_pacing,
        settings.no_mods,
        settings.high_priority,
        settings.upscaler,
        settings.frame_generation,
        settings.frame_generator,
        sys.gpu,
        sys.vram,
        sys.driver,
        sys.cpu_threads,
        sys.os,
        if missing.is_empty() { "none".to_string() } else { missing.join(", ") },
    );
    if let Ok(log) = fs::read_to_string(log_path()) {
        let lines: Vec<&str> = log.lines().collect();
        let tail = lines[lines.len().saturating_sub(25)..].join("\n");
        if !tail.trim().is_empty() {
            text.push_str("\n--- last log lines ---\n");
            text.push_str(&tail);
        }
    }
    if let Some(gb) = free_disk_gb(&core_dir) {
        text.push_str(&format!("free disk space (core drive): {gb:.1} GB\n"));
    }
    if let Ok(sys_drive) = std::env::var("SystemDrive") {
        if !sys_drive.trim().is_empty() {
            let root = format!("{}\\", sys_drive.trim());
            if let Some(gb) = free_disk_gb(Path::new(&root)) {
                text.push_str(&format!("free disk space (system drive): {gb:.1} GB\n"));
            }
        }
    }
    let mut secrets: Vec<String> = vec![exe_dir().to_string_lossy().into_owned()];
    if let Ok(cwd) = std::env::current_dir() {
        secrets.push(cwd.to_string_lossy().into_owned());
    }
    for var in ["USERPROFILE", "HOME", "LOCALAPPDATA"] {
        if let Ok(v) = std::env::var(var) {
            if !v.trim().is_empty() {
                secrets.push(v);
            }
        }
    }
    for secret in &secrets {
        if !secret.is_empty() {
            text = text.replace(secret, "<path>");
        }
    }
    text
}

#[derive(Serialize)]
struct PlacesStatus {
    pack_found: bool,
    total: usize,
    homes: usize,
    businesses: usize,
    shops: usize,
    food_drink: usize,
    hotels: usize,
    installed: bool,
    installed_entries: usize,
    installed_path: String,
}

/// The Crown places pack ships as the repo's Kerosene locations table
/// (mods/Kerosene/locations.txt beside the launcher in a repo checkout;
/// deeper joins cover dev builds under src-tauri/target).
fn crown_places_src() -> Option<PathBuf> {
    let dir = exe_dir();
    let mut candidates = vec![
        dir.join("mods/Kerosene/locations.txt"),
        dir.join("../../mods/Kerosene/locations.txt"),
        dir.join("../../../mods/Kerosene/locations.txt"),
        dir.join("../../../../mods/Kerosene/locations.txt"),
    ];
    if let Ok(cwd) = std::env::current_dir() {
        candidates.push(cwd.join("mods/Kerosene/locations.txt"));
    }
    candidates.into_iter().find(|p| p.exists())
}

/// (total, homes, businesses, shops, food&drink, hotels) by category
/// field of the locations line format: id|x|y|z|region|district|cat|...
fn places_counts(text: &str) -> (usize, usize, usize, usize, usize, usize) {
    let (mut total, mut homes, mut biz, mut shops, mut food, mut hotels) = (0, 0, 0, 0, 0, 0);
    for line in text.lines() {
        let line = line.trim();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        total += 1;
        let cat = line.split('|').nth(6).unwrap_or("");
        match cat {
            "Homes & Apartments" => homes += 1,
            "Businesses & Other" => biz += 1,
            "Shops" => shops += 1,
            "Food & Drink" => food += 1,
            "Hotels & Motels" => hotels += 1,
            _ => {}
        }
    }
    (total, homes, biz, shops, food, hotels)
}

fn kerosene_locations_dest() -> PathBuf {
    let base = match std::env::var("LARP_MODS_DIR") {
        Ok(v) if !v.trim().is_empty() => PathBuf::from(v.trim()),
        _ => {
            let core_dir = find_core("")
                .and_then(|p| p.parent().map(|d| d.to_path_buf()))
                .unwrap_or_else(exe_dir);
            core_dir.join("mods")
        }
    };
    base.join("Kerosene").join("locations.txt")
}

#[tauri::command]
fn places_status() -> PlacesStatus {
    let (pack_found, total, homes, businesses, shops, food_drink, hotels) =
        match crown_places_src().and_then(|p| fs::read_to_string(p).ok()) {
            Some(text) => {
                let (t, h, b, s, f, ho) = places_counts(&text);
                (true, t, h, b, s, f, ho)
            }
            None => (false, 0, 0, 0, 0, 0, 0),
        };
    let dest = kerosene_locations_dest();
    let (installed, installed_entries) = match fs::read_to_string(&dest) {
        Ok(text) => (true, places_counts(&text).0),
        Err(_) => (false, 0),
    };
    PlacesStatus {
        pack_found,
        total,
        homes,
        businesses,
        shops,
        food_drink,
        hotels,
        installed,
        installed_entries,
        installed_path: dest.display().to_string(),
    }
}

/// Merge the Crown places pack into the installed Kerosene
/// locations.txt (backup-once, idempotent by location id). This is
/// data only: Kerosene teleports you there (Teleport > Locations);
/// deeper activities (buy/run) need custom plugin code — see
/// plugin roadmap.
#[tauri::command]
fn install_crown_places() -> Result<String, String> {
    let src = crown_places_src().ok_or(
        "Crown places pack not found (looked for mods/Kerosene/locations.txt beside the launcher). Run the launcher from the repo root, or copy the mods folder beside the exe.",
    )?;
    let dest = kerosene_locations_dest();
    let dest_dir = dest
        .parent()
        .ok_or("Could not determine the Kerosene folder.")?
        .to_path_buf();
    if !dest_dir.is_dir() {
        return Err(format!(
            "Kerosene folder not found at {}. Install Kerosene into the mods folder first (Mods button below), then press this again.",
            dest_dir.display()
        ));
    }
    let src_text = fs::read_to_string(&src).map_err(|e| format!("read pack: {e}"))?;
    let (total, homes, biz, shops, food, hotels) = places_counts(&src_text);
    let mut content = match fs::read_to_string(&dest) {
        Ok(text) => text,
        Err(_) => {
            // Fresh file: seed with the pack's own header comments.
            let mut seed = String::new();
            for line in src_text.lines() {
                let line = line.trim();
                if line.starts_with('#') {
                    seed.push_str(line);
                    seed.push('\n');
                }
            }
            seed
        }
    };
    if dest.exists() {
        let backup = dest_dir.join("locations.txt.crown-backup");
        if !backup.exists() {
            let _ = fs::copy(&dest, &backup);
        }
    }
    let known: Vec<String> = content
        .lines()
        .filter_map(|l| l.split('|').next())
        .map(|s| s.trim().to_string())
        .collect();
    let mut added = 0usize;
    let mut skipped = 0usize;
    if !content.is_empty() && !content.ends_with('\n') {
        content.push('\n');
    }
    for line in src_text.lines() {
        let line = line.trim();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        let id = line.split('|').next().unwrap_or("").trim();
        if known.iter().any(|k| k == id) {
            skipped += 1;
        } else {
            content.push_str(line);
            content.push('\n');
            added += 1;
        }
    }
    fs::write(&dest, content).map_err(|e| format!("write {}: {e}", dest.display()))?;
    Ok(format!(
        "Crown Places installed: added {added} new locations ({skipped} already present) into {}. Pack totals: {total} places — {homes} homes, {biz} businesses, {shops} shops, {food} food & drink, {hotels} hotels. In game: Kerosene menu > Teleport > Locations, then pick a category. Wrong spot? Locations > Fix Last Location saves the exact position.",
        dest.display()
    ))
}

#[derive(Serialize)]
struct SaveCandidate {
    label: String,
    path: String,
    exists: bool,
    file_count: usize,
    save_files: usize,
    save_dirs: Vec<String>,
    effective: bool,
}

#[derive(Serialize)]
struct SavesStatus {
    data_dir: String,
    source: String,
    save_files: usize,
    save_dirs: Vec<String>,
    candidates: Vec<SaveCandidate>,
    mods_dir: String,
    mods_exists: bool,
    asi_count: usize,
}

fn count_files_capped(dir: &Path, cap: usize) -> usize {
    let mut count = 0usize;
    let mut stack = vec![dir.to_path_buf()];
    while let Some(d) = stack.pop() {
        let entries = match fs::read_dir(&d) {
            Ok(e) => e,
            Err(_) => continue,
        };
        for entry in entries.flatten() {
            let p = entry.path();
            if p.is_dir() {
                stack.push(p);
            } else {
                count += 1;
                if count >= cap {
                    return count;
                }
            }
        }
    }
    count
}

fn find_save_dirs(dir: &Path, depth: usize) -> Vec<String> {
    let mut out = Vec::new();
    if depth == 0 {
        return out;
    }
    let entries = match fs::read_dir(dir) {
        Ok(e) => e,
        Err(_) => return out,
    };
    for entry in entries.flatten() {
        let p = entry.path();
        if p.is_dir() {
            let name = p
                .file_name()
                .map(|n| n.to_string_lossy().to_lowercase())
                .unwrap_or_default();
            if name.contains("save") {
                out.push(p.display().to_string());
            }
            out.extend(find_save_dirs(&p, depth - 1));
            if out.len() >= 10 {
                break;
            }
        }
    }
    out
}

fn push_data_candidate(out: &mut Vec<(String, PathBuf)>, label: &str, path: PathBuf) {
    if !out.iter().any(|(_, p)| p == &path) {
        out.push((label.to_string(), path));
    }
}

fn looks_like_scid(name: &str) -> bool {
    name.len() >= 6 && name.chars().all(|c| c.is_ascii_hexdigit())
}

/// Files under save folders whose parent looks like a console SCID
/// (e.g. `<data>/7952987A/saves/...`) -- the core's real layout.
fn save_file_count(dir: &Path) -> usize {
    let mut total = 0usize;
    for sd in find_save_dirs(dir, 3) {
        let p = Path::new(&sd);
        let scid_ok = p
            .parent()
            .and_then(|d| d.file_name())
            .map(|n| looks_like_scid(&n.to_string_lossy()))
            .unwrap_or(false);
        if scid_ok {
            total += count_files_capped(p, 5000);
        }
        if total >= 5000 {
            break;
        }
    }
    total
}

/// Files under any save-named folder (fallback scoring when no
/// SCID-shaped layout exists anywhere).
fn any_save_file_count(dir: &Path) -> usize {
    let mut total = 0usize;
    for sd in find_save_dirs(dir, 3) {
        total += count_files_capped(Path::new(&sd), 5000);
        if total >= 5000 {
            break;
        }
    }
    total
}

const HUNT_SKIP_DIRS: &[&str] = &[
    "packages",
    "programs",
    "temp",
    "cache",
    "code cache",
    "gpucache",
    "node_modules",
    ".git",
    "pnpm",
    "yarn",
];

fn hunt_saves_in(
    dir: &Path,
    depth: usize,
    budget: &mut usize,
    out: &mut Vec<(String, PathBuf)>,
) {
    if depth == 0 || *budget == 0 {
        return;
    }
    let entries = match fs::read_dir(dir) {
        Ok(e) => e,
        Err(_) => return,
    };
    for entry in entries.flatten() {
        if *budget == 0 {
            return;
        }
        *budget -= 1;
        let p = entry.path();
        if !p.is_dir() {
            continue;
        }
        let name = p
            .file_name()
            .map(|n| n.to_string_lossy().to_lowercase())
            .unwrap_or_default();
        if name == "saves" || name == "save" {
            // Data root is the parent of the <SCID> folder.
            if let Some(scid_dir) = p.parent() {
                let root = scid_dir
                    .parent()
                    .map(|d| d.to_path_buf())
                    .unwrap_or_else(|| scid_dir.to_path_buf());
                push_data_candidate(out, "found saves (scan)", root);
            }
        }
        if HUNT_SKIP_DIRS.contains(&name.as_str()) {
            continue;
        }
        hunt_saves_in(&p, depth - 1, budget, out);
    }
}

fn env_dir(var: &str) -> Option<PathBuf> {
    match std::env::var(var) {
        Ok(v) if !v.trim().is_empty() => Some(PathBuf::from(v.trim())),
        _ => None,
    }
}

fn data_dir_candidates(game_path: &str) -> Vec<(String, PathBuf)> {
    let core_dir = find_core("")
        .and_then(|p| p.parent().map(|d| d.to_path_buf()))
        .unwrap_or_else(exe_dir);
    let mut out: Vec<(String, PathBuf)> = Vec::new();
    if let Ok(v) = std::env::var("LARP_DATA_DIR") {
        if !v.trim().is_empty() {
            push_data_candidate(&mut out, "env override (LARP_DATA_DIR)", PathBuf::from(v.trim()));
        }
    }
    push_data_candidate(&mut out, "beside-core data", core_dir.join("data"));
    if let Some(local) = env_dir("LOCALAPPDATA") {
        push_data_candidate(&mut out, "AppData (larp)", local.join("larp").join("data"));
        push_data_candidate(&mut out, "AppData (vodka, legacy)", local.join("vodka").join("data"));
    }
    push_data_candidate(&mut out, "launcher folder data", exe_dir().join("data"));
    // Wider hunt for a VODKA install kept somewhere else: any
    // <SCID>/saves folder under the usual profile locations maps
    // back to its data root.
    let mut budget: usize = 60_000;
    let mut roots: Vec<(PathBuf, usize)> = Vec::new();
    if let Some(p) = env_dir("USERPROFILE") {
        roots.push((p.join("Documents"), 6));
        roots.push((p.join("Desktop"), 5));
        roots.push((p.join("Downloads"), 4));
    }
    if let Some(v) = env_dir("LOCALAPPDATA") {
        roots.push((v, 4));
    }
    if let Some(v) = env_dir("APPDATA") {
        roots.push((v, 4));
    }
    for (root, depth) in &roots {
        hunt_saves_in(root, *depth, &mut budget, &mut out);
    }
    // Saves kept beside the game install itself.
    let gp = game_path.trim();
    if !gp.is_empty() {
        let gfile = PathBuf::from(gp);
        let mut bases: Vec<PathBuf> = Vec::new();
        if let Some(d) = gfile.parent() {
            bases.push(d.to_path_buf());
            if let Some(p) = d.parent() {
                bases.push(p.to_path_buf());
                if let Some(pp) = p.parent() {
                    bases.push(pp.to_path_buf());
                }
            }
        }
        for b in &bases {
            hunt_saves_in(b, 3, &mut budget, &mut out);
        }
    }
    out
}

/// Auto-find: the candidate folder whose save folders hold the most
/// save files, like Find-my-game for saves. Scoring by real content
/// (not folder order) matters because Crown's own launches create
/// an empty `<SCID>/saves` beside the core, which must not shadow
/// the real VODKA saves kept in another folder.
fn find_best_saves_dir(game_path: &str) -> Option<PathBuf> {
    let candidates = data_dir_candidates(game_path);
    let mut best: Option<(usize, PathBuf)> = None;
    for (_, path) in &candidates {
        if !path.is_dir() {
            continue;
        }
        let score = save_file_count(path);
        if score == 0 {
            continue;
        }
        let better = match &best {
            Some((bs, _)) => score > *bs,
            None => true,
        };
        if better {
            best = Some((score, path.clone()));
        }
    }
    if best.is_some() {
        return best.map(|(_, p)| p);
    }
    for (_, path) in &candidates {
        if !path.is_dir() {
            continue;
        }
        let score = any_save_file_count(path);
        if score == 0 {
            continue;
        }
        let better = match &best {
            Some((bs, _)) => score > *bs,
            None => true,
        };
        if better {
            best = Some((score, path.clone()));
        }
    }
    best.map(|(_, p)| p)
}

fn effective_data_dir(settings: &Settings) -> PathBuf {
    let chosen = settings.saves_data_dir.trim();
    if !chosen.is_empty() {
        return PathBuf::from(chosen);
    }
    if let Some(best) = find_best_saves_dir(&settings.game_path) {
        return best;
    }
    core_data_dir()
}

/// Where Crown launches the core with its data (saves/settings) and
/// mods: the effective folder (chosen, auto-found, or documented
/// default), every candidate folder with its save/file state, and the
/// mods folder state.
#[tauri::command]
fn saves_status(settings: Settings) -> SavesStatus {
    let core_dir = find_core("")
        .and_then(|p| p.parent().map(|d| d.to_path_buf()))
        .unwrap_or_else(exe_dir);
    let beside = core_dir.join("data");
    let effective = effective_data_dir(&settings);
    let chosen_owned = settings.saves_data_dir.trim().to_string();
    let best = find_best_saves_dir(&settings.game_path);
    let env_set = std::env::var("LARP_DATA_DIR")
        .map(|v| !v.trim().is_empty())
        .unwrap_or(false);
    let source = if !chosen_owned.is_empty() && effective == PathBuf::from(&chosen_owned) {
        "your chosen folder (Saves tab)"
    } else if env_set && effective == core_data_dir() {
        "env override (LARP_DATA_DIR)"
    } else if best.as_ref() == Some(&effective) {
        "auto-found saves"
    } else if effective == beside {
        "beside the core (portable data folder)"
    } else {
        "recommended (%LOCALAPPDATA%\\larp\\data)"
    };
    let save_dirs = find_save_dirs(&effective, 3);
    let save_files = count_files_capped(&effective, 5000);
    let candidates = data_dir_candidates(&settings.game_path)
        .iter()
        .map(|(label, path)| {
            let exists = path.is_dir();
            SaveCandidate {
                label: label.clone(),
                path: path.display().to_string(),
                exists,
                file_count: if exists { count_files_capped(path, 5000) } else { 0 },
                save_files: save_file_count(path),
                save_dirs: find_save_dirs(path, 3).into_iter().take(4).collect(),
                effective: *path == effective,
            }
        })
        .collect();
    let mods_dir = match std::env::var("LARP_MODS_DIR") {
        Ok(v) if !v.trim().is_empty() => PathBuf::from(v.trim()),
        _ => core_dir.join("mods"),
    };
    let mut asi_count = 0usize;
    if mods_dir.is_dir() {
        if let Ok(entries) = fs::read_dir(&mods_dir) {
            for entry in entries.flatten() {
                let p = entry.path();
                let is_asi = p.is_file()
                    && p.extension()
                        .map(|e| e.eq_ignore_ascii_case("asi"))
                        .unwrap_or(false);
                if is_asi {
                    asi_count += 1;
                } else if p.is_dir() {
                    if let Ok(sub) = fs::read_dir(&p) {
                        for se in sub.flatten() {
                            let sp = se.path();
                            if sp.is_file()
                                && sp.extension()
                                    .map(|e| e.eq_ignore_ascii_case("asi"))
                                    .unwrap_or(false)
                            {
                                asi_count += 1;
                            }
                        }
                    }
                }
            }
        }
    }
    SavesStatus {
        data_dir: effective.display().to_string(),
        source: source.to_string(),
        save_files,
        save_dirs,
        candidates,
        mods_dir: mods_dir.display().to_string(),
        mods_exists: mods_dir.is_dir(),
        asi_count,
    }
}

/// Purchasable Crown Places catalog (businesses, shops, food & drink,
/// homes), generated by scripts/make-crown-properties.py and embedded
/// at compile time so no runtime file is needed.
const PROPERTIES_CATALOG_JSON: &str = include_str!("../../../crown-properties-catalog.json");

#[derive(Serialize, Deserialize)]
struct PropertyDef {
    id: String,
    name: String,
    category: String,
    district: String,
    region: String,
    price: u64,
    x: f64,
    y: f64,
    z: f64,
}

#[derive(Deserialize)]
struct PropertiesCatalog {
    #[serde(default)]
    properties: Vec<PropertyDef>,
}

#[derive(Serialize, Deserialize)]
struct CrownPropertiesState {
    cash: u64,
    owned: Vec<String>,
}

impl Default for CrownPropertiesState {
    fn default() -> Self {
        CrownPropertiesState {
            cash: 1_000_000,
            owned: Vec::new(),
        }
    }
}

#[derive(Serialize)]
struct PropertiesStatus {
    cash: u64,
    owned_count: usize,
    owned_value: u64,
    owned: Vec<String>,
    catalog: Vec<PropertyDef>,
}

fn properties_catalog() -> Vec<PropertyDef> {
    serde_json::from_str::<PropertiesCatalog>(PROPERTIES_CATALOG_JSON)
        .map(|c| c.properties)
        .unwrap_or_default()
}

fn properties_state_path() -> PathBuf {
    exe_dir().join("crown-properties.json")
}

fn load_properties_state() -> CrownPropertiesState {
    fs::read_to_string(properties_state_path())
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

fn save_properties_state(state: &CrownPropertiesState) -> Result<(), String> {
    let text =
        serde_json::to_string_pretty(state).map_err(|e| format!("serialize properties: {e}"))?;
    fs::write(properties_state_path(), text)
        .map_err(|e| format!("write {}: {e}", properties_state_path().display()))
}

fn fmt_money(n: u64) -> String {
    let s = n.to_string();
    let bytes = s.as_bytes();
    let mut out = String::new();
    for (i, b) in bytes.iter().enumerate() {
        if i > 0 && (bytes.len() - i) % 3 == 0 {
            out.push(',');
        }
        out.push(*b as char);
    }
    out
}

fn properties_status_inner() -> PropertiesStatus {
    let catalog = properties_catalog();
    let state = load_properties_state();
    let owned_value: u64 = catalog
        .iter()
        .filter(|p| state.owned.contains(&p.id))
        .map(|p| p.price)
        .sum();
    PropertiesStatus {
        cash: state.cash,
        owned_count: state.owned.len(),
        owned_value,
        owned: state.owned,
        catalog,
    }
}

/// Crown property registry: starter cash, owned businesses/homes and
/// the full purchasable catalog. Ownership persists in
/// `crown-properties.json` beside the launcher — the same file the
/// future ViceHook plugin reads in-game (see the README features section).
#[tauri::command]
fn properties_status() -> PropertiesStatus {
    properties_status_inner()
}

#[tauri::command]
fn property_buy(id: String) -> Result<String, String> {
    let catalog = properties_catalog();
    let prop = catalog
        .iter()
        .find(|p| p.id == id)
        .ok_or("Unknown property id.")?;
    let mut state = load_properties_state();
    if state.owned.contains(&id) {
        return Err(format!("You already own {}.", prop.name));
    }
    if state.cash < prop.price {
        return Err(format!(
            "Not enough cash for {} (${}). You have ${}.",
            prop.name,
            fmt_money(prop.price),
            fmt_money(state.cash)
        ));
    }
    state.cash -= prop.price;
    state.owned.push(id.clone());
    save_properties_state(&state)?;
    Ok(format!(
        "Bought {} for ${} — cash left ${}.",
        prop.name,
        fmt_money(prop.price),
        fmt_money(state.cash)
    ))
}

#[tauri::command]
fn property_sell(id: String) -> Result<String, String> {
    let catalog = properties_catalog();
    let prop = catalog
        .iter()
        .find(|p| p.id == id)
        .ok_or("Unknown property id.")?;
    let mut state = load_properties_state();
    if !state.owned.contains(&id) {
        return Err(format!("You don't own {} here.", prop.name));
    }
    let refund = prop.price * 9 / 10;
    state.owned.retain(|o| o != &id);
    state.cash += refund;
    save_properties_state(&state)?;
    Ok(format!(
        "Sold {} for ${} (90% of price) — cash now ${}.",
        prop.name,
        fmt_money(refund),
        fmt_money(state.cash)
    ))
}

#[derive(Serialize)]
struct ErrorReport {
    problems: Vec<String>,
    errors: Vec<String>,
    warnings: Vec<String>,
    hitch_count: u64,
    hitch_samples: Vec<String>,
    files_scanned: Vec<String>,
    lines_scanned: u64,
}

fn strip_ansi(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let mut chars = text.chars();
    while let Some(c) = chars.next() {
        if c == '\x1b' {
            for n in chars.by_ref() {
                if n.is_ascii_alphabetic() {
                    break;
                }
            }
        } else {
            out.push(c);
        }
    }
    out
}

fn read_tail(path: &Path, max_bytes: u64) -> Option<String> {
    use std::io::{Read, Seek, SeekFrom};
    let mut f = fs::File::open(path).ok()?;
    let len = f.metadata().ok()?.len();
    if len > max_bytes {
        f.seek(SeekFrom::Start(len - max_bytes)).ok()?;
    }
    let mut buf = Vec::new();
    f.read_to_end(&mut buf).ok()?;
    Some(String::from_utf8_lossy(&buf).into_owned())
}

fn scrub_paths(text: &str) -> String {
    let mut secrets: Vec<String> = vec![exe_dir().to_string_lossy().into_owned()];
    if let Ok(cwd) = std::env::current_dir() {
        secrets.push(cwd.to_string_lossy().into_owned());
    }
    for var in ["USERPROFILE", "HOME", "LOCALAPPDATA"] {
        if let Ok(v) = std::env::var(var) {
            if !v.trim().is_empty() {
                secrets.push(v);
            }
        }
    }
    let mut out = text.to_string();
    for s in &secrets {
        if !s.is_empty() {
            out = out.replace(s, "<path>");
        }
    }
    out
}

/// Problems scanner: folds every error/warning line from the Crown log
/// and beside-core logs plus setup-level problems (missing core/game/
/// runtimes, low disk, low RAM) into one report so bugs are spotted in
/// one place. Paths scrubbed like diagnostics(). Frame-hitch spam is
/// counted with the worst few samples kept, not listed line by line.
/// Last `key=<number>` value in log text (core stat lines).
fn stat_last_f64(text: &str, key: &str) -> Option<f64> {
    let needle = format!("{key}=");
    let mut found = None;
    for (i, _) in text.match_indices(&needle) {
        let rest = &text[i + needle.len()..];
        let num: String = rest
            .trim_start()
            .chars()
            .take_while(|c| c.is_ascii_digit() || *c == '.' || *c == '-')
            .collect();
        if let Ok(v) = num.parse::<f64>() {
            found = Some(v);
        }
    }
    found
}

/// Last `n` boundary-delimited `key=<number>` values in log text.
fn stat_all_last(text: &str, key: &str, n: usize) -> Vec<f64> {
    let needle = format!("{key}=");
    let bytes = text.as_bytes();
    let mut values = Vec::new();
    for (i, _) in text.match_indices(&needle) {
        // Require a boundary so e.g. "prep_ms" does not match inside
        // "pre_prep_ms".
        if i > 0 && !bytes[i - 1].is_ascii_whitespace() {
            continue;
        }
        let rest = &text[i + needle.len()..];
        let num: String = rest
            .trim_start()
            .chars()
            .take_while(|c| c.is_ascii_digit() || *c == '.' || *c == '-')
            .collect();
        if let Ok(v) = num.parse::<f64>() {
            values.push(v);
        }
    }
    if values.len() > n {
        values.drain(0..values.len() - n);
    }
    values
}

#[tauri::command]
fn error_report() -> ErrorReport {
    let settings = load_settings();
    let setup = setup_status(settings.core_override.clone());
    let mut problems: Vec<String> = Vec::new();
    if !setup.core_found {
        problems.push(
            "Crown core (crown.exe / vodka.exe) not found beside the launcher.".to_string(),
        );
    }
    if setup.game_path.trim().is_empty() {
        problems.push(
            "Game folder not set — use Browse... or Find my game in the Launcher tab."
                .to_string(),
        );
    }
    if !setup.missing_runtime.is_empty() {
        problems.push(format!(
            "Runtime folders missing beside the core: {} (Repair runtimes fetches them).",
            setup.missing_runtime.join(", ")
        ));
    }
    let core_dir = find_core(&settings.core_override)
        .and_then(|p| p.parent().map(|d| d.to_path_buf()))
        .unwrap_or_else(exe_dir);
    if let Some(gb) = free_disk_gb(&core_dir) {
        if gb < 10.0 {
            problems.push(format!(
                "Only {gb:.1} GB free on the core drive — world streaming and the pagefile need room (aim for 20 GB+ on C:)."
            ));
        }
    }
    if let Ok(sys_drive) = std::env::var("SystemDrive") {
        if !sys_drive.trim().is_empty() {
            let root = format!("{}\\", sys_drive.trim());
            if let Some(gb) = free_disk_gb(Path::new(&root)) {
                if gb < 20.0 {
                    problems.push(format!(
                        "Only {gb:.1} GB free on the system drive (C:) — keep ~20 GB free for the pagefile while playing."
                    ));
                }
            }
        }
    }
    let ram = ram_info();
    if ram.total_mb > 0 && ram.free_mb < 4096 {
        problems.push(format!(
            "Only {} MB RAM free right now — close heavy apps before launching.",
            ram.free_mb
        ));
    }

    let mut candidates: Vec<PathBuf> = vec![log_path()];
    for name in ["vodka.log", "larp.log", "core.log"] {
        candidates.push(core_dir.join(name));
    }
    candidates.push(core_dir.join("mods").join("ViceHook.log"));
    candidates.push(core_dir.join("mods").join("ViceTrace.log"));

    let mut errors: Vec<String> = Vec::new();
    let mut warnings: Vec<String> = Vec::new();
    let mut hitch_samples: Vec<String> = Vec::new();
    let mut hitch_count: u64 = 0;
    let mut files_scanned: Vec<String> = Vec::new();
    let mut lines_scanned: u64 = 0;
    for path in &candidates {
        let Some(raw) = read_tail(path, 1_048_576) else {
            continue;
        };
        files_scanned.push(scrub_paths(&path.to_string_lossy()));
        let text = strip_ansi(&raw);
        for line in text.lines() {
            lines_scanned += 1;
            let low = line.to_lowercase();
            let is_hitch = low.contains("hitch:");
            // "crash report: another exception filter took its place"
            // is the handler-install line at every startup, not a crash.
            let is_error = !low.contains("exception filter")
                && (low.contains("error")
                    || low.contains("panic")
                    || low.contains("fatal")
                    || low.contains("crash")
                    || low.contains("exception")
                    || low.contains("access violation")
                    || low.contains("failed to"));
            if is_error {
                errors.push(line.trim().to_string());
            } else if is_hitch {
                hitch_count += 1;
                hitch_samples.push(line.trim().to_string());
                if hitch_samples.len() > 3 {
                    hitch_samples.remove(0);
                }
            } else if low.contains("warn") {
                warnings.push(line.trim().to_string());
            }
        }
    }
    if errors.len() > 60 {
        errors.drain(0..errors.len() - 60);
    }
    if warnings.len() > 60 {
        warnings.drain(0..warnings.len() - 60);
    }
    // Performance doctor: numbers the core itself logged last run
    // (commit limit, RAM/commit headroom, frame-generation output).
    // These pinpoint the classic single-stick low-FPS causes.
    let stat_text = read_tail(&log_path(), 1_048_576)
        .map(|raw| strip_ansi(&raw))
        .unwrap_or_default();
    if let Some(commit) = stat_last_f64(&stat_text, "commit_limit_mb") {
        if commit > 0.0 && commit < 45_000.0 {
            problems.push(format!(
                "Last run commit limit was only {commit:.0} MB — set the C: pagefile to Initial 16384 / Maximum 32768 MB (click Set), then restart Windows. Low commit headroom starves streaming on 16 GB PCs and tanks FPS."
            ));
        }
    }
    if let Some(free) = stat_last_f64(&stat_text, "pc_ram_free_mb") {
        if free > 0.0 && free < 4096.0 {
            problems.push(format!(
                "Last run saw only {free:.0} MB RAM free (pc_ram_free_mb) — close heavy apps before playing and try the Rescue profile in this card. A matched 32 GB RAM kit is the top upgrade for this PC."
            ));
        }
    }
    if let Some(free) = stat_last_f64(&stat_text, "pc_commit_free_mb") {
        if free > 0.0 && free < 4096.0 {
            problems.push(format!(
                "Last run commit headroom was only {free:.0} MB (pc_commit_free_mb) — the bigger C: pagefile (16/32 GB) plus a Windows restart fixes this."
            ));
        }
    }
    let fg_wanted = !settings.frame_generation.trim().is_empty()
        && settings.frame_generation.trim() != "off";
    if fg_wanted {
        if let Some(fg_ms) = stat_last_f64(&stat_text, "dlssfg_ms") {
            if fg_ms == 0.0 {
                problems.push(
                    "Frame generation is switched on in Crown but produced 0.0 ms in the last run — the selected generator never ran (DLSS FG needs RTX 40/50 or Unlock/INT8; on an RTX 3060 use the FSR generator). The Rescue profile in this card sets FSR FG."
                        .to_string(),
                );
            }
        }
    }
    if hitch_count >= 200 {
        problems.push(format!(
            "{hitch_count} hitch lines in the scanned logs — long-frame spikes dominate. Prepare shaders (Full) once, keep ~20 GB free on C:, and use the Rescue profile in this card."
        ));
    }
    // Frame-time anatomy from the hitch lines themselves: where the
    // milliseconds actually go decides which lever helps.
    let dts = stat_all_last(&stat_text, "dt_ms", 60);
    let gpu_waits = stat_all_last(&stat_text, "gpu_wait_ms", 60);
    let preps = stat_all_last(&stat_text, "prep_ms", 60);
    let avg = |v: &[f64]| -> f64 {
        if v.is_empty() { 0.0 } else { v.iter().sum::<f64>() / v.len() as f64 }
    };
    let frame_ms = avg(&dts);
    let gpu_ms = avg(&gpu_waits);
    if frame_ms > 0.0 && gpu_ms > 15.0 && gpu_ms > frame_ms * 0.35 {
        problems.push(format!(
            "Last run frames averaged {frame_ms:.0} ms with ~{gpu_ms:.0} ms GPU wait — GPU-bound now: drop render scale to 2/3 or 1/2 (Graphics card) and/or textures 1–2 levels down. FSR frame generation then doubles presented FPS."
        ));
    }
    let prep_ms = avg(&preps);
    if prep_ms > 12.0 {
        problems.push(format!(
            "Last run streaming prep averaged ~{prep_ms:.0} ms/frame — CPU streaming bound: textures 1–2 levels down, Prepare shaders (Full) once, ~20 GB free on C:, and the Rescue profile in this card."
        ));
    }

    let scrub = |v: Vec<String>| v.into_iter().map(|l| scrub_paths(&l)).collect();
    ErrorReport {
        problems: problems.iter().map(|p| scrub_paths(p)).collect(),
        errors: scrub(errors),
        warnings: scrub(warnings),
        hitch_count,
        hitch_samples: scrub(hitch_samples),
        files_scanned,
        lines_scanned,
    }
}

fn log_tail_text(text: &str, max_chars: usize) -> String {
    let total = text.chars().count();
    if total <= max_chars {
        return text.to_string();
    }
    text.chars().skip(total - max_chars).collect()
}

fn push_json_section<T: Serialize>(out: &mut String, title: &str, value: &T) {
    out.push_str(&format!("\n-- {title} --\n"));
    match serde_json::to_string_pretty(value) {
        Ok(s) => {
            out.push_str(&s);
            out.push('\n');
        }
        Err(e) => out.push_str(&format!("(could not serialize: {e})\n")),
    }
}

/// One pasteable report for support: system, setup, saves, caches,
/// settings and the last run's log in a single string the user can
/// paste into the Crown chat, so improvements can be based on what
/// actually happens on their PC. Nothing here is secret — settings
/// hold only launcher dials and paths.
#[tauri::command]
fn everything_log(settings: Settings) -> String {
    let mut out = String::new();
    let now_secs = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    out.push_str("== Crown everything log ==\n");
    out.push_str(&format!(
        "launcher version: {}\nunix time: {}\n",
        env!("CARGO_PKG_VERSION"),
        now_secs
    ));
    let core_override = settings.core_override.clone();
    let core = find_core(&core_override);
    let core_dir = core
        .as_ref()
        .and_then(|p| p.parent().map(|d| d.to_path_buf()))
        .unwrap_or_else(exe_dir);
    out.push_str(&format!(
        "\n-- folders --\nlauncher exe dir: {}\ncore: {}\ncore data (documented default): {}\neffective data (saves/settings): {}\n",
        exe_dir().display(),
        core.as_ref()
            .map(|p| p.display().to_string())
            .unwrap_or_else(|| "(not found)".to_string()),
        core_data_dir().display(),
        effective_data_dir(&settings).display()
    ));
    for key in ["LARP_DATA_DIR", "LARP_CACHE_DIR", "LARP_MODS_DIR"] {
        let v = std::env::var(key).unwrap_or_default();
        out.push_str(&format!(
            "env {key}: {}\n",
            if v.trim().is_empty() { "(unset)" } else { v.trim() }
        ));
    }
    out.push_str("\n-- branded core (crown.exe patch) --\n");
    {
        let base = exe_dir();
        let stock = [base.join("vodka.exe"), base.join("..").join("vodka.exe")]
            .into_iter()
            .find(|p| p.is_file());
        match stock {
            Some(stock) => {
                let target = stock.with_file_name("crown.exe");
                out.push_str(&format!("stock core: {}\n", stock.display()));
                if target.is_file() {
                    out.push_str(&format!("patched crown.exe: {}\n", target.display()));
                    if let (Ok(sb), Ok(tb)) = (fs::read(&stock), fs::read(&target)) {
                        out.push_str(&format!(
                            "leftover VODKA words in crown.exe: {}\n",
                            count_bytes(&tb, b"VODKA") + count_bytes(&tb, b"Vodka")
                        ));
                        out.push_str(&format!(
                            "CROWN words in crown.exe: {}\n",
                            count_bytes(&tb, b"CROWN") + count_bytes(&tb, b"Crown")
                        ));
                        let fp = patch_fingerprint(&sb);
                        let marker = target.with_file_name("crown-core-patch.txt");
                        let m = fs::read_to_string(&marker).unwrap_or_default();
                        out.push_str(&format!(
                            "patch marker matches stock: {}\n",
                            m.trim() == fp
                        ));
                    }
                } else {
                    out.push_str("patched crown.exe: (not created yet -- created on launch)\n");
                }
            }
            None => {
                out.push_str("no stock vodka.exe beside launcher (custom core path?)\n");
            }
        }
    }
    out.push_str("\n-- mod menu branding (.asi scan, read-only) --\n");
    {
        let mods_dir = match std::env::var("LARP_MODS_DIR") {
            Ok(v) if !v.trim().is_empty() => PathBuf::from(v.trim()),
            _ => core_dir.join("mods"),
        };
        out.push_str(&format!("mods dir: {}\n", mods_dir.display()));
        out.push_str(&format!(
            "patch_mod_branding setting: {}\n",
            settings.patch_mod_branding
        ));
        let mut files = Vec::new();
        collect_asi_files(&mods_dir, 2, &mut files);
        if files.is_empty() {
            out.push_str("(no .asi mods found)\n");
        }
        for f in &files {
            let n = fs::read(f)
                .map(|b| {
                    MOD_BRAND_REPLACEMENTS
                        .iter()
                        .map(|(from, _)| count_bytes(&b, from))
                        .sum::<usize>()
                })
                .unwrap_or(0);
            out.push_str(&format!("{}: {n} brand word(s) left\n", f.display()));
        }
    }
    push_json_section(&mut out, "system", &system_info());
    push_json_section(&mut out, "setup status", &setup_status(core_override.clone()));
    out.push_str("\n-- check setup --\n");
    out.push_str(&check_setup(core_override.clone()));
    out.push('\n');
    push_json_section(&mut out, "saves", &saves_status(settings.clone()));
    push_json_section(&mut out, "caches", &cache_sizes());
    push_json_section(&mut out, "ram", &ram_info());
    push_json_section(&mut out, "frame generation", &fg_status());
    out.push_str("\n-- core config --\n");
    match core_config(core_override) {
        Ok(s) => out.push_str(&s),
        Err(e) => out.push_str(&format!("(core config failed: {e})\n")),
    }
    out.push_str("\n-- diagnostics --\n");
    out.push_str(&diagnostics());
    out.push('\n');
    out.push_str("\n-- crown properties (registry) --\n");
    {
        let ps = properties_status_inner();
        out.push_str(&format!(
            "cash: ${}\nowned count: {}\nowned value: ${}\n",
            fmt_money(ps.cash),
            ps.owned_count,
            fmt_money(ps.owned_value)
        ));
        out.push_str(&format!(
            "owned ids: {}\n",
            if ps.owned.is_empty() {
                "(none)".to_string()
            } else {
                ps.owned.join(", ")
            }
        ));
    }
    push_json_section(&mut out, "settings (all dials)", &settings);
    out.push_str("\n-- crown-last-run.log (tail) --\n");
    match fs::read_to_string(log_path()) {
        Ok(text) => out.push_str(&log_tail_text(&text, 12000)),
        Err(_) => out.push_str("(no log yet)\n"),
    }
    for name in ["vodka.log", "larp.log", "core.log"] {
        let p = core_dir.join(name);
        if let Ok(text) = fs::read_to_string(&p) {
            out.push_str(&format!("\n-- {} (tail) --\n", p.display()));
            out.push_str(&log_tail_text(&text, 8000));
            out.push('\n');
        }
    }
    out
}

/// Opens the saves or mods folder (documented locations: beside-core
/// `data/`/`mods/` in portable installs, else %LOCALAPPDATA%\larp\data;
/// LARP_DATA_DIR / LARP_MODS_DIR overrides win).
#[tauri::command]
fn open_data_folder(kind: String) -> Result<String, String> {
    let core_dir = find_core("")
        .and_then(|p| p.parent().map(|d| d.to_path_buf()))
        .unwrap_or_else(exe_dir);
    let dir = match kind.as_str() {
        "mods" => match std::env::var("LARP_MODS_DIR") {
            Ok(v) if !v.trim().is_empty() => PathBuf::from(v.trim()),
            _ => core_dir.join("mods"),
        },
        _ => match std::env::var("LARP_DATA_DIR") {
            Ok(v) if !v.trim().is_empty() => PathBuf::from(v.trim()),
            _ => {
                let beside = core_dir.join("data");
                if beside.is_dir() {
                    beside
                } else {
                    match std::env::var("LOCALAPPDATA") {
                        Ok(local) if !local.trim().is_empty() => {
                            Path::new(local.trim()).join("larp").join("data")
                        }
                        _ => beside,
                    }
                }
            }
        },
    };
    if !dir.exists() {
        return Err(format!("Folder does not exist yet: {}", dir.display()));
    }
    open_folder(&dir)?;
    Ok(format!("Opened {}", dir.display()))
}

#[derive(Serialize)]
struct RamInfo {
    free_mb: u32,
    total_mb: u32,
}

#[cfg(windows)]
fn ram_info_impl() -> RamInfo {
    #[repr(C)]
    struct MemoryStatusEx {
        dw_length: u32,
        dw_memory_load: u32,
        ull_total_phys: u64,
        ull_avail_phys: u64,
        ull_total_page_file: u64,
        ull_avail_page_file: u64,
        ull_total_virtual: u64,
        ull_avail_virtual: u64,
        ull_avail_extended_virtual: u64,
    }
    extern "system" {
        fn GlobalMemoryStatusEx(m: *mut MemoryStatusEx) -> i32;
    }
    let mut m = MemoryStatusEx {
        dw_length: std::mem::size_of::<MemoryStatusEx>() as u32,
        dw_memory_load: 0,
        ull_total_phys: 0,
        ull_avail_phys: 0,
        ull_total_page_file: 0,
        ull_avail_page_file: 0,
        ull_total_virtual: 0,
        ull_avail_virtual: 0,
        ull_avail_extended_virtual: 0,
    };
    let ok = unsafe { GlobalMemoryStatusEx(&mut m) };
    if ok != 0 && m.ull_total_phys > 0 {
        RamInfo {
            free_mb: (m.ull_avail_phys / (1024 * 1024)) as u32,
            total_mb: (m.ull_total_phys / (1024 * 1024)) as u32,
        }
    } else {
        RamInfo { free_mb: 0, total_mb: 0 }
    }
}

#[cfg(not(windows))]
fn ram_info_impl() -> RamInfo {
    let mut total_mb: u32 = 0;
    let mut free_mb: u32 = 0;
    if let Ok(text) = fs::read_to_string("/proc/meminfo") {
        for line in text.lines() {
            let mut it = line.split_whitespace();
            let key = it.next().unwrap_or("");
            let val_kb: u32 = it.next().and_then(|v| v.parse().ok()).unwrap_or(0);
            match key {
                "MemTotal:" => total_mb = val_kb / 1024,
                "MemAvailable:" => free_mb = val_kb / 1024,
                _ => {}
            }
        }
    }
    RamInfo { free_mb, total_mb }
}

#[tauri::command]
fn ram_info() -> RamInfo {
    ram_info_impl()
}

#[cfg(windows)]
fn parse_csv_line(line: &str) -> Vec<String> {
    let mut fields: Vec<String> = Vec::new();
    let mut cur = String::new();
    let mut in_quotes = false;
    for ch in line.chars() {
        match ch {
            '"' => in_quotes = !in_quotes,
            ',' if !in_quotes => {
                fields.push(cur.trim().to_string());
                cur.clear();
            }
            _ => cur.push(ch),
        }
    }
    fields.push(cur.trim().to_string());
    fields
}

#[cfg(windows)]
fn top_memory_apps_impl() -> Vec<String> {
    let mut cmd = Command::new("tasklist");
    cmd.args(["/FO", "CSV", "/NH"]);
    hide_console(&mut cmd);
    let out = match cmd.output() {
        Ok(o) => o,
        Err(_) => return Vec::new(),
    };
    let text = String::from_utf8_lossy(&out.stdout);
    let mut apps: Vec<(String, u64)> = Vec::new();
    for line in text.lines() {
        let fields = parse_csv_line(line);
        if fields.len() < 5 {
            continue;
        }
        let name = fields[0].clone();
        if name == "System Idle Process" {
            continue;
        }
        let mem_clean = fields[4].replace(',', "");
        let kb: u64 = mem_clean
            .trim_end_matches(" K")
            .trim()
            .parse()
            .unwrap_or(0);
        if kb > 0 {
            apps.push((name, kb));
        }
    }
    apps.sort_by(|a, b| b.1.cmp(&a.1));
    apps.truncate(5);
    apps.iter()
        .map(|(name, kb)| format!("{name} — {} MB", kb / 1024))
        .collect()
}

#[cfg(not(windows))]
fn top_memory_apps_impl() -> Vec<String> {
    Vec::new()
}

/// The five biggest memory users right now (Windows `tasklist`), for
/// the "close heavy apps before playing" moment on 1-stick systems.
#[tauri::command]
fn top_memory_apps() -> Vec<String> {
    top_memory_apps_impl()
}

fn profiles_path() -> PathBuf {
    exe_dir().join("crown-launcher-profiles.json")
}

fn load_profiles() -> std::collections::HashMap<String, Settings> {
    fs::read_to_string(profiles_path())
        .ok()
        .and_then(|text| serde_json::from_str(&text).ok())
        .unwrap_or_default()
}

fn write_profiles(map: &std::collections::HashMap<String, Settings>) -> Result<(), String> {
    let text = serde_json::to_string_pretty(map)
        .map_err(|e| format!("profiles serialise: {e}"))?;
    fs::write(profiles_path(), text).map_err(|e| format!("profiles write: {e}"))
}

#[tauri::command]
fn list_profiles() -> Vec<String> {
    let mut names: Vec<String> = load_profiles().into_keys().collect();
    names.sort();
    names
}

#[tauri::command]
fn save_profile(name: String, settings: Settings) -> Result<String, String> {
    let name = name.trim().to_string();
    if name.is_empty() {
        return Err("Type a profile name first.".into());
    }
    let mut map = load_profiles();
    map.insert(name.clone(), settings);
    write_profiles(&map)?;
    Ok(format!("Saved profile '{name}'."))
}

#[tauri::command]
fn load_profile(name: String) -> Result<Settings, String> {
    load_profiles()
        .get(name.trim())
        .cloned()
        .ok_or_else(|| format!("Profile not found: {}", name.trim()))
}

#[tauri::command]
fn delete_profile(name: String) -> Result<String, String> {
    let name = name.trim().to_string();
    let mut map = load_profiles();
    if map.remove(&name).is_none() {
        return Err(format!("Profile not found: {name}"));
    }
    write_profiles(&map)?;
    Ok(format!("Deleted profile '{name}'."))
}

#[derive(Serialize)]
struct FgStatus {
    dlss: bool,
    fsr: bool,
    xess: bool,
    int8: bool,
}

/// Frame-generation prerequisites beside the core (runtime folders).
#[derive(Serialize)]
struct ModEntry {
    name: String,
    enabled: bool,
    recent: bool,
    size_mb: f64,
}

/// .asi mod files in the mods folder beside the core, newest first.
/// Disabled mods carry a ".disabled" suffix (renamed, never deleted).
#[tauri::command]
fn list_mods() -> Vec<ModEntry> {
    let core_dir = find_core("")
        .and_then(|p| p.parent().map(|d| d.to_path_buf()))
        .unwrap_or_else(exe_dir);
    let dir = core_dir.join("mods");
    let now = std::time::SystemTime::now();
    let mut rows: Vec<(std::time::SystemTime, ModEntry)> = Vec::new();
    if let Ok(rd) = fs::read_dir(&dir) {
        for entry in rd.flatten() {
            let name = entry.file_name().to_string_lossy().into_owned();
            let low = name.to_lowercase();
            let enabled = if low.ends_with(".asi") {
                true
            } else if low.ends_with(".asi.disabled") {
                false
            } else {
                continue;
            };
            let meta = entry.metadata().ok();
            let modified = meta
                .as_ref()
                .and_then(|m| m.modified().ok())
                .unwrap_or(std::time::UNIX_EPOCH);
            let recent = now
                .duration_since(modified)
                .map(|d| d.as_secs() < 30 * 24 * 3600)
                .unwrap_or(false);
            let size_mb = meta.map(|m| m.len() as f64 / 1048576.0).unwrap_or(0.0);
            rows.push((
                modified,
                ModEntry {
                    name,
                    enabled,
                    recent,
                    size_mb,
                },
            ));
        }
    }
    rows.sort_by(|a, b| b.0.cmp(&a.0));
    rows.into_iter().map(|(_, m)| m).collect()
}

/// Enable/disable one .asi mod by renaming it (".disabled" suffix).
/// Reversible, deletes nothing. Only ever touches the mods folder.
#[tauri::command]
fn set_mod_enabled(name: String, enabled: bool) -> Result<String, String> {
    let file = Path::new(&name)
        .file_name()
        .map(|n| n.to_string_lossy().into_owned())
        .unwrap_or_default();
    let low = file.to_lowercase();
    if !(low.ends_with(".asi") || low.ends_with(".asi.disabled")) {
        return Err(format!("Not a mod file: {file}"));
    }
    let core_dir = find_core("")
        .and_then(|p| p.parent().map(|d| d.to_path_buf()))
        .unwrap_or_else(exe_dir);
    let dir = core_dir.join("mods");
    let target = if enabled {
        if low.ends_with(".disabled") {
            file[..file.len() - ".disabled".len()].to_string()
        } else {
            file.clone()
        }
    } else if low.ends_with(".disabled") {
        file.clone()
    } else {
        format!("{file}.disabled")
    };
    if !target.to_lowercase().ends_with(".asi") {
        return Err(format!("Refusing unexpected mod name: {target}"));
    }
    let src = dir.join(&file);
    let dst = dir.join(&target);
    if src == dst {
        return Ok(format!("{} '{target}' (already in that state)", if enabled { "Enabled" } else { "Disabled" }));
    }
    fs::rename(&src, &dst).map_err(|e| format!("mod toggle failed: {e}"))?;
    Ok(format!(
        "{} '{target}'",
        if enabled { "Enabled" } else { "Disabled" }
    ))
}

#[tauri::command]
fn fg_status() -> FgStatus {
    let core_dir = find_core("")
        .and_then(|p| p.parent().map(|d| d.to_path_buf()))
        .unwrap_or_else(exe_dir);
    let has = |name: &str| core_dir.join(name).is_dir();
    FgStatus {
        dlss: has("streamline") && has("dlss"),
        fsr: has("fsr"),
        xess: has("xess"),
        int8: has("dlss-int8"),
    }
}

/// Live VRAM of the running core process (MiB) via nvidia-smi, while
/// the game is up. None when nothing is running or unavailable.
#[tauri::command]
fn running_vram(state: tauri::State<'_, AppState>) -> Option<u32> {
    let pid_guard = state.child_pid.lock().unwrap_or_else(|e| e.into_inner());
    let pid = (*pid_guard)?;
    let mut cmd = Command::new("nvidia-smi");
    cmd.args([
        "--query-compute-apps=pid,used_gpu_memory",
        "--format=csv,noheader,nounits",
    ]);
    hide_console(&mut cmd);
    let out = cmd.output().ok()?;
    if !out.status.success() {
        return None;
    }
    let text = String::from_utf8_lossy(&out.stdout);
    for line in text.lines() {
        let mut parts = line.split(',');
        let p: u32 = parts.next()?.trim().parse().ok()?;
        if p == pid {
            let mb: u32 = parts.next()?.trim().parse().ok()?;
            return Some(mb);
        }
    }
    None
}

fn show_main_window(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.set_focus();
    }
}

fn toggle_main_window(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        if window.is_visible().unwrap_or(false) {
            let _ = window.hide();
        } else {
            let _ = window.show();
            let _ = window.set_focus();
        }
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, shortcut, event| {
                    if event.state() == ShortcutState::Pressed {
                        // Ctrl+Shift+M = in-game investigation marker. It stays
                        // registered while the game runs (F10 is unregistered
                        // then, so its menu keeps the key); the frontend
                        // records a marker only during an investigation
                        // session / launched run and ignores it otherwise.
                        let dbg = format!("{:?}|{:?}|{:?}", shortcut, event.key(), event.modifiers()).to_lowercase();
                        if dbg.contains("keym") || dbg.contains("\"m\"") {
                            let _ = app.emit("crown-marker", "hitch");
                        } else {
                            toggle_main_window(app);
                        }
                    }
                })
                .build(),
        )
        .setup(|app| {
            let _ = app.global_shortcut().register("F10");
            let _ = app.global_shortcut().register("Control+Shift+KeyM");
            use tauri::menu::{Menu, MenuItem};
            let show = MenuItem::with_id(app, "show", "Show Crown (F10)", true, None::<&str>)?;
            let stop = MenuItem::with_id(app, "stop", "Stop game", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit Crown launcher", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show, &stop, &quit])?;
            let mut tray_builder = TrayIconBuilder::new()
                .tooltip("Crown launcher")
                .menu(&menu)
                .on_menu_event(|app, event| match event.id().as_ref() {
                    "show" => show_main_window(app),
                    "stop" => {
                        let state = app.state::<AppState>();
                        let _ = stop_child(&state);
                        let _ = app.global_shortcut().register("F10");
                    }
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click { .. } = event {
                        toggle_main_window(tray.app_handle());
                    }
                });
            if let Some(icon) = app.default_window_icon().cloned() {
                tray_builder = tray_builder.icon(icon);
            }
            tray_builder.build(app)?;
            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .manage(AppState {
            child_pid: Mutex::new(None),
        })
        .invoke_handler(tauri::generate_handler![
            get_core_info,
            load_settings,
            save_settings,
            launch,
            stop_app,
            is_running,
            read_log,
            core_config,
            repair_runtimes,
            pick_game_exe,
            pick_core_exe,
            open_log_folder,
            find_game_candidates,
            check_setup,
            prepare_shaders,
            setup_status,
            cache_sizes,
            clear_cache,
            open_game_folder,
            open_link,
            app_version,
            clear_log,
            system_info,
            diagnostics,
            open_data_folder,
            ram_info,
            top_memory_apps,
            list_profiles,
            save_profile,
            load_profile,
            delete_profile,
            fg_status,
            running_vram,
            quit_app,
            places_status,
            install_crown_places,
            saves_status,
            pick_saves_dir,
            everything_log,
            properties_status,
            property_buy,
            property_sell,
            error_report,
            f10_sync,
            list_mods,
            set_mod_enabled
        ])
        .run(tauri::generate_context!())
        .expect("error while running the Crown launcher");
}
