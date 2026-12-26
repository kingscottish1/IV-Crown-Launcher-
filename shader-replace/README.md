# shader-replace/

Compiled replacement shaders for the Crown core: one
`<hash>.compute.dxil` per shader, with optional `.interface` and
`.views` sidecar files describing the shader's inputs.

Rules:

- **Keep this folder beside the core executable** (`crown.exe`, or the
  currently shipped `vodka.exe`) when moving or updating a build.
  Crown looks for `shader-replace/` next to the core first; the
  `LARP_SHADER_REPLACE` environment variable overrides the location.
- **Keep it version-matched to the core.** The core and these shaders
  are built together. In particular, pre-v0.9.0 shaders use an 8-bit
  lighting-tile layout while v0.9.0+ cores use a 9-bit layout; mixing
  them causes horizontal shadow striping and broken lighting. Always
  restore the core and this folder together from the same release.
- **Do not edit these files by hand.** They are build outputs of the
  shader pipeline (restoration of that pipeline is tracked in
  [../docs/DEVELOPING.md](../docs/DEVELOPING.md)). If the launcher
  reports a missing folder, re-extract the complete portable ZIP
  instead of creating files here.
