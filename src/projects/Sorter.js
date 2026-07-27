import { completeProject } from '../state.js';
import { t } from '../i18n/index.js';

export function renderSorter() {
  return `
    <div style="display: flex; gap: 2rem; flex-wrap: wrap;">
      <div style="flex: 2; min-width: 300px;">
        <h1 class="glow-text">${t('sorter.title')}</h1>
        <p style="color: var(--text-secondary); margin-bottom: 1rem;">${t('projects.sortDesc')}</p>
        
        <div class="card" style="margin-bottom: 1.5rem;">
          <div style="display: flex; gap: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap;">
            <button id="sort-bubble" class="btn btn-primary" style="flex: 1;">${t('sorter.bubble')}</button>
            <button id="sort-selection" class="btn btn-secondary" style="flex: 1;">${t('sorter.selection')}</button>
            <button id="sort-insertion" class="btn btn-secondary" style="flex: 1;">${t('sorter.insertion')}</button>
            <button id="sort-reset" class="btn btn-ghost"><i data-lucide="rotate-ccw"></i></button>
          </div>
          
          <div style="display: flex; justify-content: space-between; font-family: 'JetBrains Mono', monospace; font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 1rem;">
            <span>Comparisons: <span id="sort-comps">0</span></span>
            <span>Swaps: <span id="sort-swaps">0</span></span>
          </div>
          
          <div id="sort-canvas" style="height: 250px; background: var(--bg-code); border: 1px solid var(--border); border-radius: var(--radius-sm); display: flex; align-items: flex-end; padding: 10px; gap: 4px;"></div>
        </div>
      </div>
      
      <div style="flex: 1; min-width: 300px;">
        <div class="card" style="height: 100%; background: var(--bg-secondary);">
          <h3 style="margin-bottom: 1rem;" id="sort-asm-title">Bubble Sort Assembly</h3>
          <pre class="code-block" style="font-size: 0.75rem; background: var(--bg-primary); height: calc(100% - 3rem); overflow: auto;"><code id="sort-asm-code">; Select an algorithm to see equivalent control flow</code></pre>
        </div>
      </div>
    </div>
  `;
}

const ASM = {
  bubble: `; bubble_sort
mov rcx, [array_len]
dec rcx
.outer:
  push rcx
  mov rsi, array
  mov rcx, [array_len]
  dec rcx
.inner:
  mov al, [rsi]
  mov bl, [rsi+1]
  cmp al, bl
  jle .no_swap
  mov [rsi], bl
  mov [rsi+1], al
.no_swap:
  inc rsi
  dec rcx
  jnz .inner
  pop rcx
  dec rcx
  jnz .outer
  ret`,
  selection: `; selection_sort
mov rcx, 0
.outer:
  mov rsi, rcx          ; min index
  mov rdx, rcx
  inc rdx
.inner:
  cmp rdx, [array_len]
  jge .swap
  ; if a[rdx] < a[rsi] -> rsi = rdx
  mov al, [array+rdx]
  mov bl, [array+rsi]
  cmp al, bl
  jge .next
  mov rsi, rdx
.next:
  inc rdx
  jmp .inner
.swap:
  ; swap a[rcx], a[rsi]
  inc rcx
  cmp rcx, [array_len]
  jl .outer
  ret`,
  insertion: `; insertion_sort
mov rcx, 1
.outer:
  mov al, [array+rcx]   ; key
  mov rdx, rcx
  dec rdx
.inner:
  cmp rdx, 0
  jl .place
  mov bl, [array+rdx]
  cmp bl, al
  jle .place
  mov [array+rdx+1], bl
  dec rdx
  jmp .inner
.place:
  mov [array+rdx+1], al
  inc rcx
  cmp rcx, [array_len]
  jl .outer
  ret`
};

