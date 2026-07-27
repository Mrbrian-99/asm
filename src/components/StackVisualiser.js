export function renderStackVisualiser(cpu) {
  let stackHtml = '';
  const currentRSP = cpu.registers.rsp;
  const currentRBP = cpu.registers.rbp;

  // Show top 8 items of stack (or empty slots)
  for(let i = 0; i < 8; i++) {
    const address = 0xFFFF0000n - BigInt(i * 8);
    const value = cpu.stack[i] !== undefined ? cpu.stack[i] : 0n;
    
    let pointers = [];
    if (address === currentRSP) pointers.push('RSP &rarr;');
    if (address === currentRBP) pointers.push('RBP &rarr;');
    
    stackHtml += `
      <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem; font-family: 'JetBrains Mono', monospace;">
        <div style="width: 80px; text-align: right; color: var(--accent-blue); font-weight: bold; font-size: 0.85rem;">
          ${pointers.join('<br>')}
        </div>
        <div class="card" style="flex: 1; padding: 0.5rem 1rem; border: 1px solid ${pointers.length ? 'var(--accent-green)' : 'var(--border)'}; display: flex; justify-content: space-between;">
          <span style="color: var(--text-secondary); font-size: 0.8rem;">0x${address.toString(16).toUpperCase()}</span>
          <span style="color: ${value ? 'var(--accent-amber)' : 'var(--text-secondary)'};">0x${value.toString(16).padStart(16, '0').toUpperCase()}</span>
        </div>
      </div>
    `;
  }

  return `
    <div style="background: var(--bg-secondary); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border);">
      <h3 style="text-align: center; margin-bottom: 1rem; color: var(--text-secondary);">High Addresses (Bottom of Stack)</h3>
      ${stackHtml}
      <h3 style="text-align: center; margin-top: 1rem; color: var(--text-secondary);">Low Addresses (Top of Stack)</h3>
    </div>
  `;
}
