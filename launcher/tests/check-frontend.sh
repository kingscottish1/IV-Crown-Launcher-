#!/usr/bin/env bash
# Static contract checks for the Crown launcher (no Rust toolchain needed).
#
# Catches the breakage class a first Windows build would otherwise surface
# late: JS referencing element IDs that don't exist in index.html, invoke()
# calls with no matching Rust command, #[tauri::command] functions missing
# from generate_handler![...], version drift between Cargo.toml /
# tauri.conf.json / package.json, and missing bundle icons.
#
# Usage: bash launcher/tests/check-frontend.sh   (from anywhere)
set -u

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MAIN_JS="$ROOT/frontend/src/main.js"
INDEX="$ROOT/frontend/index.html"
MAIN_RS="$ROOT/src-tauri/src/main.rs"
CONF="$ROOT/src-tauri/tauri.conf.json"

fail=0
ok()   { echo "ok   - $1"; }
bad()  { echo "FAIL - $1"; fail=$((fail + 1)); }

# 1. JS syntax (frontend + dev server)
if command -v node >/dev/null 2>&1; then
  if node --check "$MAIN_JS" 2>/dev/null; then ok "node --check frontend/src/main.js"; else bad "node --check frontend/src/main.js"; fi
  if node --check "$ROOT/frontend/serve.mjs" 2>/dev/null; then ok "node --check frontend/serve.mjs"; else bad "node --check frontend/serve.mjs"; fi
else
  bad "node not found (required by launcher/tests/check-frontend.sh)"
fi

# 2. Every $("id") in main.js exists in index.html
ids=$(grep -oE '\$\("[A-Za-z0-9_-]+"' "$MAIN_JS" | sed -E 's/\$\("//; s/"//' | sort -u)
extra_ids="preset resolution frameRate pacing"
missing=""
for id in $ids $extra_ids; do
  grep -q "id=\"$id\"" "$INDEX" || missing="$missing $id"
done
if [ -z "$missing" ]; then ok "all JS element IDs exist in index.html"; else bad "missing element IDs:$missing"; fi

# 3. Every invoke("cmd") has a Rust fn cmd(
cmds=$(grep -oE 'invoke\("[a-z_]+"' "$MAIN_JS" | sed -E 's/invoke\("//; s/"//' | sort -u)
missing=""
for c in $cmds; do
  grep -qE "^fn $c\(|^async fn $c\(" "$MAIN_RS" || missing="$missing $c"
done
if [ -z "$missing" ]; then ok "every invoke() target exists in main.rs"; else bad "invoke() targets missing in Rust:$missing"; fi

# 4. Every #[tauri::command] fn is registered in generate_handler
registered=$(grep -A3 '#\[tauri::command\]' "$MAIN_RS" | grep -oE 'fn [a-z_]+\(' | sed -E 's/fn ([a-z_]+)\(/\1/' | sort -u)
missing=""
for c in $registered; do
  grep -qE "^[[:space:]]*$c,?$" "$MAIN_RS" || missing="$missing $c"
done
if [ -z "$missing" ]; then ok "every #[tauri::command] is registered"; else bad "unregistered commands:$missing"; fi

# 5. Version sync across Cargo.toml / tauri.conf.json / package.json
cargo_v=$(grep -m1 '^version' "$ROOT/src-tauri/Cargo.toml" | sed -E 's/.*"([^"]+)".*/\1/')
conf_v=$(grep -m1 '"version"' "$CONF" | sed -E 's/.*"version": *"([^"]+)".*/\1/')
pkg_v=$(grep -m1 '"version"' "$ROOT/package.json" | sed -E 's/.*"version": *"([^"]+)".*/\1/')
if [ -n "$cargo_v" ] && [ "$cargo_v" = "$conf_v" ] && [ "$cargo_v" = "$pkg_v" ]; then
  ok "versions in sync ($cargo_v)"
else
  bad "version drift: Cargo=$cargo_v conf=$conf_v package=$pkg_v"
fi

# 6. Bundle icons listed in tauri.conf.json exist and are non-empty
icon_list=$(grep -oE '"icons/[^"]+"' "$CONF" | tr -d '"')
missing=""
for icon in $icon_list; do
  [ -s "$ROOT/src-tauri/$icon" ] || missing="$missing $icon"
done
if [ -z "$missing" ]; then ok "bundle icons present"; else bad "missing icons:$missing"; fi

# 7. JSON configs parse (when python3 is available)
if command -v python3 >/dev/null 2>&1; then
  if python3 -m json.tool "$CONF" >/dev/null 2>&1 \
     && python3 -m json.tool "$ROOT/package.json" >/dev/null 2>&1 \
     && python3 -m json.tool "$ROOT/src-tauri/capabilities/default.json" >/dev/null 2>&1; then
    ok "JSON configs parse"
  else
    bad "JSON config parse failure"
  fi
else
  echo "skip - python3 not found (JSON parse check)"
fi

# 8. Legacy VODKA links banned; creator socials (if present) allowlisted
legacy_hits=$(grep -rniE 'vodka\.build|fluxer|ko-fi|discord|twitter\.com' "$ROOT/frontend" || true)
social_hits=$(grep -rniE 'tiktok\.com|facebook\.com' "$ROOT/frontend" | grep -vE 'kingscottish1live|facebook\.com/KingScottishWully([^A-Za-z0-9]|$)' || true)
if [ -n "$legacy_hits$social_hits" ]; then
  bad "non-creator/legacy social link found in frontend"
else
  ok "only creator social links in frontend (no legacy links)"
