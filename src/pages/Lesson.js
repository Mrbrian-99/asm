import { getLessonById } from '../lessons/index.js';
import { completeLesson } from '../state.js';
import { CPU } from '../simulator/cpu.js';
import { t, localizeLesson } from '../i18n/index.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function highlightAsm(code) {
  const escaped = escapeHtml(code);
  return escaped
    .replace(/;(.*)$/gm, '<span style="color: #6b7280;">;$1</span>')
    .replace(/\b(mov|add|sub|imul|idiv|inc|dec|push|pop|call|ret|syscall|shl|shr|and|or|xor|cmp|je|jne|jz|jnz|jmp|test|nop|lea|not|neg)\b/gi,
      '<span style="color: var(--accent-blue); font-weight: bold;">$1</span>')
    .replace(/\b(rax|rbx|rcx|rdx|rsi|rdi|rbp|rsp|r[8-9]|r1[0-5]|eax|ebx|ecx|edx|esi|edi|ebp|esp|al|bl|cl|dl|sil|dil|bpl|spl|ah|bh|ch|dh)\b/gi,
      '<span style="color: var(--accent-green);">$1</span>')
    .replace(/\b(0x[0-9a-fA-F]+|0b[01]+|0o[0-7]+|\d+)\b/g,
      '<span style="color: var(--accent-amber);">$1</span>');
}

const EXAMPLE_LINKS = {
  RegisterBank: 'basics',
  StackVisualiser: 'stack',
  Calculator: 'basics',
  BitwiseChallenge: 'xorcipher',
  StringTools: 'hello',
  FileSimulator: 'hello'
};

export default function renderLesson(id) {
  const raw = getLessonById(id);

  if (!raw) {
    return `
      <div class="card">
        <h2>${t('lesson.notFound')}</h2>
        <p>${t('lesson.notFoundDesc', { id: escapeHtml(id) })}</p>
        <a href="#/" class="btn btn-primary">${t('lesson.backHome')}</a>
      </div>
    `;
  }

  const lesson = localizeLesson(raw);
  const sections = Array.isArray(lesson.sections) ? lesson.sections : [];
  const interactiveIds = [];

  const renderSection = (section, idx) => {
    if (!section || !section.type) return '';
    let contentHtml = '';

    switch (section.type) {
      case 'text':
        contentHtml = `<p style="white-space: pre-wrap; font-size: 1.1rem; color: var(--text-secondary);">${escapeHtml(section.content)}</p>`;
        break;
      case 'table': {
        const headers = Array.isArray(section.headers) ? section.headers : [];
        const rows = Array.isArray(section.rows) ? section.rows : [];
        const headersHtml = headers.map(h => `<th>${escapeHtml(h)}</th>`).join('');
        const rowsHtml = rows.map(row => `
          <tr>${(Array.isArray(row) ? row : []).map(cell => `<td><code style="color: var(--text-code); background: rgba(0,255,136,0.1); padding: 2px 6px; border-radius: 4px;">${escapeHtml(cell)}</code></td>`).join('')}</tr>
        `).join('');
        contentHtml = `
          <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; margin-top: 1rem; text-align: left;">
              <thead><tr style="border-bottom: 2px solid var(--border); color: var(--accent-blue);">${headersHtml}</tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
          <style>td, th { padding: 0.75rem 1rem; border-bottom: 1px solid var(--border); } tr:hover td { background: rgba(255,255,255,0.02); }</style>
        `;
        break;
      }
      case 'code-annotated':
        contentHtml = `<pre class="code-block" style="padding: 1.5rem;"><code>${highlightAsm(section.content || '')}</code></pre>`;
        break;
      case 'interactive': {
        const widgetId = `lesson-widget-${idx}`;
        interactiveIds.push({ id: widgetId, component: section.component });
        const example = EXAMPLE_LINKS[section.component] || 'basics';
        contentHtml = `
          <div class="card" style="border-color: var(--accent-purple); padding: 1.25rem;">
            <div style="display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem; align-items: center;">
              <h3 style="color: var(--accent-purple); margin: 0;"><i data-lucide="zap"></i> ${t('lesson.liveLab')}</h3>
              <a href="#/editor?example=${example}" class="btn btn-secondary" style="padding: 0.35rem 0.75rem;">${t('lesson.openPlayground')}</a>
            </div>
            <div id="${widgetId}" data-component="${escapeHtml(section.component || '')}"></div>
          </div>
        `;
        break;
      }
      default:
        contentHtml = `<p>${escapeHtml(section.content || '')}</p>`;
    }

    return `
      <div style="margin-bottom: 3rem; animation: slideUp 0.5s ease backwards;">
        <h2 style="color: var(--text-primary); border-bottom: 1px solid var(--border); padding-bottom: 0.5rem; margin-bottom: 1rem;">
          ${escapeHtml(section.title || t('lesson.section'))}
        </h2>
        ${contentHtml}
      </div>
    `;
  };

  window.__completeCurrentLesson = () => completeLesson(lesson.id, lesson.xpReward);

  requestAnimationFrame(() => {
    interactiveIds.forEach(({ id, component }) => mountInteractive(id, component));
  });

  return `
    <div style="max-width: 800px; margin: 0 auto; padding-bottom: 4rem;">
      <div style="margin-bottom: 3rem; text-align: center;">
        <div style="font-size: 4rem; margin-bottom: 1rem;">${lesson.icon}</div>
        <h1 class="glow-text">${escapeHtml(lesson.title)}</h1>
      </div>
      ${sections.map(renderSection).join('')}
      <div style="margin-top: 4rem; text-align: center; padding: 2rem; background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border);">
        <h3 style="margin-bottom: 1rem;">${t('lesson.ready')}</h3>
        <button class="btn btn-primary" onclick="window.__completeCurrentLesson()" style="font-size: 1.1rem; padding: 0.75rem 2rem;">
          <i data-lucide="check-circle"></i> ${t('lesson.markComplete', { xp: lesson.xpReward })}
        </button>
      </div>
    </div>
  `;
}

