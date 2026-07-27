import { CodeEditor } from '../components/CodeEditor.js';
import { CPU } from '../simulator/cpu.js';
import { Executor } from '../simulator/executor.js';
import { t } from '../i18n/index.js';

let activeEditor = null;
let activeCpu = null;

const EXAMPLES = {
  basics: `; Arithmetic basics
mov rax, 42
add rax, 10
sub rax, 2
shl rax, 1
; RAX should be 100 (0x64)`,

  loop: `; Count from 1 to 5 in RBX
mov rcx, 5
xor rbx, rbx
count:
  inc rbx
  dec rcx
  jnz count
; RBX = 5, RCX = 0`,

  stack: `; Stack push / pop
mov rax, 111
mov rbx, 222
push rax
push rbx
pop rcx      ; RCX = 222
pop rdx      ; RDX = 111`,

  compare: `; Compare and branch
mov rax, 10
mov rbx, 20
cmp rax, rbx
jl less
mov rcx, 0
jmp done
less:
  mov rcx, 1
done:
nop
; RCX = 1 because 10 < 20`,

  hello: `; sys_write "Hi\\n" from memory
; Store bytes at address 0x1000
mov byte [0x1000], 'H'
mov byte [0x1001], 'i'
mov byte [0x1002], 10

mov rax, 1          ; sys_write
mov rdi, 1          ; stdout
mov rsi, 0x1000     ; buffer
mov rdx, 3          ; length
syscall

mov rax, 60         ; sys_exit
xor rdi, rdi
syscall`,

  xorcipher: `; XOR each byte with key 0x42
mov byte [0x2000], 'A'
mov byte [0x2001], 'B'
mov byte [0x2002], 'C'

mov al, [0x2000]
xor al, 0x42
mov [0x2000], al

mov al, [0x2001]
xor al, 0x42
mov [0x2001], al

mov al, [0x2002]
xor al, 0x42
mov [0x2002], al
; Memory 0x2000.. now holds encrypted bytes`
};

