# Security policy

## Reporting a problem

Crown runs a game-modification layer and loads publisher DLLs, mods
(`.dll`/`.asi` files in the `mods` folder run with your privileges)
and downloaded runtimes — treat every file it loads as code you chose
to trust, and only ever download Crown from this repository's
Releases, verifying `SHA256SUMS.txt` first. Sites impersonating Crown
or the old VODKA have distributed malware before.

- **Crashes:** open a GitHub issue with the Crown/VODKA version shown
  in the log header, GPU and driver versions, and the generated
  `ViceHook-crash.txt` / `ViceHook.log` attached. Check the version in
  the crash header matches the version you actually ran — a stale
  crash file from an older DLL is a common false alarm.
- **Suspected malicious or tampered downloads, or a vulnerability in
  Crown's scripts/binaries:** please do not post exploit details
  publicly. Contact the maintainer privately via GitHub (open a
  minimal issue asking for a private channel, or use the repository's
  security advisories if enabled) and include affected versions,
  hashes, and reproduction steps.

## Supported versions

Crown is a moving continuation of v0.9.x-era upstream binaries; only
the latest release in this repository is supported. Older VODKA
releases from the abandoned upstream project receive no fixes.
