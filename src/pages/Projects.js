import { getState } from '../state.js';
import { renderXorCipher, initXorCipher } from '../projects/XorCipher.js';
import { renderConverter, initConverter } from '../projects/Converter.js';
import { renderSorter, initSorter } from '../projects/Sorter.js';

const projectsList = [
  { id: 'xor', title: 'XOR Cipher', icon: 'lock', desc: 'Encrypt and decrypt text using the XOR bitwise operation.', xp: 75 },
  { id: 'converter', title: 'Base Converter', icon: 'arrow-left-right', desc: 'Convert numbers between Binary, Decimal, and Hexadecimal.', xp: 75 },
  { id: 'sorter', title: 'Sorting Visualiser', icon: 'bar-chart-2', desc: 'Visualize how assembly algorithms sort arrays.', xp: 100 }
];

export default function renderProjectsHub() {
  const state = getState();
  const completed = Array.isArray(state.projectsCompleted) ? state.projectsCompleted : [];
  
  const renderCard = (proj) => {
    const isCompleted = completed.includes(proj.id);
    
    return `
      <div class="card" style="display: flex; flex-direction: column; position: relative; ${isCompleted ? 'border-color: var(--accent-green);' : ''}">
        ${isCompleted ? '<div style="position: absolute; top: -10px; right: -10px; background: var(--accent-green); color: var(--bg-primary); border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-weight: bold;"><i data-lucide="check" style="width: 14px; height: 14px;"></i></div>' : ''}
        <div style="font-size: 2.5rem; margin-bottom: 1rem; color: var(--accent-purple);"><i data-lucide="${proj.icon}" style="width: 40px; height: 40px;"></i></div>
        <h3>${proj.title}</h3>
        <p style="color: var(--text-secondary); margin-bottom: 1.5rem; flex: 1;">${proj.desc}</p>
        
        <div style="display: flex; justify-content: flex-end; font-size: 0.85rem; margin-bottom: 1.5rem;">
          <span style="color: var(--accent-green);">+${proj.xp} XP</span>
        </div>
        
        <a href="#/projects/${proj.id}" class="btn ${isCompleted ? 'btn-secondary' : 'btn-primary'}" style="width: 100%;">
          ${isCompleted ? 'Review Project' : 'Start Project'}
        </a>
      </div>
    `;
  };

  return `
    <div style="margin-bottom: 3rem; text-align: center;">
      <h1 class="glow-text">Practice Projects</h1>
      <p style="color: var(--text-secondary);">Apply your assembly knowledge by building real tools.</p>
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem;">
      ${projectsList.map(renderCard).join('')}
    </div>
  `;
}

export function renderProject(id) {
  let projectHtml = '';
  
  if (id === 'xor') {
    projectHtml = renderXorCipher();
    setTimeout(initXorCipher, 0);
  } else if (id === 'converter') {
    projectHtml = renderConverter();
    setTimeout(initConverter, 0);
  } else if (id === 'sorter') {
    projectHtml = renderSorter();
    setTimeout(initSorter, 0);
  } else {
    projectHtml = `<div class="card"><h2>Project Not Found</h2></div>`;
  }

  return `
    <div>
      <a href="#/projects" class="btn btn-ghost" style="margin-bottom: 2rem;"><i data-lucide="arrow-left"></i> Back to Hub</a>
      ${projectHtml}
    </div>
  `;
}