export default function renderEditor() {
  if (activeEditor) {
    try { activeEditor.destroy(); } catch (_) { /* ignore */ }
    activeEditor = null;
  }

  requestAnimationFrame(() => initEditor());

  return `
    <div class="playground" style="display: flex; flex-direction: column; height: calc(100vh - 120px); gap: 1rem; min-height: 520px;">
      <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; justify-content: space-between;">
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <i data-lucide="code-2" style="color: var(--accent-blue);"></i>
          <h1 style="margin: 0; font-size: 1.25rem;">${t('editor.title')}</h1>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;">
          <label style="color: var(--text-secondary); font-size: 0.85rem;">${t('editor.example')}</label>
          <select id="editor-example" style="background: var(--bg-secondary); color: var(--text-primary); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 0.35rem 0.5rem; font-family: inherit;">
            <option value="basics">${t('editor.arithmetic')}</option>
            <option value="loop">${t('editor.loop')}</option>
            <option value="stack">${t('editor.stack')}</option>
            <option value="compare">${t('editor.compare')}</option>
            <option value="hello">${t('editor.hello')}</option>
            <option value="xorcipher">${t('editor.xor')}</option>
          </select>
          <button id="editor-run-btn" class="btn btn-primary" style="padding: 0.35rem 0.85rem;"><i data-lucide="play" style="width: 16px;"></i> ${t('editor.run')}</button>
          <button id="editor-step-btn" class="btn btn-secondary" style="padding: 0.35rem 0.85rem;"><i data-lucide="step-forward" style="width: 16px;"></i> ${t('editor.step')}</button>
          <button id="editor-reset-btn" class="btn btn-ghost" style="padding: 0.35rem 0.85rem;"><i data-lucide="rotate-ccw" style="width: 16px;"></i> ${t('editor.reset')}</button>
        </div>
      </div>

      <div style="display: flex; flex: 1; gap: 1rem; min-height: 0;">
        <div style="flex: 3; display: flex; flex-direction: column; background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-md); overflow: hidden; min-height: 0;">
          <div id="editor-container" style="flex: 1; min-height: 0; height: 100%;"></div>
          <div id="editor-current" style="padding: 0.5rem 1rem; border-top: 1px solid var(--border); font-family: 'JetBrains Mono', monospace; font-size: 0.8rem; color: var(--text-secondary); background: var(--bg-secondary);">
            Next: —
          </div>
        </div>

        <div style="flex: 2; display: flex; flex-direction: column; gap: 1rem; overflow-y: auto; min-width: 280px;">
          <div class="card" style="flex: 1; display: flex; flex-direction: column; min-height: 140px;">
            <h3 style="font-size: 1rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;"><i data-lucide="terminal" style="width: 16px;"></i> ${t('editor.output')}</h3>
            <pre id="editor-output" class="code-block" style="flex: 1; margin: 0; min-height: 100px; white-space: pre-wrap;">Ready. Click Run or Step.</pre>
          </div>

          <div class="card">
            <h3 style="font-size: 1rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;"><i data-lucide="cpu" style="width: 16px;"></i> ${t('editor.registers')}</h3>
            <div id="editor-registers" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem; font-family: 'JetBrains Mono', monospace; font-size: 0.8rem;"></div>
          </div>

          <div class="card">
            <h3 style="font-size: 1rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;"><i data-lucide="layers" style="width: 16px;"></i> ${t('editor.stackPanel')}</h3>
            <div id="editor-stack" style="font-family: 'JetBrains Mono', monospace; font-size: 0.8rem; color: var(--text-secondary); min-height: 2rem;">Empty</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function formatReg(value) {
  try {
    const n = BigInt(value) & 0xFFFFFFFFFFFFFFFFn;
    return '0x' + n.toString(16).padStart(16, '0').toUpperCase();
  } catch {
    return '0x????????????????';
  }
}

function initEditor() {
  const container = document.getElementById('editor-container');
  if (!container) return;

  if (activeEditor) {
    try { activeEditor.destroy(); } catch (_) { /* ignore */ }
  }

  container.innerHTML = '';

  const params = new URLSearchParams((window.location.hash.split('?')[1] || ''));
  const exampleKey = params.get('example') || 'basics';
  const initialCode = EXAMPLES[exampleKey] || EXAMPLES.basics;

  const editor = new CodeEditor(container, initialCode);
  activeEditor = editor;

  const cpu = new CPU();
  activeCpu = cpu;
  const executor = new Executor(cpu);

  const outputEl = document.getElementById('editor-output');
  const registersEl = document.getElementById('editor-registers');
  const stackEl = document.getElementById('editor-stack');
  const currentEl = document.getElementById('editor-current');
  const runBtn = document.getElementById('editor-run-btn');
  const stepBtn = document.getElementById('editor-step-btn');
  const resetBtn = document.getElementById('editor-reset-btn');
  const exampleSelect = document.getElementById('editor-example');

  if (!outputEl || !registersEl || !runBtn || !stepBtn || !resetBtn) return;

  if (exampleSelect) {
    exampleSelect.value = EXAMPLES[exampleKey] ? exampleKey : 'basics';
    exampleSelect.onchange = () => {
      editor.setCode(EXAMPLES[exampleSelect.value] || EXAMPLES.basics);
      resetProgram('Ready. Click Run or Step.');
    };
  }

  function renderUi() {
    const regs = ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rbp', 'rsp', 'rip'];
    registersEl.innerHTML = regs.map((r) => `
      <div style="display: flex; justify-content: space-between; gap: 0.5rem; background: rgba(0,0,0,0.2); padding: 4px 6px; border-radius: 3px; border: 1px solid var(--border);">
        <span style="color: var(--text-secondary); font-weight: bold;">${r.toUpperCase()}</span>
        <span style="color: var(--accent-green);">${formatReg(cpu.registers[r])}</span>
      </div>
    `).join('') + `
      <div style="grid-column: span 2; display: flex; justify-content: center; gap: 1rem; margin-top: 0.35rem; padding-top: 0.5rem; border-top: 1px solid var(--border);">
        <span style="color: ${cpu.flags.ZF ? 'var(--accent-green)' : 'var(--text-secondary)'}">ZF=${cpu.flags.ZF ? 1 : 0}</span>
        <span style="color: ${cpu.flags.SF ? 'var(--accent-green)' : 'var(--text-secondary)'}">SF=${cpu.flags.SF ? 1 : 0}</span>
        <span style="color: ${cpu.halted ? 'var(--accent-amber)' : 'var(--text-secondary)'}">${cpu.halted ? 'HALTED' : 'RUNNING'}</span>
      </div>
    `;

    if (stackEl) {
      if (!cpu.stack.length) {
        stackEl.textContent = 'Empty';
      } else {
        const top = [...cpu.stack].reverse().slice(0, 12);
        stackEl.innerHTML = top.map((v, i) =>
          `<div style="color: ${i === 0 ? 'var(--accent-amber)' : 'var(--text-secondary)'}">${formatReg(v)}${i === 0 ? '  ← top' : ''}</div>`
        ).join('');
      }
    }

    if (currentEl) {
      const inst = executor.currentInstruction();
      currentEl.textContent = inst
        ? `Next [line ${inst.line}]: ${inst.raw}`
        : (cpu.halted || executor.steps > 0 ? 'Done.' : 'Next: —');
    }

    outputEl.textContent = cpu.stdout || 'Ready. Click Run or Step.';
  }

  cpu.onChange = renderUi;

  function resetProgram(message) {
    try {
      executor.load(editor.getCode());
      cpu.stdout = message || 'Ready. Click Run or Step.';
      renderUi();
    } catch (e) {
      cpu.stdout = `Load error: ${e.message}`;
      renderUi();
    }
  }

  resetProgram('Ready. Click Run or Step.');

  runBtn.onclick = () => {
    try {
      const code = editor.getCode();
      if (!code.trim()) {
        cpu.stdout = 'Nothing to run — editor is empty.';
        renderUi();
        return;
      }
      executor.load(code);
      cpu.stdout = '';
      executor.run();
      if (!cpu.stdout.includes('[Error') && !cpu.stdout.includes('exited')) {
        cpu.stdout += (cpu.stdout && !cpu.stdout.endsWith('\n') ? '\n' : '') + 'Finished.';
      }
      renderUi();
    } catch (e) {
      cpu.stdout += `\nCrash: ${e.message}`;
      renderUi();
    }
  };

  stepBtn.onclick = () => {
    try {
      const done = cpu.halted || Number(cpu.registers.rip) >= executor.program.length;
      if (executor.steps === 0 || done || executor.program.length === 0) {
        const code = editor.getCode();
        if (!code.trim()) {
          cpu.stdout = 'Nothing to step — editor is empty.';
          renderUi();
          return;
        }
        executor.load(code);
        cpu.stdout = 'Stepping...\n';
      }
      const running = executor.step();
      if (!running && !cpu.stdout.includes('[Error')) {
        cpu.stdout += (cpu.stdout.endsWith('\n') ? '' : '\n') + 'Finished.';
      }
      renderUi();
    } catch (e) {
      cpu.stdout += `\nCrash: ${e.message}`;
      renderUi();
    }
  };

  resetBtn.onclick = () => resetProgram('Ready. Click Run or Step.');
}

export function getEditorExamples() {
  return EXAMPLES;
}
