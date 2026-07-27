import { getState, recordGameScore, addXP } from '../state.js';
import { t, pick } from '../i18n/index.js';

export default function renderGamesHub() {
  const state = getState();

  const gamesList = [
    { id: 'register-match', title: t('games.rmTitle'), icon: 'layers', desc: t('games.rmDesc'), difficulty: 1, xp: 100 },
    { id: 'instruction-decode', title: t('games.idTitle'), icon: 'terminal-square', desc: t('games.idDesc'), difficulty: 1, xp: 150 },
    { id: 'bitwise-challenge', title: t('games.bwTitle'), icon: 'binary', desc: t('games.bwDesc'), difficulty: 2, xp: 150 },
    { id: 'stack-puzzle', title: t('games.spTitle'), icon: 'align-vertical-space-around', desc: t('games.spDesc'), difficulty: 3, xp: 125 }
  ];

  const renderGameCard = (game) => {
    const stats = state.gamesPlayed[game.id] || { plays: 0, bestScore: 0 };
    const diffStars = '★'.repeat(game.difficulty) + '☆'.repeat(3 - game.difficulty);

    return `
      <div class="card" style="display: flex; flex-direction: column; position: relative;">
        <div style="font-size: 2.5rem; margin-bottom: 1rem; color: var(--accent-blue);"><i data-lucide="${game.icon}" style="width: 40px; height: 40px;"></i></div>
        <h3>${game.title}</h3>
        <p style="color: var(--text-secondary); margin-bottom: 1.5rem; flex: 1;">${game.desc}</p>
        <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 1.5rem;">
          <span style="color: var(--accent-amber);">${diffStars}</span>
          <span style="color: var(--accent-green);">${t('games.upToXp', { xp: game.xp })}</span>
        </div>
        ${stats.plays > 0 ? `
          <div style="background: rgba(255,255,255,0.05); padding: 0.5rem; border-radius: var(--radius-sm); margin-bottom: 1rem; font-size: 0.85rem; display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">${t('games.bestScore')}</span>
            <span style="font-weight: bold;">${stats.bestScore}</span>
          </div>
        ` : ''}
        <a href="#/games/${game.id}" class="btn btn-primary" style="width: 100%;">${t('games.playNow')}</a>
      </div>
    `;
  };

  return `
    <div style="margin-bottom: 3rem; text-align: center;">
      <h1 class="glow-text">${t('games.title')}</h1>
      <p style="color: var(--text-secondary);">${t('games.subtitle')}</p>
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem;">
      ${gamesList.map(renderGameCard).join('')}
    </div>
  `;
}

export function renderGame(id) {
  const known = {
    'register-match': { html: registerMatchHtml, init: initRegisterMatch },
    'instruction-decode': { html: instructionDecodeHtml, init: initInstructionDecode },
    'bitwise-challenge': { html: bitwiseHtml, init: initBitwise },
    'stack-puzzle': { html: stackPuzzleHtml, init: initStackPuzzle }
  };

  const game = known[id];
  if (!game) {
    return `
      <div>
        <a href="#/games" class="btn btn-ghost" style="margin-bottom: 2rem;"><i data-lucide="arrow-left"></i> ${t('common.backToHub')}</a>
        <div class="card"><h2>${t('games.notFound')}</h2><p>${t('games.unknownId', { id })}</p></div>
      </div>
    `;
  }

  requestAnimationFrame(() => game.init());

  return `
    <div>
      <a href="#/games" class="btn btn-ghost" style="margin-bottom: 2rem;"><i data-lucide="arrow-left"></i> ${t('common.backToHub')}</a>
      ${game.html()}
    </div>
  `;
}

function finishGame(id, score) {
  recordGameScore(id, score);
  addXP(score);
  window.showToast?.(t('games.complete', { score }), 'success');
}

function registerMatchHtml() {
  return `
    <div id="game-rm-container" style="max-width: 800px; margin: 0 auto; text-align: center;">
      <h2>${t('games.rmTitle')}</h2>
      <p style="color: var(--text-secondary); margin-bottom: 2rem;">${t('games.rmDesc')}</p>
      <div style="display: flex; justify-content: space-between; margin-bottom: 1rem; font-size: 1.2rem; font-family: 'JetBrains Mono', monospace;">
        <span>${t('games.moves')}: <span id="rm-moves">0</span></span>
        <span>${t('games.matches')}: <span id="rm-matches">0</span>/8</span>
      </div>
      <div id="rm-grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem;"></div>
    </div>
  `;
}

