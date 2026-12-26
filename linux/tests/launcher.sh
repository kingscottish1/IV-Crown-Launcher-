#!/usr/bin/env bash
# Offline smoke tests for the Linux wrapper scripts.
# No Wine/Proton, GPU or game files required. Run from anywhere:
#   bash linux/tests/launcher.sh
set -euo pipefail

root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd -P)
cd "$root"

pass() { printf 'ok - %s\n' "$*"; }
fail() { printf 'FAIL - %s\n' "$*" >&2; exit 1; }

# 1. Every wrapper script must at least parse.
for script in linux/common.sh linux/run.sh linux/setup.sh linux/tests/launcher.sh; do
    bash -n "$script" || fail "syntax error in $script"
done
pass 'shell syntax (common.sh, run.sh, setup.sh, launcher.sh)'

# 2. layout() must prefer crown.exe and fall back to the legacy vodka.exe
#    that current builds ship (the launcher hardcodes that filename).
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
mkdir -p "$tmp/linux" "$tmp/shader-replace"
cp linux/common.sh "$tmp/linux/common.sh"
printf 'x' > "$tmp/shader-replace/smoke.dxil"

core_in() { # $1 = core filename to place in the fake tree
    rm -f "$tmp/crown.exe" "$tmp/vodka.exe"
    printf 'x' > "$tmp/$1"
    (source "$tmp/linux/common.sh"; layout; printf '%s' "${core_path##*/}")
}
[[ $(core_in crown.exe) == crown.exe ]] || fail 'layout() did not pick crown.exe'
pass 'layout() prefers crown.exe'
[[ $(core_in vodka.exe) == vodka.exe ]] || fail 'layout() did not fall back to vodka.exe'
pass 'layout() falls back to legacy vodka.exe'
rm -f "$tmp/crown.exe" "$tmp/vodka.exe"
if (source "$tmp/linux/common.sh"; layout) 2>/dev/null; then
    fail 'layout() should die when no core executable exists'
fi
pass 'layout() dies when no core executable exists'

# 3. find_proton() must pick the newest GE-Proton (version-tuple compare,
#    including the patch component, not lexicographic order).
fake_home=$tmp/home
for v in GE-Proton11-16 GE-Proton12-1 GE-Proton9-99; do
    d=$fake_home/.local/share/Steam/compatibilitytools.d/$v
    mkdir -p "$d"
    printf '#!/bin/sh\n' > "$d/proton"
    chmod +x "$d/proton"
done
picked=$(HOME=$fake_home bash -c 'source "$1"; find_proton' _ "$tmp/linux/common.sh")
[[ ${picked##*/} == GE-Proton12-1 ]] || fail "find_proton picked ${picked##*/}, expected GE-Proton12-1"
pass 'find_proton selects the newest GE-Proton'

# 4. The launcher's private layout interface must report the actual core.
if [[ -f crown.exe || -f vodka.exe ]]; then
    # --print-layout separates fields with NULs; translate before capturing.
    core_reported=$(bash linux/setup.sh --print-layout | tr '\0' '\n' | head -n 1)
    case ${core_reported##*/} in
        crown.exe|vodka.exe) pass "--print-layout reports ${core_reported##*/}" ;;
        *) fail "--print-layout reported '$core_reported'" ;;
    esac
else
    printf 'skip - no core executable in this tree, skipping --print-layout check\n'
fi

# 5. runner_paths() must default new installs to crown dirs, honour
#    existing legacy vodka dirs, and accept the VODKA_RUNNER alias.
make_fake_pe() { # minimal file passing is_x64_pe(): MZ, PE sig, AMD64, PE32+
    printf 'MZ' > "$1"
    dd if=/dev/zero bs=1 count=58 >> "$1" 2>/dev/null
    printf '\100\000\000\000' >> "$1"          # PE header offset = 64
    printf 'PE\000\000\144\206' >> "$1"        # signature + machine 0x8664
    dd if=/dev/zero bs=1 count=18 >> "$1" 2>/dev/null
    printf '\013\002' >> "$1"                  # optional-header magic 0x20b
}
mkdir -p "$tmp/xdgdata/vodka" "$tmp/xdgcache" "$tmp/prefix/drive_c/windows/system32" "$tmp/prefix/dosdevices"
ln -s / "$tmp/prefix/dosdevices/z:"
for dll in d3d12 d3d12core dxgi; do
    make_fake_pe "$tmp/prefix/drive_c/windows/system32/$dll.dll"
done
runner_env() { # $1 = extra env assignments, evaluated in the subshell
    env -i PATH="$PATH" HOME="$tmp/home3" XDG_DATA_HOME="$tmp/xdgdata" \
        XDG_CACHE_HOME="$tmp/xdgcache" WINEPREFIX="$tmp/prefix" WINE=/bin/true $1 \
        bash -c 'source "$1"; runner_paths; printf "%s|%s|%s" "$data" "$cache" "$runner"' \
        _ "$tmp/linux/common.sh"
}
legacy=$(runner_env 'CROWN_RUNNER=wine')
[[ $legacy == "$tmp/xdgdata/vodka/data|"* ]] || fail "legacy vodka data dir not honoured: $legacy"
[[ $legacy == *'|wine' ]] || fail "CROWN_RUNNER=wine not honoured: $legacy"
pass 'runner_paths honours legacy vodka data dir + CROWN_RUNNER'
alias_run=$(runner_env 'VODKA_RUNNER=wine')
[[ $alias_run == *'|wine' ]] || fail "legacy VODKA_RUNNER alias broken: $alias_run"
pass 'runner_paths still accepts legacy VODKA_RUNNER'
rmdir "$tmp/xdgdata/vodka" 2>/dev/null || mv "$tmp/xdgdata/vodka" "$tmp/xdgdata/vodka.gone"
fresh=$(runner_env 'CROWN_RUNNER=wine')
[[ $fresh == "$tmp/xdgdata/crown/data|"* ]] || fail "new installs should default to crown data dir: $fresh"
pass 'runner_paths defaults new installs to crown data dir'

# 6. run.sh help must work without any setup.
bash linux/run.sh --help >/dev/null || fail 'run.sh --help failed'
pass 'run.sh --help'

printf '\nAll launcher wrapper tests passed.\n'
