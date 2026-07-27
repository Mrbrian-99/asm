import { completeProject } from '../state.js';
import { t } from '../i18n/index.js';

export function renderXorCipher() {
  return `
    <div style="display: flex; gap: 2rem; flex-wrap: wrap;">
      <div style="flex: 2; min-width: 300px;">
        <h1 class="glow-text">${t('xor.title')}</h1>
        <p style="color: var(--text-secondary); margin-bottom: 2rem;">A XOR B XOR B = A.</p>
        
        <div class="card" style="margin-bottom: 1.5rem;">
          <div style="margin-bottom: 1rem;">
            <label style="display: block; margin-bottom: 0.5rem; color: var(--text-secondary);">${t('xor.plaintext')}:</label>
            <textarea id="xor-input" style="width: 100%; height: 100px; background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary); padding: 0.5rem; font-family: 'JetBrains Mono', monospace;"></textarea>
          </div>
          
          <div style="margin-bottom: 1.5rem;">
            <label style="display: block; margin-bottom: 0.5rem; color: var(--text-secondary);">${t('xor.key')}:</label>
            <input type="text" id="xor-key" value="SECRET" style="width: 100%; background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary); padding: 0.5rem; font-family: 'JetBrains Mono', monospace;" />
          </div>
          
          <div style="display: flex; gap: 1rem;">
            <button id="btn-encrypt" class="btn btn-primary" style="flex: 1;"><i data-lucide="lock"></i> ${t('xor.encrypt')}</button>
            <button id="btn-decrypt" class="btn btn-secondary" style="flex: 1;"><i data-lucide="unlock"></i> ${t('xor.decrypt')}</button>
          </div>
        </div>
        
        <div class="card">
          <label style="display: block; margin-bottom: 0.5rem; color: var(--text-secondary);">${t('xor.result')}:</label>
          <pre id="xor-output" class="code-block" style="min-height: 100px; margin: 0;"></pre>
        </div>
      </div>
      
      <div style="flex: 1; min-width: 300px;">
        <div class="card" style="height: 100%; background: var(--bg-secondary);">
          <h3 style="margin-bottom: 1rem;">Assembly Logic</h3>
          <pre class="code-block" style="font-size: 0.8rem; background: var(--bg-primary); height: calc(100% - 3rem);"><code>; Equivalent Assembly (encrypt loop)
mov rsi, input_buf
mov rdi, output_buf
mov rbx, key_buf
mov rcx, 0      ; String index
mov rdx, 0      ; Key index

.encrypt_loop:
  mov al, [rsi+rcx] ; Get char
  cmp al, 0         ; End of string?
  je .done
  
  mov ah, [rbx+rdx] ; Get key char
  cmp ah, 0         ; End of key?
  jne .do_xor
  mov rdx, 0        ; Reset key index
  mov ah, [rbx+rdx]
  
.do_xor:
  xor al, ah        ; The magic happens!
  mov [rdi+rcx], al ; Save encrypted char
  
  inc rcx
  inc rdx
  jmp .encrypt_loop</code></pre>
        </div>
      </div>
    </div>
  `;
}

export function initXorCipher() {
  const inputEl = document.getElementById('xor-input');
  const keyEl = document.getElementById('xor-key');
  const outputEl = document.getElementById('xor-output');
  const encryptBtn = document.getElementById('btn-encrypt');
  const decryptBtn = document.getElementById('btn-decrypt');

  if (!inputEl || !keyEl || !outputEl || !encryptBtn || !decryptBtn) return;
  
  encryptBtn.addEventListener('click', () => {
    const text = inputEl.value;
    const key = keyEl.value;
    if (!text) {
      window.showToast?.('Enter plaintext to encrypt', 'warning');
      return;
    }
    if (!key) {
      window.showToast?.('Enter an encryption key', 'warning');
      return;
    }
    
    let result = '';
    for (let i = 0; i < text.length; i++) {
      const xored = text.charCodeAt(i) ^ key.charCodeAt(i % key.length);
      result += xored.toString(16).padStart(2, '0').toUpperCase() + ' ';
    }
    outputEl.textContent = result.trim();
    completeProject('xor', 75);
  });
  
  decryptBtn.addEventListener('click', () => {
    const hexText = inputEl.value.trim().replace(/\s+/g, '');
    const key = keyEl.value;
    if (!hexText) {
      window.showToast?.('Enter hex ciphertext to decrypt', 'warning');
      return;
    }
    if (!key) {
      window.showToast?.('Enter the decryption key', 'warning');
      return;
    }
    if (hexText.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hexText)) {
      window.showToast?.('Invalid hex — use pairs like "4A 2F"', 'error');
      return;
    }
    
    let result = '';
    for (let i = 0; i < hexText.length; i += 2) {
      const byte = parseInt(hexText.slice(i, i + 2), 16);
      if (Number.isNaN(byte)) {
        window.showToast?.('Invalid hex byte in ciphertext', 'error');
        return;
      }
      const keyIdx = (i / 2) % key.length;
      const xored = byte ^ key.charCodeAt(keyIdx);
      result += String.fromCharCode(xored);
    }
    outputEl.textContent = result;
    completeProject('xor', 75);
  });
}
