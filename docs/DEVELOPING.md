# Developing Crown

Crown continues the abandoned **VODKA** fork of `larp` (an Xbox Series
compatibility layer for Vice City). This page records what this checkout
actually contains, what is still missing, and the naming rules that keep
the shipped binaries working. Please read the rebrand rules before
renaming anything.

## What is in this checkout

- Precompiled Windows binaries: `vodka.exe` (core) and
  `vodka-launcher.exe`. Their Rust source is **not** in this checkout.
- Publisher runtime DLLs under `D3D12/`, `dlss/`, `fsr/`, `mfg/`,
  `streamline/`, `xess/`, plus `shader-replace/` (compiled shaders).
  Refresh/repair them with `scripts/get-runtimes.ps1` — every file is
  SHA-256- and Authenticode-verified before it is installed.
- Linux wrapper scripts in `linux/` (`run.sh`, `setup.sh`, `common.sh`)
  and the bundled Kerosene mod under `mods/Kerosene/`.

## Binaries in git — decision pending

This checkout tracks over 500 MB of binaries (publisher SDK
DLLs, the vendored `dlss-int8/`, and the precompiled
`vodka.exe`/`vodka-launcher.exe`; no Git LFS). That makes
clones heavy but keeps the shipped-tree experience the Linux scripts
expect, and `scripts/get-runtimes.ps1` can refresh the SDKs with
hash/signature verification. Options for the first real Crown
release: keep tracking, move the large SDKs to Git LFS (needs owner
quota + a history decision), or go downloader-only once the build
pipeline exists. Until then: do not add new large binaries to git;
refresh existing ones through `get-runtimes.ps1`.

## What is missing (restore work, highest value first)

These upstream files were not carried over when VODKA was abandoned.
Documents that refer to them are being corrected as they are found;
treat any remaining reference as a bug to report, not instructions:

1. **Ported from Vodka Continued (2026-12-27):** the core app
   source (`apps/larp`), six shared crates (`crates/larp-core`,
   `larp-deflate`, `larp-formats`, `larp-opus`, `larp-overlay`,
   `larp-pe` — from the `vodka-continued` org repo), the workspace
   `Cargo.toml`/`Cargo.lock`, `rust-toolchain.toml`, the build/evidence
   scripts (`scripts/check.ps1`, `build-release.ps1`, evidence +
   VIrage tooling, `scripts/tests/*`), `linux/build.sh`,
   `linux/build-native.sh`, `linux/package.py`, docs guides, evals,
   and `mods/Main.asi` now live in this tree (GPL-3.0-or-later;
   provenance in CHANGELOG). **Still not public anywhere:** the
   remaining workspace crates (`larp-loader`, `larp-hle`,
   `larp-shader`, `larp-pipeline`, `larp-game`, `larp-tracy`,
   `larp-ultrawide`) and Vodka Continued's Play-page launcher source
   are not in those repos, so the full core cannot be recompiled
   from published source yet — the root workspace will not resolve
   until those crates exist. `CLAUDE.md` there points at an
   `AGENTS.md` that also was not published (only
   `docs/development/agents.md`).
2. The upstream native-launcher workflow (`.github/workflows/linux.yml`);
   Vodka Continued's `main.yml` and Crown's own `ci.yml` sit locally
   unpushed (sandbox token cannot create workflow files; push from a
   normal machine). Crown's `ci.yml` runs the Linux wrapper tests
   plus a Windows PowerShell parse check on every PR
3. Crown-owned mirrors of the two non-publisher downloads in
   `scripts/get-runtimes.ps1`. The vendored `dlss/nvngx_latewarp.dll`
   already hashes identical to the pinned upstream asset, and the nine
   INT8 files are vendored under `dlss-int8/`, hash-identical to their
   pins (the archive download stays pinned by its whole-zip SHA-256
   until mirrored) — integrity is enforced
   either way, but both sources are outside Crown's control. Mirroring
   was attempted from the agent sandbox and blocked (release-asset
   uploads unreachable there); from a normal machine:

   ```bash
   gh release create latewarp-310.7 dlss/nvngx_latewarp.dll \
     --title "Runtime asset mirror: nvngx_latewarp.dll (310.7)"
   # then set DLSSLATEWARP.Base to
   # https://github.com/kingscottish1/Crown-Vodka-main/releases/download/latewarp-310.7

   # Zip exactly the nine pinned files from dlss-int8/ as
   # dlssg-release-0.4.3-bugfix2-x64.zip (dlssg_sm86.dll,
   # THIRD_PARTY_NOTICES.txt and the dlssg_sm86/ pinned DLLs — not the
   # .ini or logs/), then:
   gh release create dlss-int8-0.4.3-bugfix2 dlssg-release-0.4.3-bugfix2-x64.zip \
     --title "Runtime asset mirror: DLSS INT8 Accelerator 0.4.3-bugfix2"
   # then point DLSSINT8.Archive at this repo's download URL and replace
   # ArchiveSha256 with the new zip's SHA-256
   ```