function initRegisterMatch() {
  const grid = document.getElementById('rm-grid');
  if (!grid) return;

  const pairs = [
    { match: 1, text: 'RAX', type: 'reg' },
    { match: 1, text: pick({ en: 'Accumulator / Return Value', fr: 'Accumulateur / valeur de retour' }), type: 'desc' },
    { match: 2, text: 'RDI', type: 'reg' },
    { match: 2, text: pick({ en: '1st Argument (SysV)', fr: '1er argument (SysV)' }), type: 'desc' },
    { match: 3, text: 'RSI', type: 'reg' },
    { match: 3, text: pick({ en: '2nd Argument (SysV)', fr: '2e argument (SysV)' }), type: 'desc' },
    { match: 4, text: 'RDX', type: 'reg' },
    { match: 4, text: pick({ en: '3rd Argument (SysV)', fr: '3e argument (SysV)' }), type: 'desc' },
    { match: 5, text: 'RCX', type: 'reg' },
    { match: 5, text: pick({ en: '4th Argument (SysV)', fr: '4e argument (SysV)' }), type: 'desc' },
    { match: 6, text: 'RSP', type: 'reg' },
    { match: 6, text: pick({ en: 'Stack Pointer', fr: 'Pointeur de pile' }), type: 'desc' },
    { match: 7, text: 'RBP', type: 'reg' },
    { match: 7, text: pick({ en: 'Base Pointer', fr: 'Pointeur de base' }), type: 'desc' },
    { match: 8, text: 'RIP', type: 'reg' },
    { match: 8, text: pick({ en: 'Instruction Pointer', fr: 'Pointeur d’instruction' }), type: 'desc' }
  ].sort(() => Math.random() - 0.5);

  let first = null;
  let second = null;
  let matches = 0;
  let moves = 0;
  let locked = false;

  grid.innerHTML = pairs.map((p, i) => `
    <div class="rm-card card" data-index="${i}" data-match="${p.match}" style="height: 120px; display: flex; align-items: center; justify-content: center; cursor: pointer; text-align: center; font-size: ${p.type === 'reg' ? '1.2rem' : '0.8rem'}; font-weight: ${p.type === 'reg' ? 'bold' : 'normal'};">
      <span class="rm-content" style="opacity: 0; transition: opacity 0.2s;">${p.text}</span>
    </div>
  `).join('');

  grid.querySelectorAll('.rm-card').forEach((card) => {
    card.addEventListener('click', () => {
      if (locked || card.classList.contains('matched') || card.classList.contains('flipped')) return;
      card.classList.add('flipped');
      card.style.borderColor = 'var(--accent-blue)';
      card.querySelector('.rm-content').style.opacity = '1';

      if (!first) { first = card; return; }
      second = card;
      moves++;
      document.getElementById('rm-moves').textContent = moves;
      locked = true;

      if (first.dataset.match === second.dataset.match) {
        setTimeout(() => {
          first.style.borderColor = 'var(--accent-green)';
          second.style.borderColor = 'var(--accent-green)';
          first.classList.add('matched');
          second.classList.add('matched');
          first = null; second = null; locked = false;
          matches++;
          document.getElementById('rm-matches').textContent = matches;
          if (matches === 8) finishGame('register-match', Math.max(10, 100 - (moves - 8) * 5));
        }, 400);
      } else {
        setTimeout(() => {
          first.style.borderColor = 'var(--accent-red)';
          second.style.borderColor = 'var(--accent-red)';
          setTimeout(() => {
            first.classList.remove('flipped');
            second.classList.remove('flipped');
            first.style.borderColor = 'var(--border)';
            second.style.borderColor = 'var(--border)';
            first.querySelector('.rm-content').style.opacity = '0';
            second.querySelector('.rm-content').style.opacity = '0';
            first = null; second = null; locked = false;
          }, 700);
        }, 250);
      }
    });
  });
}

function instructionDecodeHtml() {
  return `
    <div class="card" style="max-width: 720px; margin: 0 auto;">
      <h2 style="margin-bottom: 0.5rem;">${t('games.idTitle')}</h2>
      <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">${t('games.idDesc')} ${t('games.score')}: <strong id="id-score">0</strong> / <span id="id-total">0</span></p>
      <pre id="id-prompt" class="code-block" style="font-size: 1.1rem;"></pre>
      <div id="id-choices" style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 1rem;"></div>
      <p id="id-feedback" style="margin-top: 1rem; min-height: 1.5rem;"></p>
      <button id="id-next" class="btn btn-primary" style="display: none; margin-top: 0.5rem;">${t('games.next')}</button>
    </div>
  `;
}