function mountInteractive(elId, component) {
  const el = document.getElementById(elId);
  if (!el) return;

  if (component === 'RegisterBank') {
    const cpu = new CPU();
    cpu.registers.rax = 0x42n;
    cpu.registers.rdi = 0x1000n;
    cpu.registers.rsi = 0x2000n;
    el.innerHTML = `
      <p style="color: var(--text-secondary); margin-bottom: 0.75rem;">${t('lesson.clickReg')}</p>
      <div id="${elId}-regs" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem; font-family: 'JetBrains Mono', monospace; font-size: 0.85rem;"></div>
      <button class="btn btn-secondary" id="${elId}-rand" style="margin-top: 0.75rem;">${t('lesson.randomize')}</button>
    `;
    const draw = () => {
      const box = document.getElementById(`${elId}-regs`);
      if (!box) return;
      box.innerHTML = ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rbp', 'rsp'].map((r) => `
        <button data-reg="${r}" class="btn btn-ghost" style="justify-content: space-between; border: 1px solid var(--border);">
          <span>${r.toUpperCase()}</span>
          <span style="color: var(--accent-green);">0x${cpu.registers[r].toString(16).padStart(8, '0')}</span>
        </button>
      `).join('');
      box.querySelectorAll('button').forEach((btn) => {
        btn.onclick = () => {
          const name = btn.dataset.reg;
          const val = prompt(`Set ${name.toUpperCase()} (number or 0x..)`, cpu.registers[name].toString());
          if (val == null) return;
          try {
            cpu.registers[name] = BigInt(val);
            draw();
          } catch {
            window.showToast?.(t('lesson.invalidNumber'), 'error');
          }
        };
      });
    };
    document.getElementById(`${elId}-rand`).onclick = () => {
      ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi'].forEach((r) => {
        cpu.registers[r] = BigInt(Math.floor(Math.random() * 0xffff));
      });
      draw();
    };
    draw();
    return;
  }

  if (component === 'StackVisualiser') {
    const stack = [];
    el.innerHTML = `
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.75rem;">
        <button class="btn btn-primary" id="${elId}-push">${t('lesson.pushRandom')}</button>
        <button class="btn btn-secondary" id="${elId}-pop">${t('lesson.pop')}</button>
      </div>
      <div id="${elId}-view" style="font-family: 'JetBrains Mono', monospace; background: var(--bg-code); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 0.75rem; min-height: 100px;"></div>
    `;
    const draw = () => {
      const view = document.getElementById(`${elId}-view`);
      view.innerHTML = stack.length
        ? stack.map((v, i) => `<div style="color:${i === 0 ? 'var(--accent-amber)' : 'var(--text-primary)'}">${v}${i === 0 ? t('lesson.rspTop') : ''}</div>`).join('')
        : `<span style="color: var(--text-secondary);">${t('lesson.stackEmpty')}</span>`;
    };
    document.getElementById(`${elId}-push`).onclick = () => {
      stack.unshift(Math.floor(Math.random() * 90) + 10);
      draw();
    };
    document.getElementById(`${elId}-pop`).onclick = () => {
      if (!stack.length) return window.showToast?.(t('lesson.stackUnderflow'), 'error');
      const v = stack.shift();
      window.showToast?.(t('lesson.popped', { v }), 'info');
      draw();
    };
    draw();
    return;
  }

  if (component === 'Calculator') {
    el.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-bottom: 0.75rem;">
        <input id="${elId}-a" type="number" value="42" style="background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary); padding: 0.5rem; font-family: 'JetBrains Mono', monospace;" />
        <input id="${elId}-b" type="number" value="10" style="background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary); padding: 0.5rem; font-family: 'JetBrains Mono', monospace;" />
      </div>
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.75rem;">
        <button class="btn btn-secondary" data-op="add">ADD</button>
        <button class="btn btn-secondary" data-op="sub">SUB</button>
        <button class="btn btn-secondary" data-op="imul">IMUL</button>
        <button class="btn btn-secondary" data-op="idiv">IDIV</button>
        <button class="btn btn-secondary" data-op="shl">SHL 1</button>
      </div>
      <pre id="${elId}-out" class="code-block" style="margin: 0;">RAX = ?</pre>
    `;
    const out = document.getElementById(`${elId}-out`);
    el.querySelectorAll('button[data-op]').forEach((btn) => {
      btn.onclick = () => {
        const a = BigInt(document.getElementById(`${elId}-a`).value || 0);
        const b = BigInt(document.getElementById(`${elId}-b`).value || 0);
        let rax = a;
        let rdx = 0n;
        try {
          switch (btn.dataset.op) {
            case 'add': rax = a + b; break;
            case 'sub': rax = a - b; break;
            case 'imul': rax = a * b; break;
            case 'idiv':
              if (b === 0n) throw new Error('Division by zero');
              rax = a / b; rdx = a % b;
              break;
            case 'shl': rax = a << 1n; break;
          }
          out.textContent = `RAX = ${rax} (0x${(rax & 0xFFFFFFFFn).toString(16)})\nRDX = ${rdx}`;
        } catch (e) {
          out.textContent = e.message;
        }
      };
    });
    return;
  }

  if (component === 'BitwiseChallenge') {
    el.innerHTML = `
      <p style="color: var(--text-secondary); margin-bottom: 0.5rem;">${t('lesson.bitwiseHint')}</p>
      <input id="${elId}-val" type="number" value="170" style="width: 100%; background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary); padding: 0.5rem; font-family: 'JetBrains Mono', monospace; margin-bottom: 0.5rem;" />
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.5rem;">
        <button class="btn btn-secondary" data-op="and">AND 0x0F</button>
        <button class="btn btn-secondary" data-op="or">OR 0xF0</button>
        <button class="btn btn-secondary" data-op="xor">XOR 0xFF</button>
        <button class="btn btn-secondary" data-op="shl">SHL 1</button>
        <button class="btn btn-secondary" data-op="shr">SHR 1</button>
      </div>
      <pre id="${elId}-out" class="code-block" style="margin: 0;"></pre>
    `;
    const input = document.getElementById(`${elId}-val`);
    const out = document.getElementById(`${elId}-out`);
    const show = (n) => {
      const v = n & 0xFF;
      out.textContent = `dec ${v}\nhex 0x${v.toString(16).padStart(2, '0').toUpperCase()}\nbin 0b${v.toString(2).padStart(8, '0')}`;
    };
    show(Number(input.value));
    el.querySelectorAll('button[data-op]').forEach((btn) => {
      btn.onclick = () => {
        let v = Number(input.value) & 0xFF;
        if (btn.dataset.op === 'and') v &= 0x0F;
        if (btn.dataset.op === 'or') v |= 0xF0;
        if (btn.dataset.op === 'xor') v ^= 0xFF;
        if (btn.dataset.op === 'shl') v = (v << 1) & 0xFF;
        if (btn.dataset.op === 'shr') v = v >>> 1;
        input.value = String(v);
        show(v);
      };
    });
    return;
  }

  if (component === 'StringTools') {
    el.innerHTML = `
      <input id="${elId}-str" type="text" value="Assembly" style="width: 100%; background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary); padding: 0.5rem; font-family: 'JetBrains Mono', monospace; margin-bottom: 0.5rem;" />
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.5rem;">
        <button class="btn btn-secondary" data-op="len">STRLEN</button>
        <button class="btn btn-secondary" data-op="upper">TO UPPER (OR 0x20 clear)</button>
        <button class="btn btn-secondary" data-op="rev">REVERSE</button>
      </div>
      <pre id="${elId}-out" class="code-block" style="margin: 0;"></pre>
    `;
    const input = document.getElementById(`${elId}-str`);
    const out = document.getElementById(`${elId}-out`);
    el.querySelectorAll('button[data-op]').forEach((btn) => {
      btn.onclick = () => {
        const s = input.value;
        if (btn.dataset.op === 'len') out.textContent = `length = ${s.length}`;
        if (btn.dataset.op === 'upper') {
          const up = [...s].map((c) => {
            const code = c.charCodeAt(0);
            return (code >= 97 && code <= 122) ? String.fromCharCode(code & ~0x20) : c;
          }).join('');
          input.value = up;
          out.textContent = `result = "${up}"`;
        }
        if (btn.dataset.op === 'rev') {
          const rev = [...s].reverse().join('');
          input.value = rev;
          out.textContent = `result = "${rev}"`;
        }
      };
    });
    return;
  }

  if (component === 'FileSimulator') {
    const fs = new Map([['notes.txt', 'hello from asm']]);
    let fd = null;
    el.innerHTML = `
      <p style="color: var(--text-secondary); margin-bottom: 0.5rem;">${t('lesson.fileSimHint')}</p>
      <input id="${elId}-path" value="notes.txt" style="width: 100%; background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary); padding: 0.5rem; font-family: 'JetBrains Mono', monospace; margin-bottom: 0.5rem;" />
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.5rem;">
        <button class="btn btn-secondary" data-op="open">sys_open</button>
        <button class="btn btn-secondary" data-op="read">sys_read</button>
        <button class="btn btn-secondary" data-op="write">sys_write</button>
        <button class="btn btn-secondary" data-op="close">sys_close</button>
      </div>
      <pre id="${elId}-out" class="code-block" style="margin: 0;">fd = none</pre>
    `;
    const out = document.getElementById(`${elId}-out`);
    const pathInput = document.getElementById(`${elId}-path`);
    el.querySelectorAll('button[data-op]').forEach((btn) => {
      btn.onclick = () => {
        const path = pathInput.value.trim() || 'notes.txt';
        if (btn.dataset.op === 'open') {
          if (!fs.has(path)) fs.set(path, '');
          fd = 3;
          out.textContent = `sys_open("${path}") -> fd=${fd}`;
        } else if (btn.dataset.op === 'read') {
          if (fd == null) return out.textContent = t('lesson.noFd');
          out.textContent = `sys_read(fd=${fd}) -> "${fs.get(path)}"\nrax = ${fs.get(path).length}`;
        } else if (btn.dataset.op === 'write') {
          if (fd == null) return out.textContent = t('lesson.noFd');
          const data = prompt(t('lesson.bytesToWrite'), 'ASM!');
          if (data == null) return;
          fs.set(path, (fs.get(path) || '') + data);
          out.textContent = `sys_write(fd=${fd}) wrote ${data.length} bytes\nfile = "${fs.get(path)}"`;
        } else if (btn.dataset.op === 'close') {
          fd = null;
          out.textContent = 'sys_close -> 0';
        }
      };
    });
    return;
  }

  el.innerHTML = `<p style="color: var(--text-secondary);">${t('lesson.openRelated')}</p>`;
}
