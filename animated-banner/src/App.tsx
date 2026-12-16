import { useEffect, useState } from "react";

type Scene = { tab: string; heading: string; code: string; output: string };

const scenes: Scene[] = [
  {
    tab: "alu.sv",
    heading: "01 / ARITHMETIC LOGIC UNIT",
    code: `module rv32_alu (
    input  logic [31:0] operand_a,
    input  logic [31:0] operand_b,
    input  logic [3:0]  alu_control,
    output logic [31:0] alu_result
);
    always_comb begin
        unique case (alu_control)
            4'b0000: alu_result = operand_a + operand_b;
            4'b0001: alu_result = operand_a - operand_b;
            4'b0010: alu_result = operand_a & operand_b;
            4'b0011: alu_result = operand_a | operand_b;
            4'b0100: alu_result = operand_a ^ operand_b;
            default: alu_result = '0;
        endcase
    end
endmodule`,
    output: "[DEMO] Arithmetic and logic datapath",
  },
  {
    tab: "register_file.sv",
    heading: "02 / REGISTER FILE",
    code: `module register_file (
    input  logic        clk,
    input  logic        write_en,
    input  logic [4:0]  rs1, rs2, rd,
    input  logic [31:0] write_data,
    output logic [31:0] read_a, read_b
);
    logic [31:0] registers [0:31];

    always_ff @(posedge clk) begin
        if (write_en && rd != 5'd0)
            registers[rd] <= write_data;
    end

    assign read_a = rs1 == 0 ? '0 : registers[rs1];
    assign read_b = rs2 == 0 ? '0 : registers[rs2];
endmodule`,
    output: "[DEMO] 32 x 32-bit integer register file",
  },
  {
    tab: "rv32i_core.sv",
    heading: "03 / CORE INTEGRATION",
    code: `module rv32i_core (
    input  logic        clk, rst_n,
    input  logic [31:0] instruction,
    output logic [31:0] pc
);
    logic [31:0] rs1_data, rs2_data;
    logic [31:0] alu_result;
    logic [3:0]  alu_control;

    rv32_alu u_alu (
        .operand_a   (rs1_data),
        .operand_b   (rs2_data),
        .alu_control (alu_control),
        .alu_result  (alu_result)
    );
    // Illustration: remaining datapath omitted
endmodule`,
    output: "[DEMO] Processor integration sketch",
  },
];

const keywords = /^(module|endmodule|input|output|logic|always_comb|always_ff|begin|end|case|endcase|default|assign|if|else|unique|posedge)$/;
const tokens = /(\/\/.*$|\b(?:module|endmodule|input|output|logic|always_comb|always_ff|begin|end|case|endcase|default|assign|if|else|unique|posedge)\b|\d+'[bhdo][\da-fA-F_]+|\b(?:rv32_alu|register_file|rv32i_core)\b)/gm;
function syntax(line: string) {
  return line.split(tokens).map((token, index) => {
    const style = token.startsWith("//") ? "comment"
      : keywords.test(token) ? "keyword"
      : /^\d+'/.test(token) ? "number"
      : /^(rv32_alu|register_file|rv32i_core)$/.test(token) ? "symbol" : "";
    return <span className={style} key={index}>{token}</span>;
  });
}

const PERIOD_MS = 24000;
export default function App() {
  const [elapsed, setElapsed] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    const onChange = () => setReducedMotion(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const start = performance.now();
    const timer = window.setInterval(() => {
      setElapsed((performance.now() - start) % PERIOD_MS);
    }, 32);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const sceneIndex = reducedMotion ? 0 : Math.min(2, Math.floor(elapsed / 8000));
  const localTime = elapsed % 8000;
  const scene = scenes[sceneIndex];
  const visibleChars = reducedMotion ? scene.code.length
    : Math.min(scene.code.length, Math.floor(scene.code.length * Math.min(localTime / 6400, 1)));
  const lines = scene.code.slice(0, visibleChars).split("\n");

  return (
    <main className="page">
      <div className="workspace">
        <header className="topbar">
          <div className="dots"><i/><i/><i/></div>
          <span>RV32I · SYSTEMVERILOG WORKSPACE</span>
          <span className="top-status">ARCHITECTURE CONCEPT</span>
        </header>
        <div className="workarea">
          <nav className="activity"><span>◇</span><span>⌕</span><span>⑂</span></nav>
          <aside className="explorer">
            <h2>EXPLORER</h2>
            <div>▾ RV32I_CORE</div>
            <div className="folder">▾ rtl</div>
            {["rv32i_core.sv", "alu.sv", "register_file.sv", "decoder.sv", "control.sv"].map((file) => (
              <div key={file} className={file === scene.tab ? "file selected" : "file"}>◇ {file}</div>
            ))}
            <div className="folder">▾ verification</div>
            <div className="file">◇ tb_core.sv</div>
            <div className="folder">▸ synthesis</div>
            <div className="file">◇ Makefile</div>
          </aside>
          <section className="editor">
            <div className="tabbar"><span>◇ {scene.tab}</span><span>{scene.heading}</span></div>
            <div className="codearea" aria-label={"Illustrative code in " + scene.tab}>
              {lines.map((line, i) => (
                <div className="code-line" key={i}>
                  <span className="line-number">{i + 1}</span>
                  <span className="source">{syntax(line)}{i === lines.length - 1 && <b className="caret"/>}</span>
                </div>
              ))}
            </div>
            <div className="terminal">
              <div className="terminal-heading">TERMINAL</div>
              <div><span className="prompt">$</span> verilator --lint-only --sv rtl/*.sv</div>
              <div className="demo">{scene.output}</div>
              <div className="notice">PREVIEW ONLY · NO COMPILATION OR SIMULATION EXECUTED</div>
            </div>
          </section>
        </div>
        <footer className="statusbar"><span>⑂ main &nbsp; SystemVerilog</span><span>RV32I architecture concept · UTF-8</span></footer>
      </div>
      <p className="caption">RTL DESIGN &nbsp;/&nbsp; FUNCTIONAL VERIFICATION &nbsp;/&nbsp; ASIC IMPLEMENTATION</p>
    </main>
  );
}
