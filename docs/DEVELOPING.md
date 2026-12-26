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

## What is missing (restore work, highest value first)

These upstream files were not carried over when VODKA was abandoned.
Documents that refer to them are being corrected as they are found;
treat any remaining reference as a bug to report, not instructions:

1. Rust source tree, `rust-toolchain.toml`, `scripts/check.ps1`,
   `scripts/build-release.ps1`, `scripts/tests/build-release.ps1`
2. `linux/build.sh`, `linux/build-native.sh`, `linux/package.py` and
   the upstream native-launcher workflow (`.github/workflows/linux.yml`).
   Crown's own `.github/workflows/ci.yml` meanwhile runs the Linux
   wrapper tests plus a Windows PowerShell parse check on every PR
3. A Crown-owned mirror of `nvngx_latewarp.dll` — `scripts/get-runtimes.ps1`
   still downloads it from the abandoned upstream author's
   `skuza-oss/vodka-runtimes` release. The pinned SHA-256 + NVIDIA
   Authenticode checks enforce integrity, but the asset can disappear;
   mirror it under the Crown org and update `DLSSLATEWARP.Base`.
   (`DLSSINT8` similarly comes from a third-party fork; same treatment.)
4. Recompiled binaries under Crown names (see naming rules below) and
   Crown-named release assets. Until then releases keep the legacy
   `vodka-*` asset names.
5. Automated tests beyond `linux/tests/launcher.sh` (see below).

## Things that work today

```powershell
# Windows: download/verify publisher runtimes into this folder
.\scripts\get-runtimes.ps1
```

```bash
# Linux: offline wrapper tests (syntax, core detection, Proton selection)
bash linux/tests/launcher.sh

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

## Never commit

`.gitignore` covers runtime logs, crash dumps (`*-crash.txt`), the MFG
status file, installer locks and `Kerosene-backup/`. These contain
per-machine absolute paths and regenerate every run. If a change shows
any of them in `git status`, stop and fix the ignore rule instead of
committing around it.
