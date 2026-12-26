# Contributing to Crown

Crown is the community continuation of the abandoned VODKA fork of
`larp`. Thanks for helping keep it alive — please keep these rules in
mind; several exist because breaking them silently breaks installs:

- **Verify downloads.** Only ever run files whose SHA-256 matches
  `SHA256SUMS.txt` from the same release. The same goes for anything
  `scripts/get-runtimes.ps1` downloads: new runtime entries must pin a
  SHA-256 hash and, where the publisher signs, an Authenticode signer.
- **Respect the naming rules** in [docs/DEVELOPING.md](docs/DEVELOPING.md).
  In particular, do not rename `vodka.exe`/`vodka-launcher.exe`,
  `LARP_*` variables, or `%LOCALAPPDATA%\larp\` in docs or scripts
  until the binaries are recompiled — the shipped launcher hardcodes
  `vodka.exe` as its core. New Crown names should be accepted first,
  with the legacy name kept as a fallback.
- **No per-machine files in git.** Logs, crash dumps, the MFG status
  JSON, installer locks and backup folders are covered by `.gitignore`;
  do not force-add them. Likewise, don't commit new large binaries —
  publisher DLLs belong to `scripts/get-runtimes.ps1`, not to git.
- **Run the checks you can.** `bash linux/tests/launcher.sh` must pass
  for any change under `linux/` (CI runs it, plus a PowerShell parse
  check of `scripts/get-runtimes.ps1` and a check that the Kerosene
  locales carry no legacy product name, on every PR). There is no Windows build in this
  checkout yet; call out untested PowerShell/batch changes in your PR
  description.
- **Keep history honest.** Credits, upstream links and benchmark
  labels in old changelog entries describe work that really happened
  under those names. Add new entries; don't rewrite old ones.

For bugs, open an issue with your Crown version, GPU/driver, and the
relevant log (see [SECURITY.md](SECURITY.md) for crash dumps). For
anything involving the game itself: Crown ships no game files and
never will — bring your own copy of the title.