4. Recompiled binaries under Crown names (see naming rules below) and
   Crown-named release assets. Until then releases keep the legacy
   `vodka-*` asset names.
5. Automated tests beyond the ported suites (linux wrappers,
   `linux/tests/test_package.py`, `scripts/tests/*`, `evals/*`) and
   Crown's `launcher/tests/check-frontend.sh` still need a real
   Windows run: PowerShell scripts, the NSIS installer script
   (`scripts/vodka-setup.nsi`, upstream `vodka-continued-*` binary
   names — adapt when a source build is wired), and the Crown
   launcher itself are parse-checked here at most.

## Things that work today

```powershell
# Windows: download/verify publisher runtimes into this folder
.\scripts\get-runtimes.ps1
```

```bash
# Linux: offline wrapper tests (syntax, core detection, Proton selection)
bash linux/tests/launcher.sh

# Linux: Kerosene installer host-detection tests (kind/is_vodka extraction)
bash linux/tests/kerosene-installer.sh

# Linux: check a shipped tree without launching the game
bash linux/setup.sh --check
```

GitHub Actions (`.github/workflows/ci.yml`) runs the Linux wrapper
tests and parses `scripts/get-runtimes.ps1` under PowerShell on every
push to `main` and every pull request.

## Rebrand naming rules (important)

Product name is **Crown**. "Vice" names — Vice City, ViceHook,
ViceConsole — are intentional and stay.

These legacy names are **load-bearing** for the current precompiled
binaries and must not be renamed in docs/scripts until the binaries are
recompiled:

| Keep as-is | Why |
|---|---|
| `vodka.exe`, `vodka-launcher.exe` | The launcher hardcodes `vodka.exe` as its core; renaming the file alone breaks launching |
| `LARP_*` environment variables | The core binary reads only these names |
| `%LOCALAPPDATA%\larp\`, `.larp-root` | Data/cache location markers the binaries look for |
| `~/.config/vodka/`, `vodka-portable.txt`, `VODKA.desktop` | Paths/names the shipped desktop launcher creates |

Crown's own scripts accept the new name first and the legacy name as a
fallback, so a recompiled Crown core drops in without script changes:

- Core executable: `crown.exe`, fallback `vodka.exe`
  (`core_path` in `linux/common.sh`, `is_vodka()` in the Kerosene
  shell installer)
- Runner: `CROWN_RUNNER`, fallback `VODKA_RUNNER`
- Expected core: `CROWN_EXPECTED_CORE`, fallback `VODKA_EXPECTED_CORE`
- Linux state dirs: `~/.local/share/crown`, `~/.cache/crown` for new
  installs; existing `vodka` directories are honoured when present

Historical material stays historical: old `CHANGELOG.md` entries keep
their upstream issue/PR links and credits, and old benchmark tables
keep the version labels they were measured under. Do not rewrite them
to say "Crown" — that would falsify provenance.

## Known crash report (2026-12-23) — triage notes

`mods/ViceHook-crash.txt` (now gitignored as a runtime artifact)
captured an `0xC0000005` access violation **writing to address
`0x8`** in `nvwgf2umx.dll` — the NVIDIA driver usermode module — at
2026-12-23 13:11:10, with `Kerosene.asi` loaded. The last natives
before the fault are a tight loop of `PLAYER_PED_ID` /
`DOES_ENTITY_EXIST`, plus `IS_PLAYER_SWITCH_IN_PROGRESS` and
`IS_SCREEN_FADED_OUT` — consistent with ped-validity checks during
a character switch. The crash header says ViceHook 0.28.1 while the
same install's `ViceHook.log` shows 0.29.2, so this dump may
predate the shipped DLLs: reproduce fresh before chasing it.

No host or Kerosene source ships in this checkout, so a fix here is
not currently possible. A useful reproducer needs: fresh latest
build + current driver, the exact steps (character switch with
Kerosene on?), a fresh crash dump whose header version matches the
loaded DLL, confirmation there are no duplicate/stale
`ViceHook.dll`/`Kerosene.asi` copies in `mods/`, and an A/B run with
Kerosene removed. If the fault stays inside `nvwgf2umx.dll`, report
it to NVIDIA with the dump attached — likely the fastest fix path.

## Known quirks

- `mods/Kerosene/outfits.ini`: the `jason_undressed` outfit contains a
  single `live:63EEBFA8` token among the usual `=item:category`
  pieces (the same hash also appears as a normal `=63EEBFA8:F8BB65BE`
  piece). It appears to be a marker the Kerosene menu itself writes;
  with no Kerosene source here to confirm, saved outfit data is left
  untouched.

## Building a Crown launcher (next phase)

The shipped `vodka-launcher.exe` is a Tauri single-window app
(GUI settings, runtime downloads, game launching) — see "GUI launcher"
in [../README.md](../README.md) for its current behaviour. Its source
is not in this checkout (missing item 1 above), and it hardcodes
`vodka.exe` as the core it starts. Crown-named binaries (`crown.exe`,
`crown-launcher.exe`) therefore only become shippable once a launcher
that looks for them exists; until then the shipped binaries keep
their legacy filenames (see the naming rules above). Crown's scripts
already prefer `crown.exe` with `vodka.exe` fallback, so a rebuilt
core/launcher pair drops in without script changes.

Two ways there, in order of fidelity:

1. **Recover the upstream source** (GPL-3.0-or-later, same terms).
   As of 2026-12-26 `skuza-oss/vodka` and known forks are deleted
   from GitHub. Remaining leads: the old
   `git.gtahub.st/skuza/vodka` mirror and any community-held copies
   or tarballs. If recovered: switch product strings to Crown,
   make the core lookup `crown.exe`-first, rebuild via the restored
   pipeline.
2. **Write a new minimal Crown launcher** — a v1 Tauri scaffold has
   landed at `launcher/` (vanilla frontend, no background workers;
   low-VRAM preset for RTX 3060-class GPUs; see `launcher/README.md`
   for build steps). It covers
   the essentials first: find/select the core (`crown.exe`, fallback
   `vodka.exe`), pass `LARP_*` settings through, launch `run`, show
   log output, link to the docs. Match the current launcher's
   behaviour as described in the README; grow from there. Follow-up
   production hardening (launcher 1.0.0): running-state guards, CSP +
   capability fixes, dev server, full icons, lockfile, static contract
   tests, and a Windows CI build job in `.github/workflows/ci.yml`
   (maintainer push still pending). First compile gate: Windows
   `launcher/build.ps1` or that CI job.

Either way: keep shipping and testing the current binaries as-is
until a Crown launcher exists. Do not rename the `.exe` files.

## Crown Places / activities roadmap

User-facing places exist today as data: the Kerosene locations
table (1,414 entries: 94 Homes & Apartments, 332 Businesses &
Other, 216 Shops, 161 Food & Drink, 90 Hotels & Motels, ...)
drives Kerosene's Teleport > Locations. Crown's **Install /
refresh Crown Places** button merges that table into the installed
Kerosene `locations.txt` (idempotent by id, backup-once); Crown
never edits game files. Positions are community-placed
(gtadb.org, CC BY 4.0) and approximate until fixed in game via
Locations > Fix Last Location (`locations_fixes.txt`).

Next steps, in order:
1. **Scenario pack:** capture real NPC scenario hashes in game
   (ViceHook console: `` ` `` then `trace TASK_START_SCENARIO*`,
   read ViceTrace.log) at homes/businesses and add them to
   Kerosene's `scenarios.txt` so peds lean/sit/fish/work there.
2. **ViceHook plugin economy (the real "buy a house / run a
   business"):** custom plugin DLL (Rust/C++ against the ViceHook
   plugin surface beside ViceHook.dll) implementing buy/rent,
   daily income ticks, staff/customers via scenarios, and save
   persistence in the core data dir. Needs a Windows build/test
   loop on a real install — cannot be built or verified in a
   headless sandbox; start only after the launcher's first local
   compile passes. Entry points: Kerosene locations (where),
   scenarios (who), ViceHook.ini ([keys] reload_key=Insert).
3. **Crown UI follow-ups:** show locations_fixes.txt count,
   one-click "apply my fixes back to the pack", per-place notes.

## Never commit

`.gitignore` covers runtime logs, crash dumps (`*-crash.txt`), the MFG
status file, installer locks and `Kerosene-backup/`. These contain
per-machine absolute paths and regenerate every run. If a change shows
any of them in `git status`, stop and fix the ignore rule instead of
committing around it.
