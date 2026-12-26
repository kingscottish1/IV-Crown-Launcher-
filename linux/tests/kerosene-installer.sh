#!/usr/bin/env bash
# Offline tests for the Kerosene installer's host detection.
#
# Extracts the pure helper functions (lower/full/has) plus kind() and
# is_vodka() from mods/Kerosene/updater/install.sh and checks them
# against fake install folders. Sourcing the installer itself would
# run its interactive main flow, hence the extraction.
#
# Covers the Crown rebrand behaviour: a crown.exe core is detected and
# classified Crown, while legacy vodka.exe / vodka-rdna folders keep
# classifying exactly as before.
set -euo pipefail

root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd -P)
installer="$root/mods/Kerosene/updater/install.sh"

pass() { printf 'ok - %s\n' "$*"; }
fail() { printf 'FAIL - %s\n' "$*" >&2; exit 1; }

bash -n "$installer" || fail "syntax error in $installer"
pass 'install.sh syntax'

tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
fns="$tmp/fns.sh"
: > "$fns"
for fn in lower full has kind is_vodka; do
    awk -v fn="$fn" '$0 ~ "^"fn"\\(\\)" {f=1} f {print} f && /^\}/ {f=0}' \
        "$installer" >> "$fns" || fail "extraction of $fn() failed"
done
grep -q '^kind()' "$fns" || fail 'extraction did not produce kind()'
grep -q 'crown' "$fns" || fail 'extracted code has no crown handling'
pass 'extracted kind()/is_vodka() from install.sh'

mkdir -p "$tmp/crown" "$tmp/vodka" "$tmp/both" "$tmp/empty" \
         "$tmp/larp_crown_launcher" "$tmp/larp_vodka_launcher" \
         "$tmp/rdna" "$tmp/binlayout/bin"
touch "$tmp/crown/crown.exe" \
      "$tmp/vodka/vodka.exe" \
      "$tmp/both/crown.exe" "$tmp/both/vodka.exe" \
      "$tmp/larp_crown_launcher/larp.exe" "$tmp/larp_crown_launcher/crown-launcher.exe" \
      "$tmp/larp_vodka_launcher/larp.exe" "$tmp/larp_vodka_launcher/vodka-launcher.exe" \
      "$tmp/rdna/vodka.exe" \
      "$tmp/binlayout/bin/vodka.exe"
printf '# vodka-rdna\n' > "$tmp/rdna/README.md"

# check NAME DIR EXPECTED_KIND EXPECTED_IS_VODKA [EXPECTED_VODKA_SUFFIX]
# EXPECTED_KIND may be '' to skip the kind assertion (bin/ layout).
check() {
    local name=$1 dir=$2 want_kind=$3 want=$4 suffix=${5:-}
    if (
        source "$fns"
        kind "$dir"
        [ -z "$want_kind" ] || [ "$KIND" = "$want_kind" ]
        if is_vodka "$dir"; then got=yes; else got=no; fi
        [ "$got" = "$want" ]
        [ -n "$suffix" ] || exit 0
        [[ $VODKA == *"$suffix" ]]
    ); then
        pass "$name"
    else
        fail "$name (want KIND='${want_kind:-*}' is_vodka=$want VODKA suffix='$suffix')"
    fi
}

check 'crown.exe folder -> Crown, detected'        "$tmp/crown"             Crown      yes
check 'vodka.exe folder -> Vodka, detected'        "$tmp/vodka"             Vodka      yes
check 'crown.exe + vodka.exe -> Crown preferred'   "$tmp/both"              Crown      yes
check 'empty folder -> not a Crown/Vodka folder'   "$tmp/empty"             larp       no
check 'larp.exe + crown-launcher.exe -> Crown'     "$tmp/larp_crown_launcher" Crown    yes
check 'larp.exe + vodka-launcher.exe -> Vodka'     "$tmp/larp_vodka_launcher" Vodka    yes
check 'vodka-rdna README still wins over Vodka'    "$tmp/rdna"              vodka-rdna yes
check 'bin/vodka.exe layout -> bin folder found'   "$tmp/binlayout"         ''         yes '/bin'

if (source "$fns"; is_vodka "$tmp/crown/crown.exe"); then
    pass 'crown.exe file path -> detected'
else
    fail 'crown.exe file path not detected'
fi

printf '\nAll Kerosene installer tests passed.\n'