export function initSorter() {
  const canvas = document.getElementById('sort-canvas');
  if (!canvas) return;

  let array = [];
  let busy = false;
  const numElements = 24;
  const compsEl = document.getElementById('sort-comps');
  const swapsEl = document.getElementById('sort-swaps');
  const asmTitle = document.getElementById('sort-asm-title');
  const asmCode = document.getElementById('sort-asm-code');

  const buttons = [
    document.getElementById('sort-bubble'),
    document.getElementById('sort-selection'),
    document.getElementById('sort-insertion'),
    document.getElementById('sort-reset')
  ];

  function setBusy(v) {
    busy = v;
    buttons.forEach((b) => { if (b) b.disabled = v; });
  }

  function resetArray() {
    array = Array.from({ length: numElements }, () => Math.floor(Math.random() * 100) + 10);
    if (compsEl) compsEl.textContent = '0';
    if (swapsEl) swapsEl.textContent = '0';
    renderArray();
  }

  function renderArray(compareIndices = [], swapIndices = [], sortedIndices = []) {
    canvas.innerHTML = '';
    if (!array.length) return;
    const maxVal = Math.max(...array, 1);
    array.forEach((val, i) => {
      const height = (val / maxVal) * 100;
      let color = 'var(--accent-blue)';
      if (sortedIndices.includes(i)) color = 'var(--accent-green)';
      else if (swapIndices.includes(i)) color = 'var(--accent-red)';
      else if (compareIndices.includes(i)) color = 'var(--accent-amber)';
      const bar = document.createElement('div');
      bar.style.cssText = `flex:1;height:${height}%;background:${color};border-radius:2px 2px 0 0;transition:height .08s,background-color .08s;`;
      canvas.appendChild(bar);
    });
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function runSort(kind, fn) {
    if (busy) return;
    setBusy(true);
    if (asmTitle) asmTitle.textContent = `${kind} Assembly`;
    if (asmCode) asmCode.textContent = ASM[kind.toLowerCase().split(' ')[0]] || '';
    let comps = 0;
    let swaps = 0;
    const tick = (c, s, a, b, sorted) => {
      if (typeof c === 'number') { comps = c; if (compsEl) compsEl.textContent = comps; }
      if (typeof s === 'number') { swaps = s; if (swapsEl) swapsEl.textContent = swaps; }
      renderArray(a || [], b || [], sorted || []);
    };
    try {
      await fn(tick, sleep);
      renderArray([], [], Array.from({ length: array.length }, (_, i) => i));
      completeProject('sorter', 100);
      window.showToast?.(`${kind} complete`, 'success');
    } finally {
      setBusy(false);
    }
  }

  document.getElementById('sort-bubble')?.addEventListener('click', () => runSort('Bubble Sort', async (tick, sleep) => {
    let comps = 0, swaps = 0;
    for (let i = 0; i < array.length; i++) {
      for (let j = 0; j < array.length - i - 1; j++) {
        comps++;
        tick(comps, swaps, [j, j + 1]);
        await sleep(35);
        if (array[j] > array[j + 1]) {
          swaps++;
          [array[j], array[j + 1]] = [array[j + 1], array[j]];
          tick(comps, swaps, [], [j, j + 1]);
          await sleep(35);
        }
      }
    }
  }));

  document.getElementById('sort-selection')?.addEventListener('click', () => runSort('Selection Sort', async (tick, sleep) => {
    let comps = 0, swaps = 0;
    for (let i = 0; i < array.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < array.length; j++) {
        comps++;
        tick(comps, swaps, [min, j]);
        await sleep(25);
        if (array[j] < array[min]) min = j;
      }
      if (min !== i) {
        swaps++;
        [array[i], array[min]] = [array[min], array[i]];
        tick(comps, swaps, [], [i, min]);
        await sleep(40);
      }
    }
  }));

  document.getElementById('sort-insertion')?.addEventListener('click', () => runSort('Insertion Sort', async (tick, sleep) => {
    let comps = 0, swaps = 0;
    for (let i = 1; i < array.length; i++) {
      const key = array[i];
      let j = i - 1;
      while (j >= 0) {
        comps++;
        tick(comps, swaps, [j, j + 1]);
        await sleep(30);
        if (array[j] <= key) break;
        array[j + 1] = array[j];
        swaps++;
        tick(comps, swaps, [], [j, j + 1]);
        j--;
        await sleep(25);
      }
      array[j + 1] = key;
      tick(comps, swaps);
    }
  }));

  document.getElementById('sort-reset')?.addEventListener('click', () => {
    if (!busy) resetArray();
  });

  if (asmCode) asmCode.textContent = ASM.bubble;
  resetArray();
}