function initInstructionDecode() {
  const questions = [
    { q: 'mov rax, 5', a: pick({ en: 'Copy immediate 5 into RAX', fr: 'Copier l’immédiat 5 dans RAX' }), w: [pick({ en: 'Add 5 to RAX', fr: 'Ajouter 5 à RAX' }), pick({ en: 'Compare RAX with 5', fr: 'Comparer RAX à 5' }), pick({ en: 'Push 5 onto the stack', fr: 'Empiler 5' })] },
    { q: 'add rbx, rcx', a: 'RBX = RBX + RCX', w: ['RCX = RBX + RCX', pick({ en: 'Swap RBX and RCX', fr: 'Échanger RBX et RCX' }), 'RBX = RCX'] },
    { q: 'xor rax, rax', a: pick({ en: 'Set RAX to 0', fr: 'Mettre RAX à 0' }), w: [pick({ en: 'Invert all bits in RAX', fr: 'Inverser tous les bits de RAX' }), 'RAX = RAX * RAX', pick({ en: 'Compare RAX with itself', fr: 'Comparer RAX à lui-même' })] },
    { q: 'cmp rdi, 0 / je label', a: pick({ en: 'Jump to label if RDI equals 0', fr: 'Sauter à label si RDI vaut 0' }), w: [pick({ en: 'Jump if RDI is negative', fr: 'Sauter si RDI est négatif' }), pick({ en: 'Always jump', fr: 'Toujours sauter' }), pick({ en: 'Jump if RDI is not zero', fr: 'Sauter si RDI ≠ 0' })] },
    { q: 'push rax', a: pick({ en: 'Store RAX on the stack and decrease RSP', fr: 'Empiler RAX et diminuer RSP' }), w: [pick({ en: 'Load RAX from the stack', fr: 'Dépiler dans RAX' }), pick({ en: 'Clear RAX', fr: 'Effacer RAX' }), pick({ en: 'Increment RSP', fr: 'Incrémenter RSP' })] },
    { q: 'shl rax, 1', a: pick({ en: 'Multiply RAX by 2 (shift left)', fr: 'Multiplier RAX par 2 (décalage gauche)' }), w: [pick({ en: 'Divide RAX by 2', fr: 'Diviser RAX par 2' }), pick({ en: 'Rotate RAX', fr: 'Rotation de RAX' }), pick({ en: 'Set bit 1 in RAX', fr: 'Mettre le bit 1 de RAX' })] },
    { q: 'syscall', a: pick({ en: 'Invoke a kernel system call using RAX/args', fr: 'Appeler le noyau via RAX/args' }), w: [pick({ en: 'Call a user function', fr: 'Appeler une fonction utilisateur' }), pick({ en: 'Halt the CPU', fr: 'Arrêter le CPU' }), pick({ en: 'Return from procedure', fr: 'Retour de procédure' })] },
    { q: 'lea rdi, [rbx+8]', a: pick({ en: 'Load address rbx+8 into RDI (no memory read)', fr: 'Charger l’adresse rbx+8 dans RDI (sans lecture mémoire)' }), w: [pick({ en: 'Load 8 bytes from RBX into RDI', fr: 'Charger 8 octets depuis RBX dans RDI' }), pick({ en: 'Add 8 to RDI', fr: 'Ajouter 8 à RDI' }), pick({ en: 'Store RDI at rbx+8', fr: 'Écrire RDI à rbx+8' })] }
  ].sort(() => Math.random() - 0.5);

  let i = 0;
  let score = 0;
  const prompt = document.getElementById('id-prompt');
  const choices = document.getElementById('id-choices');
  const feedback = document.getElementById('id-feedback');
  const nextBtn = document.getElementById('id-next');
  const scoreEl = document.getElementById('id-score');
  const totalEl = document.getElementById('id-total');
  if (!prompt) return;

  totalEl.textContent = questions.length;

  function show() {
    if (i >= questions.length) {
      const xp = Math.round((score / questions.length) * 150);
      prompt.textContent = 'Quiz complete!';
      choices.innerHTML = '';
      feedback.textContent = `You scored ${score}/${questions.length}.`;
      nextBtn.style.display = 'none';
      finishGame('instruction-decode', Math.max(15, xp));
      return;
    }
    const q = questions[i];
    prompt.textContent = q.q;
    feedback.textContent = '';
    nextBtn.style.display = 'none';
    const opts = [q.a, ...q.w].sort(() => Math.random() - 0.5);
    choices.innerHTML = opts.map((opt) =>
      `<button class="btn btn-secondary id-choice" style="width: 100%; justify-content: flex-start; text-align: left;">${opt}</button>`
    ).join('');
    choices.querySelectorAll('.id-choice').forEach((btn) => {
      btn.onclick = () => {
        choices.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        if (btn.textContent === q.a) {
          score++;
          scoreEl.textContent = score;
          feedback.style.color = 'var(--accent-green)';
          feedback.textContent = t('games.correct');
          btn.style.borderColor = 'var(--accent-green)';
        } else {
          feedback.style.color = 'var(--accent-red)';
          feedback.textContent = `${t('games.wrong')} ${q.a}`;
          btn.style.borderColor = 'var(--accent-red)';
        }
        nextBtn.style.display = 'inline-flex';
      };
    });
  }

  nextBtn.onclick = () => { i++; show(); };
  show();
}

