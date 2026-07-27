import { CodeEditor } from '../components/CodeEditor.js';
import { CPU } from '../simulator/cpu.js';
import { Executor } from '../simulator/executor.js';

let activeEditor = null;

export default function renderEditor() {
  // Tear down any previous CodeMirror instance before re-init
  if (activeEditor) {
    try { activeEditor.destroy?.(); } catch (_) { /* ignore */ }
    activeEditor = null;
  }

  setTimeout(initEditor, 0);

  return `
    <div style="display: flex; height: calc(100vh - 120px); gap: 1rem;">
      <!-- Left Panel: Editor -->
      <div style="flex: 3; display: flex; flex-direction: column; background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-md); overflow: hidden;">
        <div style="padding: 1rem; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; background: var(--bg-secondary);">
          <div style="display: flex; gap: 0.5rem; align-items: center;">
            <i data-lucide="code-2" style="color: var(--accent-blue);"></i>
            <span style="font-weight: 600;">Code Playground</span>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <button id="editor-run-btn" class="btn btn-primary" style="padding: 0.25rem 0.75rem;"><i data-lucide="play" style="width: 16px;"></i> Run</button>
            <button id="editor-step-btn" class="btn btn-secondary" style="padding: 0.25rem 0.75rem;"><i data-lucide="step-forward" style="width: 16px;"></i> Step</button>
            <button id="editor-reset-btn" class="btn btn-ghost" style="padding: 0.25rem 0.75rem;"><i data-lucide="rotate-ccw" style="width: 16px;"></i> Reset</button>
          </div>
        </div>
        <div id="editor-container" style="flex: 1; overflow: hidden;"></div>
      </div>
      
      <!-- Right Panel: Feedback -->
      <div style="flex: 2; display: flex; flex-direction: column; gap: 1rem; overflow-y: auto;">
        
        <!-- Output -->
        <div class="card" style="flex: 1; display: flex; flex-direction: column;">
          <h3 style="font-size: 1rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;"><i data-lucide="terminal" style="width: 16px;"></i> Output</h3>
          <pre id="editor-output" class="code-block" style="flex: 1; margin: 0; min-height: 100px; white-space: pre-wrap;">Ready...</pre>
        </div>
        
        <!-- Registers -->
        <div class="card">
          <h3 style="font-size: 1rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;"><i data-lucide="cpu" style="width: 16px;"></i> Registers</h3>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem; font-family: 'JetBrains Mono', monospace; font-size: 0.85rem;" id="editor-registers">
          </div>
        </div>
        
      </div>
    </div>
  `;
}

function initEditor() {
  const container = document.getElementById('editor-container');
  if (!container) return;

  // Avoid double-init if navigated away/back quickly
  if (container.dataset.initialized === '1' && container.querySelector('.cm-editor')) {
    return;
  }
  container.dataset.initialized = '1';
  container.innerHTML = '';

  const initialCode = `; Welcome to the Assembly Playground!
; Try writing some x64 instructions here

mov rax, 42
add rax, 10
sub rax, 2
shl rax, 1

; You can run or step through this code!`;

  const editor = new CodeEditor(container, initialCode);
  activeEditor = editor;
  const cpu = new CPU();
  const executor = new Executor(cpu);

  const outputEl = document.getElementById('editor-output');
  const registersEl = document.getElementById('editor-registers');
  const runBtn = document.getElementById('editor-run-btn');
  const stepBtn = document.getElementById('editor-step-btn');
  const resetBtn = document.getElementById('editor-reset-btn');

  if (!outputEl || !registersEl || !runBtn || !stepBtn || !resetBtn) return;

  const formatReg = (value) => {
    try {
      const n = BigInt(value);
      const hex = (n < 0n ? (1n << 64n) + n : n).toString(16).padStart(16, '0').toUpperCase();
      return '0x' + hex.slice(-16);
    } catch {
      return '0x????????';
    }
  };

  cpu.onChange = () => {
    const regs = ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rbp', 'rsp', 'rip'];
    registersEl.innerHTML = regs.map(r => `
      <div style="display: flex; justify-content: space-between; background: rgba(0,0,0,0.2); padding: 2px 6px; border-radius: 3px; border: 1px solid var(--border);">
        <span style="color: var(--text-secondary); font-weight: bold;">${r.toUpperCase()}</span>
        <span style="color: var(--accent-green);">${formatReg(cpu.registers[r])}</span>
      </div>
    `).join('');

    registersEl.innerHTML += `
      <div style="grid-column: span 2; display: flex; justify-content: center; gap: 1rem; margin-top: 0.5rem; padding-top: 0.5rem; border-top: 1px solid var(--border);">
        <span style="color: ${cpu.flags.ZF ? 'var(--accent-green)' : 'var(--text-secondary)'}">ZF</span>
        <span style="color: ${cpu.flags.SF ? 'var(--accent-green)' : 'var(--text-secondary)'}">SF</span>
      </div>
    `;

    outputEl.textContent = cpu.stdout || 'Ready...';
  };

  cpu.notifyChange();

  runBtn.onclick = () => {
    try {
      const code = editor.getCode();
      if (!code.trim()) {
        cpu.stdout = 'Nothing to run — editor is empty.';
        cpu.notifyChange();
        return;
      }
      executor.load(code);
      cpu.stdout = 'Running...\n';
      while (executor.step()) { /* run to completion */ }
      if (!cpu.stdout.includes('[Error')) {
        cpu.stdout += '\nFinished.';
      }
    } catch (e) {
      cpu.stdout += `\nCrash: ${e.message}`;
    }
    cpu.notifyChange();
  };

  stepBtn.onclick = () => {
    try {
      if (executor.steps === 0 || Number(cpu.registers.rip) >= executor.program.length) {
        const code = editor.getCode();
        if (!code.trim()) {
          cpu.stdout = 'Nothing to step — editor is empty.';
          cpu.notifyChange();
          return;
        }
        executor.load(code);
        cpu.stdout = 'Stepping...\n';
      }
      const running = executor.step();
      if (!running && !cpu.stdout.includes('[Error')) {
        cpu.stdout += '\nFinished.';
      }
    } catch (e) {
      cpu.stdout += `\nCrash: ${e.message}`;
    }
    cpu.notifyChange();
  };

  resetBtn.onclick = () => {
    try {
      executor.load(editor.getCode());
      cpu.stdout = 'Ready...';
    } catch (e) {
      cpu.stdout = `Reset failed: ${e.message}`;
    }
    cpu.notifyChange();
  };
}
