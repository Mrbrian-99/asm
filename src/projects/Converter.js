import { completeProject } from '../state.js';
import { t } from '../i18n/index.js';

export function renderConverter() {
  return `
    <div style="display: flex; gap: 2rem; flex-wrap: wrap;">
      <div style="flex: 2; min-width: 300px;">
        <h1 class="glow-text">${t('converter.title')}</h1>
        <p style="color: var(--text-secondary); margin-bottom: 2rem;">${t('projects.convDesc')}</p>
        
        <div class="card" style="margin-bottom: 1.5rem; display: flex; flex-direction: column; gap: 1rem;">
          <div>
            <label style="display: block; margin-bottom: 0.5rem; color: var(--accent-green);">Decimal (Base 10)</label>
            <input type="number" id="conv-dec" placeholder="0" style="width: 100%; background: var(--bg-primary); border: 1px solid var(--accent-green); color: var(--text-primary); padding: 0.75rem; font-family: 'JetBrains Mono', monospace; font-size: 1.2rem;" />
          </div>
          
          <div>
            <label style="display: block; margin-bottom: 0.5rem; color: var(--accent-blue);">Hexadecimal (Base 16)</label>
            <input type="text" id="conv-hex" placeholder="0x0" style="width: 100%; background: var(--bg-primary); border: 1px solid var(--accent-blue); color: var(--text-primary); padding: 0.75rem; font-family: 'JetBrains Mono', monospace; font-size: 1.2rem;" />
          </div>
          
          <div>
            <label style="display: block; margin-bottom: 0.5rem; color: var(--accent-amber);">Binary (Base 2)</label>
            <input type="text" id="conv-bin" placeholder="0b0" style="width: 100%; background: var(--bg-primary); border: 1px solid var(--accent-amber); color: var(--text-primary); padding: 0.75rem; font-family: 'JetBrains Mono', monospace; font-size: 1.2rem;" />
          </div>
        </div>
        
        <div class="card" style="background: rgba(0,0,0,0.2);">
          <h3 style="margin-bottom: 1rem; font-size: 1rem;">Conversion Breakdown</h3>
          <pre id="conv-steps" style="font-family: 'JetBrains Mono', monospace; font-size: 0.85rem; color: var(--text-secondary); white-space: pre-wrap;">Type a number to see how it's calculated.</pre>
        </div>
      </div>
      
      <div style="flex: 1; min-width: 300px;">
        <div class="card" style="height: 100%; background: var(--bg-secondary);">
          <h3 style="margin-bottom: 1rem;">Assembly Logic (Dec &rarr; Hex)</h3>
          <pre class="code-block" style="font-size: 0.8rem; background: var(--bg-primary); height: calc(100% - 3rem);"><code>; Equivalent Assembly (converter.asm)
; Decimal to Hex using shifts
mov rax, [number]
mov rcx, 16      ; 16 hex digits (64-bit)

.hex_loop:
  rol rax, 4       ; Rotate top 4 bits to bottom
  mov rbx, rax
  and rbx, 0x0F    ; Mask out everything else
  
  ; Convert to ASCII
  cmp rbx, 9
  jle .is_digit
  add rbx, 7       ; Adjust for A-F (ASCII trick)
.is_digit:
  add rbx, '0'
  
  ; Store character
  ; ...
  dec rcx
  jnz .hex_loop</code></pre>
        </div>
      </div>
    </div>
  `;
}

export function initConverter() {
  const decInput = document.getElementById('conv-dec');
  const hexInput = document.getElementById('conv-hex');
  const binInput = document.getElementById('conv-bin');
  const stepsEl = document.getElementById('conv-steps');
  
  if (!decInput) return;

  function updateFromDecimal(valStr) {
    if (valStr === '') {
      hexInput.value = '';
      binInput.value = '';
      stepsEl.textContent = "Type a number to see how it's calculated.";
      return;
    }
    
    try {
      const val = BigInt(valStr);
      
      hexInput.value = '0x' + val.toString(16).toUpperCase();
      
      // Group binary into nibbles
      let binStr = val.toString(2);
      let groupedBin = '';
      for (let i = binStr.length - 1, j = 0; i >= 0; i--, j++) {
        if (j > 0 && j % 4 === 0) groupedBin = ' ' + groupedBin;
        groupedBin = binStr[i] + groupedBin;
      }
      binInput.value = '0b' + groupedBin;
      
      // Generate steps (simulating decimal to hex)
      let steps = `Converting ${val} to Hex:\n`;
      let temp = val;
      const hexChars = '0123456789ABCDEF';
      let hexResult = '';
      
      if (temp === 0n) {
        steps += `  0 / 16 = 0, remainder 0 → '0'\n`;
      } else {
        while (temp > 0n) {
          const rem = Number(temp % 16n);
          temp = temp / 16n;
          hexResult = hexChars[rem] + hexResult;
          steps += `  Divide by 16: Quotient = ${temp}, Remainder = ${rem} → '${hexChars[rem]}'\n`;
        }
      }
      
      steps += `\nResult: 0x${hexResult || '0'}`;
      stepsEl.textContent = steps;
      
      completeProject('converter', 75);
    } catch (e) {
      stepsEl.textContent = 'Invalid number — keep typing or clear the field.';
    }
  }

  decInput.addEventListener('input', (e) => updateFromDecimal(e.target.value));
  
  hexInput.addEventListener('input', (e) => {
    let valStr = e.target.value.replace(/^0x/i, '').replace(/\s+/g, '').trim();
    if (valStr === '') return updateFromDecimal('');
    if (!/^[0-9a-fA-F]+$/.test(valStr)) {
      stepsEl.textContent = 'Invalid hex — use digits 0-9 and A-F.';
      return;
    }
    try {
      const val = BigInt('0x' + valStr);
      decInput.value = val.toString();
      updateFromDecimal(val.toString());
    } catch (e) {
      stepsEl.textContent = 'Invalid hex value.';
    }
  });
  
  binInput.addEventListener('input', (e) => {
    let valStr = e.target.value.replace(/^0b/i, '').replace(/\s+/g, '').trim();
    if (valStr === '') return updateFromDecimal('');
    if (!/^[01]+$/.test(valStr)) {
      stepsEl.textContent = 'Invalid binary — use only 0 and 1.';
      return;
    }
    try {
      const val = BigInt('0b' + valStr);
      decInput.value = val.toString();
      updateFromDecimal(val.toString());
    } catch (e) {
      stepsEl.textContent = 'Invalid binary value.';
    }
  });
}