function bitwiseHtml() {
  return `
    <div class="card" style="max-width: 720px; margin: 0 auto;">
      <h2>${t('games.bwTitle')}</h2>
      <p style="color: var(--text-secondary); margin-bottom: 1rem;">${t('games.bwDesc')}</p>
      <div style="font-family: 'JetBrains Mono', monospace; margin-bottom: 1rem;">
        <div>Start:  <span id="bw-start" style="color: var(--accent-blue);"></span></div>
        <div>${t('games.current')}:<span id="bw-cur" style="color: var(--accent-green);"></span></div>
        <div>${t('games.target')}: <span id="bw-target" style="color: var(--accent-amber);"></span></div>
        <div style="margin-top: 0.5rem;">${t('games.moves')}: <span id="bw-moves">0</span></div>
      </div>
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem;" id="bw-ops"></div>
      <button id="bw-reset" class="btn btn-ghost" style="margin-top: 1rem;">${t('games.reset')}</button>
    </div>
  `;
}

function initBitwise() {
  const startEl = document.getElementById('bw-start');
  const curEl = document.getElementById('bw-cur');
  const targetEl = document.getElementById('bw-target');
  const movesEl = document.getElementById('bw-moves');
  const opsEl = document.getElementById('bw-ops');
  const resetBtn = document.getElementById('bw-reset');
  if (!opsEl) return;

  let start = 0;
  let cur = 0;
  let target = 0;
  let moves = 0;
  let round = 0;

  function fmt(n) {
    return `0b${(n >>> 0).toString(2).padStart(8, '0')} (${n})`;
  }

  function newRound() {
    start = Math.floor(Math.random() * 200) + 10;
    cur = start;
    const opsPlan = [];
    let v = start;
    const choices = [
      (x) => x & 0xF0,
      (x) => x | 0x0F,
      (x) => x ^ 0xFF,
      (x) => (x << 1) & 0xFF,
      (x) => x >>> 1,
      (x) => x & 0xAA,
      (x) => x | 0x55
    ];
    for (let i = 0; i < 2 + (round % 2); i++) {
      const fn = choices[Math.floor(Math.random() * choices.length)];
      v = fn(v) & 0xFF;
      opsPlan.push(fn);
    }
    target = v & 0xFF;
    moves = 0;
    startEl.textContent = fmt(start);
    targetEl.textContent = fmt(target);
    render();
  }

  function render() {
    curEl.textContent = fmt(cur);
    movesEl.textContent = moves;
    if (cur === target) {
      const score = Math.max(20, 150 - moves * 10);
      finishGame('bitwise-challenge', score);
      round++;
      setTimeout(newRound, 800);
    }
  }

  const buttons = [
    { label: 'AND 0xF0', fn: (x) => x & 0xF0 },
    { label: 'OR 0x0F', fn: (x) => x | 0x0F },
    { label: 'XOR 0xFF', fn: (x) => x ^ 0xFF },
    { label: 'SHL 1', fn: (x) => (x << 1) & 0xFF },
    { label: 'SHR 1', fn: (x) => x >>> 1 },
    { label: 'AND 0xAA', fn: (x) => x & 0xAA },
    { label: 'OR 0x55', fn: (x) => x | 0x55 },
    { label: 'XOR 0x42', fn: (x) => x ^ 0x42 }
  ];

  opsEl.innerHTML = buttons.map((b, idx) =>
    `<button class="btn btn-secondary" data-idx="${idx}">${b.label}</button>`
  ).join('');

  opsEl.querySelectorAll('button').forEach((btn) => {
    btn.onclick = () => {
      cur = buttons[Number(btn.dataset.idx)].fn(cur) & 0xFF;
      moves++;
      render();
    };
  });

  resetBtn.onclick = () => { cur = start; moves = 0; render(); };
  newRound();
}

