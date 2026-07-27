export function renderRegisterBank(cpu) {
  const regs = [
    { name: 'rax', hex: cpu.registers.rax.toString(16) },
    { name: 'rbx', hex: cpu.registers.rbx.toString(16) },
    { name: 'rcx', hex: cpu.registers.rcx.toString(16) },
    { name: 'rdx', hex: cpu.registers.rdx.toString(16) },
    { name: 'rsi', hex: cpu.registers.rsi.toString(16) },
    { name: 'rdi', hex: cpu.registers.rdi.toString(16) },
    { name: 'rbp', hex: cpu.registers.rbp.toString(16) },
    { name: 'rsp', hex: cpu.registers.rsp.toString(16) }
  ];

  const renderedRegs = regs.map(r => `
    <div class="card" style="padding: 0.5rem; text-align: center; border: 1px solid var(--border);">
      <div style="font-weight: bold; font-size: 1.1rem; color: var(--text-primary);">${r.name.toUpperCase()}</div>
      <div style="font-family: 'JetBrains Mono', monospace; font-size: 0.9rem; color: var(--accent-green); margin-top: 0.25rem;">
        0x${r.hex.padStart(16, '0').toUpperCase()}
      </div>
    </div>
  `).join('');

  return `
    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem;">
      ${renderedRegs}
    </div>
  `;
}
