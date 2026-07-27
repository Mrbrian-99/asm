export function renderMemoryViewer(cpu, startAddress = 0x1000n) {
  let hexDump = '';
  
  // Render 4 rows of 16 bytes
  for (let i = 0; i < 4; i++) {
    const rowAddr = startAddress + BigInt(i * 16);
    let hexBytes = '';
    let asciiBytes = '';
    
    for (let j = 0; j < 16; j++) {
      const addr = rowAddr + BigInt(j);
      // Read byte from CPU memory. For MVP, we simulate byte-addressable memory by reading 64-bit blocks and masking, 
      // but CPU memory in MVP is simply mapped by address string. This is simplified.
      const val = Number(cpu.readMemory(addr)) & 0xFF; 
      
      hexBytes += val.toString(16).padStart(2, '0').toUpperCase() + ' ';
      if (j === 7) hexBytes += ' '; // Middle gap
      
      // Printable ASCII?
      if (val >= 32 && val <= 126) {
        asciiBytes += String.fromCharCode(val);
      } else {
        asciiBytes += '.';
      }
    }
    
    hexDump += `
      <div style="display: flex; gap: 1.5rem; line-height: 1.5;">
        <span style="color: var(--accent-blue);">${rowAddr.toString(16).padStart(16, '0').toUpperCase()}</span>
        <span style="color: var(--accent-green); flex: 1;">${hexBytes}</span>
        <span style="color: var(--text-primary);">${asciiBytes.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>
      </div>
    `;
  }

  return `
    <div class="code-block" style="font-size: 0.85rem; overflow-x: auto;">
      <div style="display: flex; gap: 1.5rem; border-bottom: 1px solid var(--border); padding-bottom: 0.5rem; margin-bottom: 0.5rem; color: var(--text-secondary); font-weight: bold;">
        <span style="width: 135px;">Address</span>
        <span style="flex: 1;">Hex</span>
        <span style="width: 140px;">ASCII</span>
      </div>
      ${hexDump}
    </div>
  `;
}
