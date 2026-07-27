import { completeProject } from '../state.js';

export function renderSorter() {
  return `
    <div style="display: flex; gap: 2rem; flex-wrap: wrap;">
      <div style="flex: 2; min-width: 300px;">
        <h1 class="glow-text">Sorting Visualiser</h1>
        <p style="color: var(--text-secondary); margin-bottom: 1rem;">Based on the sorter.asm algorithms.</p>
        
        <div class="card" style="margin-bottom: 1.5rem;">
          <div style="display: flex; gap: 1rem; margin-bottom: 1.5rem;">
            <button id="sort-bubble" class="btn btn-primary" style="flex: 1;">Bubble Sort</button>
            <button id="sort-selection" class="btn btn-secondary" style="flex: 1;">Selection Sort</button>
            <button id="sort-insertion" class="btn btn-secondary" style="flex: 1;">Insertion Sort</button>
            <button id="sort-reset" class="btn btn-ghost"><i data-lucide="rotate-ccw"></i></button>
          </div>
          
          <div style="display: flex; justify-content: space-between; font-family: 'JetBrains Mono', monospace; font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 1rem;">
            <span>Comparisons: <span id="sort-comps">0</span></span>
            <span>Swaps: <span id="sort-swaps">0</span></span>
          </div>
          
          <div id="sort-canvas" style="height: 250px; background: var(--bg-code); border: 1px solid var(--border); border-radius: var(--radius-sm); display: flex; align-items: flex-end; padding: 10px; gap: 4px;">
            <!-- Bars go here -->
          </div>
        </div>
      </div>
      
      <div style="flex: 1; min-width: 300px;">
        <div class="card" style="height: 100%; background: var(--bg-secondary);">
          <h3 style="margin-bottom: 1rem;">Bubble Sort Assembly</h3>
          <pre class="code-block" style="font-size: 0.75rem; background: var(--bg-primary); height: calc(100% - 3rem);"><code>; Equivalent Assembly (sorter.asm)
bubble_sort:
  mov rcx, [array_len]
  dec rcx          ; Outer loop count
.outer:
  push rcx
  mov rsi, array   ; Array pointer
  mov rcx, [array_len]
  dec rcx          ; Inner loop count
.inner:
  mov al, [rsi]    ; Current element
  mov bl, [rsi+1]  ; Next element
  cmp al, bl
  jle .no_swap     ; If al &lt;= bl, don't swap
  
  ; Swap
  mov [rsi], bl
  mov [rsi+1], al
  
.no_swap:
  inc rsi
  dec rcx
  jnz .inner
  
  pop rcx
  dec rcx
  jnz .outer
  ret</code></pre>
        </div>
      </div>
    </div>
  `;
}

export function initSorter() {
  const canvas = document.getElementById('sort-canvas');
  if (!canvas) return;
  
  let array = [];
  const numElements = 20;
  
  function resetArray() {
    array = Array.from({length: numElements}, () => Math.floor(Math.random() * 100) + 10);
    renderArray();
    document.getElementById('sort-comps').textContent = '0';
    document.getElementById('sort-swaps').textContent = '0';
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
      bar.style.cssText = `
        flex: 1;
        height: ${height}%;
        background-color: ${color};
        border-radius: 2px 2px 0 0;
        transition: height 0.1s ease, background-color 0.1s ease;
      `;
      canvas.appendChild(bar);
    });
  }
  
  async function bubbleSort() {
    const bubbleBtn = document.getElementById('sort-bubble');
    const selectionBtn = document.getElementById('sort-selection');
    const insertionBtn = document.getElementById('sort-insertion');
    const resetBtn = document.getElementById('sort-reset');
    const setBusy = (busy) => {
      [bubbleBtn, selectionBtn, insertionBtn, resetBtn].forEach(btn => {
        if (btn) btn.disabled = busy;
      });
    };

    setBusy(true);
    let comps = 0;
    let swaps = 0;
    const compsEl = document.getElementById('sort-comps');
    const swapsEl = document.getElementById('sort-swaps');
    
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    
    try {
      for (let i = 0; i < array.length; i++) {
        for (let j = 0; j < array.length - i - 1; j++) {
          comps++;
          if (compsEl) compsEl.textContent = comps;
          renderArray([j, j + 1]);
          await sleep(50);
          
          if (array[j] > array[j + 1]) {
            swaps++;
            if (swapsEl) swapsEl.textContent = swaps;
            renderArray([], [j, j + 1]);
            await sleep(50);
            
            let temp = array[j];
            array[j] = array[j + 1];
            array[j + 1] = temp;
          }
        }
      }
      
      const sorted = Array.from({ length: array.length }, (_, i) => i);
      renderArray([], [], sorted);
      completeProject('sorter', 100);
    } finally {
      setBusy(false);
    }
  }
  
  const resetBtn = document.getElementById('sort-reset');
  const bubbleBtn = document.getElementById('sort-bubble');
  const selectionBtn = document.getElementById('sort-selection');
  const insertionBtn = document.getElementById('sort-insertion');

  if (resetBtn) resetBtn.addEventListener('click', resetArray);
  if (bubbleBtn) bubbleBtn.addEventListener('click', bubbleSort);
  if (selectionBtn) selectionBtn.addEventListener('click', () => { window.showToast?.('Selection sort coming soon!', 'info'); });
  if (insertionBtn) insertionBtn.addEventListener('click', () => { window.showToast?.('Insertion sort coming soon!', 'info'); });
  
  resetArray();
}
