import { getLessonById } from '../lessons/index.js';
import { completeLesson } from '../state.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function highlightAsm(code) {
  const escaped = escapeHtml(code);
  // Highlight on escaped text so < > in operands never break the DOM
  return escaped
    .replace(/;(.*)$/gm, '<span style="color: #6b7280;">;$1</span>')
    .replace(/\b(mov|add|sub|imul|idiv|inc|dec|push|pop|call|ret|syscall|shl|shr|and|or|xor|cmp|je|jne|jz|jnz|jmp|test|nop|lea)\b/gi,
      '<span style="color: var(--accent-blue); font-weight: bold;">$1</span>')
    .replace(/\b(rax|rbx|rcx|rdx|rsi|rdi|rbp|rsp|r[8-9]|r1[0-5]|eax|ebx|ecx|edx|esi|edi|ebp|esp|al|bl|cl|dl|sil|dil|bpl|spl|ah|bh|ch|dh)\b/gi,
      '<span style="color: var(--accent-green);">$1</span>')
    .replace(/\b(0x[0-9a-fA-F]+|0b[01]+|0o[0-7]+|\d+)\b/g,
      '<span style="color: var(--accent-amber);">$1</span>');
}

export default function renderLesson(id) {
  const lesson = getLessonById(id);
  
  if (!lesson) {
    return `
      <div class="card">
        <h2>Lesson not found</h2>
        <p>Could not find a lesson with ID "${escapeHtml(id)}".</p>
        <a href="#/" class="btn btn-primary">Back to Home</a>
      </div>
    `;
  }

  const sections = Array.isArray(lesson.sections) ? lesson.sections : [];

  // Generate HTML for each section based on its type
  const renderSection = (section) => {
    if (!section || !section.type) {
      return '';
    }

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
              <thead>
                <tr style="border-bottom: 2px solid var(--border); color: var(--accent-blue);">${headersHtml}</tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
          <style>
            td, th { padding: 0.75rem 1rem; border-bottom: 1px solid var(--border); }
            tr:hover td { background: rgba(255,255,255,0.02); }
          </style>
        `;
        break;
      }
      case 'code-annotated':
        contentHtml = `<pre class="code-block" style="padding: 1.5rem;"><code>${highlightAsm(section.content || '')}</code></pre>`;
        break;
      case 'interactive':
        contentHtml = `
          <div class="card" style="border-color: var(--accent-purple); text-align: center; padding: 2rem;">
            <h3 style="color: var(--accent-purple);"><i data-lucide="zap"></i> Interactive Component: ${escapeHtml(section.component || 'Demo')}</h3>
            <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">Click the button below to try this in the Code Playground.</p>
            <a href="#/editor" class="btn btn-primary" style="background: var(--accent-purple);">Open Code Editor <i data-lucide="external-link" style="width:16px;"></i></a>
          </div>
        `;
        break;
      default:
        contentHtml = `<p>${escapeHtml(section.content || '')}</p>`;
    }

    return `
      <div style="margin-bottom: 3rem; animation: slideUp 0.5s ease backwards;">
        <h2 style="color: var(--text-primary); border-bottom: 1px solid var(--border); padding-bottom: 0.5rem; margin-bottom: 1rem;">
          ${escapeHtml(section.title || 'Section')}
        </h2>
        ${contentHtml}
      </div>
    `;
  };

  // Bind the completion function to the global scope temporarily for the onclick handler
  window.__completeCurrentLesson = () => completeLesson(lesson.id, lesson.xpReward);

  return `
    <div style="max-width: 800px; margin: 0 auto; padding-bottom: 4rem;">
      <div style="margin-bottom: 3rem; text-align: center;">
        <div style="font-size: 4rem; margin-bottom: 1rem;">${lesson.icon}</div>
        <h1 class="glow-text">${lesson.title}</h1>
      </div>
      
      ${sections.map(renderSection).join('')}
      
      <div style="margin-top: 4rem; text-align: center; padding: 2rem; background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border);">
        <h3 style="margin-bottom: 1rem;">Ready to move on?</h3>
        <button class="btn btn-primary" onclick="window.__completeCurrentLesson()" style="font-size: 1.1rem; padding: 0.75rem 2rem;">
          <i data-lucide="check-circle"></i> Mark as Complete (+${lesson.xpReward} XP)
        </button>
      </div>
    </div>
  `;
}