fi

# 9. F9/F10 kingscottish colours + F10 live sync wiring
if grep -q "KINGSCOTTISH_OVERLAY_THEME" "$MAIN_RS" \
   && grep -q 'value="kingscottish"' "$INDEX" \
   && grep -q "f10_sync" "$MAIN_JS" \
   && ! grep -q "Crown Matrix" "$INDEX" "$MAIN_JS"; then
  ok "kingscottish F9/F10 colours + F10 sync-back wired"
else
  bad "kingscottish F9/F10 colours or f10_sync wiring missing"
fi

# 10. Readability / keyboard / summary markers
if grep -q "focus-visible" "$ROOT/frontend/src/styles.css" \
   && grep -q "prefers-reduced-motion" "$ROOT/frontend/src/styles.css" \
   && grep -q 'id="launchSummary"' "$INDEX" \
   && grep -q "markCustom" "$MAIN_JS" \
   && grep -q "updateLaunchSummary" "$MAIN_JS" \
   && grep -q "undoDeleteProfileBtn" "$INDEX"; then
  ok "readability, focus rings, Custom-marking and launch summary wired"
else
  bad "readability/keyboard/summary marker missing"
fi

# 11. Performance doctor + rescue profile wiring
if grep -q "commit_limit_mb" "$MAIN_RS" \
   && grep -q "stat_last_f64" "$MAIN_RS" \
   && grep -q 'id="rescueProfileBtn"' "$INDEX" \
   && grep -q "rescueProfileBtn" "$MAIN_JS" \
   && grep -q "frame_generator: \"fsr\"" "$MAIN_JS"; then
  ok "performance doctor + rescue profile wired"
else
  bad "performance doctor or rescue wiring missing"
fi

# 12. FG auto-fallback + frame-anatomy doctor
if grep -q "dlss_fg_supported" "$MAIN_RS" \
   && grep -q "effective_fg_generator" "$MAIN_RS" \
   && grep -q "stat_all_last" "$MAIN_RS"; then
  ok "FG FSR auto-fallback + frame-anatomy doctor wired"
else
  bad "FG auto-fallback or frame-anatomy doctor missing"
fi

# 13. Home / simple presets / change summary / perf check markers
if grep -q 'id="homeLaunchBtn"' "$INDEX" \
   && grep -q "simple-preset-btn" "$INDEX" \
   && grep -q 'id="changeSummaryBar"' "$INDEX" \
   && grep -q 'id="perfCheckBtn"' "$INDEX" \
   && grep -q 'id="tileSetup"' "$INDEX" \
   && grep -q "updateHome" "$MAIN_JS" \
   && grep -q "showChangeSummary" "$MAIN_JS" \
   && grep -q "togglePerfCheck" "$MAIN_JS"; then
  ok "home screen, simple presets, change summary, tiles and perf check wired"
else
  bad "home/simple/change/perf wiring missing"
fi

# 14. Health check / SSD / mod testing / recovery markers
if grep -q "game_drive_media" "$MAIN_RS" \
   && grep -q "fn list_mods" "$MAIN_RS" \
   && grep -q 'id="healthCheckBtn"' "$INDEX" \
   && grep -q 'id="modTestList"' "$INDEX" \
   && grep -q 'id="crashSummary"' "$INDEX" \
   && grep -q "launchWithoutModsTest" "$MAIN_JS" \
   && grep -q "applyLoadingMode" "$MAIN_JS" \
   && grep -q "crown.lastCrashReport" "$MAIN_JS"; then
  ok "health check, SSD warning, mod testing and recovery wired"
else
  bad "health/SSD/mod-test/recovery marker missing"
fi

# 16. Benchmark route / one-change loop / crash recovery / mod-combo markers
if grep -q 'id="benchRunBtn"' "$INDEX" \
   && grep -q 'id="benchRouteStart"' "$INDEX" \
   && grep -q 'id="crashRecoveryBar"' "$INDEX" \
   && grep -q 'id="crashRestorePrevBtn"' "$INDEX" \
   && grep -q 'id="modComboSingleBtn"' "$INDEX" \
   && grep -q "crown.benchRuns" "$MAIN_JS" \
   && grep -q "benchVerdict" "$MAIN_JS" \
   && grep -q "onGameExited" "$MAIN_JS" \
   && grep -q "finishModCombo" "$MAIN_JS" \
   && grep -q "restorePendingPrevious" "$MAIN_JS"; then
  ok "benchmark route loop, crash recovery and mod-combo tester wired"
else
  bad "benchmark/recovery/mod-combo marker missing"
fi

# 17. Investigation mode markers (hotkey, telemetry, milestones, drive compare)
if grep -q 'id="invToggleBtn"' "$INDEX" \
   && grep -q 'id="benchDriveSel"' "$INDEX" \
   && grep -q 'id="invReport"' "$INDEX" \
   && grep -q "crown-marker" "$MAIN_RS" \
   && grep -q "Control+Shift+KeyM" "$MAIN_RS" \
   && grep -q "crown.invSession" "$MAIN_JS" \
   && grep -q "telemetryTrend" "$MAIN_JS" \
   && grep -q "worldVisibleSec" "$MAIN_JS" \
   && grep -q "buildInvestigationReport" "$MAIN_JS"; then
  ok "investigation mode (hotkey marker, telemetry, milestones, drive compare) wired"
else
  bad "investigation mode marker missing"
fi

if [ "$fail" -gt 0 ]; then
  echo "check-frontend: $fail failure(s)"
  exit 1
fi
echo "check-frontend: all checks passed"
