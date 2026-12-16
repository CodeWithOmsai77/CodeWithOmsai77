# Animated SystemVerilog workspace

A React + TypeScript demo of an RV32I-inspired hardware-design editor, stored within the GitHub profile repository.

The animated README asset lives at [../assets/riscv-editor.svg](../assets/riscv-editor.svg). GitHub READMEs do not execute React or JavaScript; the SVG provides the native, scalable, looping README animation. The React version is an interactive preview of the same concept.

## Run locally

```bash
cd animated-banner
npm install
npm run dev
```

To build: `npm run build`.

## Scenes

1. Arithmetic logic unit (`alu.sv`)
2. 32 × 32-bit register file (`register_file.sv`)
3. Processor integration sketch (`rv32i_core.sv`)

**Engineering accuracy:** This is an illustrative editor animation, not a working RV32I CPU implementation. The core sketch intentionally omits decode, branch control, register-file integration, memory interfaces, and program-counter logic. The terminal commands and status text are visual demonstrations; no simulation, synthesis, lint result, timing closure, or silicon implementation is claimed.

The artwork does not require a separate repository, hosting service, external fonts, or external image assets.