function stackPuzzleHtml() {
  return `
    <div class="card" style="max-width: 720px; margin: 0 auto;">
      <h2>${t('games.spTitle')}</h2>
      <p style="color: var(--text-secondary); margin-bottom: 1rem;">${t('games.spDesc')}</p>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
        <div>
          <h3 style="font-size: 0.95rem;">${t('editor.registers')}</h3>
          <div id="sp-regs" style="font-family: 'JetBrains Mono', monospace;"></div>
        </div>
        <div>
          <h3 style="font-size: 0.95rem;">${t('editor.stackPanel')} (top first)</h3>
          <div id="sp-stack" style="font-family: 'JetBrains Mono', monospace; min-height: 120px; background: var(--bg-code); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 0.75rem;"></div>
          <div style="margin-top: 0.75rem; color: var(--text-secondary); font-size: 0.85rem;">${t('games.target')}: <span id="sp-target" style="color: var(--accent-amber); font-family: 'JetBrains Mono', monospace;"></span></div>
        </div>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;" id="sp-actions"></div>
      <p style="margin-top: 1rem;">Ops: <span id="sp-ops">0</span></p>
    </div>
  `;
}

function initStackPuzzle() {
  const regsEl = document.getElementById('sp-regs');
  const stackEl = document.getElementById('sp-stack');
  const targetEl = document.getElementById('sp-target');
  const actionsEl = document.getElementById('sp-actions');
  const opsEl = document.getElementById('sp-ops');
  if (!actionsEl) return;

  const regs = { rax: 10, rbx: 20, rcx: 30, rdx: 40 };
  let stack = [];
  let ops = 0;
  const target = [40, 10, 20];

  targetEl.textContent = target.join(', ');

  function draw() {
    regsEl.innerHTML = Object.entries(regs).map(([k, v]) =>
      `<div><span style="color: var(--text-secondary);">${k.toUpperCase()}</span> = <span style="color: var(--accent-green);">${v}</span></div>`
    ).join('');
    stackEl.innerHTML = stack.length
      ? stack.map((v, i) => `<div style="color: ${i === 0 ? 'var(--accent-amber)' : 'var(--text-primary)'}">${v}${i === 0 ? ' ← top' : ''}</div>`).join('')
      : '<span style="color: var(--text-secondary);">Empty</span>';
    opsEl.textContent = ops;

    if (stack.length === target.length && stack.every((v, i) => v === target[i])) {
      finishGame('stack-puzzle', Math.max(25, 125 - ops * 5));
    }
  }

  const actions = [
    ...Object.keys(regs).map((r) => ({
      label: `PUSH ${r.toUpperCase()}`,
      run: () => { stack.unshift(regs[r]); }
    })),
    ...Object.keys(regs).map((r) => ({
      label: `POP ${r.toUpperCase()}`,
      run: () => {
        if (!stack.length) throw new Error('underflow');
        regs[r] = stack.shift();
      }
    }))
  ];

  actionsEl.innerHTML = actions.map((a, i) =>
    `<button class="btn btn-secondary" data-i="${i}">${a.label}</button>`
  ).join('') + `<button class="btn btn-ghost" id="sp-reset">${t('games.reset')}</button>`;

  actionsEl.querySelectorAll('button[data-i]').forEach((btn) => {
    btn.onclick = () => {
      try {
        actions[Number(btn.dataset.i)].run();
        ops++;
        draw();
      } catch {
        window.showToast?.(t('lesson.stackUnderflow'), 'error');
      }
    };
  });

  document.getElementById('sp-reset').onclick = () => {
    regs.rax = 10; regs.rbx = 20; regs.rcx = 30; regs.rdx = 40;
    stack = [];
    ops = 0;
    draw();
  };

  draw();
}
