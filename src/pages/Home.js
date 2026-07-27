import { getState } from '../state.js';
import { lessons } from '../lessons/index.js';

const practiceProjects = [
  { id: 'xor', title: 'XOR Cipher', icon: '🔐', xp: 75, desc: 'Encrypt text with XOR' },
  { id: 'converter', title: 'Base Converter', icon: '🔢', xp: 75, desc: 'Binary, decimal, hex' },
  { id: 'sorter', title: 'Sorting Visualiser', icon: '📊', xp: 100, desc: 'Watch sort algorithms' }
];

export default function renderHome() {
  const state = getState();
  const lessonsDone = Array.isArray(state.lessonsCompleted) ? state.lessonsCompleted : [];
  const projectsDone = Array.isArray(state.projectsCompleted) ? state.projectsCompleted : [];

  const renderLessonCard = (lesson) => {
    const isCompleted = lessonsDone.includes(lesson.id);
    return `
      <a href="#/lesson/${lesson.id}" class="card" style="display: flex; flex-direction: column; gap: 1rem; text-decoration: none; position: relative;">
        ${isCompleted ? '<div style="position: absolute; top: -10px; right: -10px; background: var(--accent-green); color: var(--bg-primary); border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-weight: bold;"><i data-lucide="check" style="width: 14px; height: 14px;"></i></div>' : ''}
        <div style="font-size: 2rem;">${lesson.icon}</div>
        <h3 style="color: var(--text-primary); margin: 0;">${lesson.title}</h3>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: auto;">
          <span style="color: var(--accent-amber); font-size: 0.85rem; font-weight: bold;">+${lesson.xpReward} XP</span>
          <span style="color: var(--text-secondary); font-size: 0.85rem;">${isCompleted ? 'Review' : 'Start'} &rarr;</span>
        </div>
      </a>
    `;
  };

  const renderProjectCard = (proj) => {
    const isCompleted = projectsDone.includes(proj.id);
    return `
      <a href="#/projects/${proj.id}" class="card" style="display: flex; flex-direction: column; gap: 1rem; text-decoration: none; position: relative;">
        ${isCompleted ? '<div style="position: absolute; top: -10px; right: -10px; background: var(--accent-green); color: var(--bg-primary); border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-weight: bold;"><i data-lucide="check" style="width: 14px; height: 14px;"></i></div>' : ''}
        <div style="font-size: 2rem;">${proj.icon}</div>
        <h3 style="color: var(--text-primary); margin: 0;">${proj.title}</h3>
        <p style="color: var(--text-secondary); margin: 0; font-size: 0.9rem;">${proj.desc}</p>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: auto;">
          <span style="color: var(--accent-amber); font-size: 0.85rem; font-weight: bold;">+${proj.xp} XP</span>
          <span style="color: var(--text-secondary); font-size: 0.85rem;">${isCompleted ? 'Review' : 'Start'} &rarr;</span>
        </div>
      </a>
    `;
  };

  return `
    <div style="margin-bottom: 2rem;">
      <h1 class="glow-text">Welcome, ${state.username}!</h1>
      <p style="color: var(--text-secondary);">Ready to dive into the matrix? Here's your current progress.</p>
    </div>
    
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; margin-bottom: 3rem;">
      <div class="card" style="background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(0, 255, 136, 0.1)); border-color: var(--accent-blue);">
        <h3 style="color: var(--accent-blue);"><i data-lucide="award"></i> Level ${state.level}</h3>
        <p style="font-size: 2rem; font-weight: bold; font-family: 'JetBrains Mono', monospace; margin: 0.5rem 0;">${state.xp} XP</p>
        <p style="color: var(--text-secondary); font-size: 0.85rem;">${200 - (state.xp % 200)} XP to next level</p>
      </div>
      
      <div class="card" style="background: linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(245, 158, 11, 0.1)); border-color: var(--accent-purple);">
        <h3 style="color: var(--accent-purple);"><i data-lucide="flame"></i> Daily Streak</h3>
        <p style="font-size: 2rem; font-weight: bold; font-family: 'JetBrains Mono', monospace; margin: 0.5rem 0;">${state.streakDays} Days</p>
        <p style="color: var(--text-secondary); font-size: 0.85rem;">Keep it up!</p>
      </div>
      
      <div class="card" style="background: linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(245, 158, 11, 0.1)); border-color: var(--accent-amber);">
        <h3 style="color: var(--accent-amber);"><i data-lucide="target"></i> Completion</h3>
        <p style="font-size: 2rem; font-weight: bold; font-family: 'JetBrains Mono', monospace; margin: 0.5rem 0;">
          ${Math.round(((lessonsDone.length + projectsDone.length) / 9) * 100)}%
        </p>
        <p style="color: var(--text-secondary); font-size: 0.85rem;">${lessonsDone.length}/6 Lessons, ${projectsDone.length}/3 Projects</p>
      </div>
    </div>
    
    <h2 style="margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem;">
      <i data-lucide="book-open" style="color: var(--accent-green);"></i> Fundamentals
    </h2>
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1.5rem; margin-bottom: 3rem;">
      ${lessons.map(renderLessonCard).join('')}
    </div>

    <h2 style="margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem;">
      <i data-lucide="hammer" style="color: var(--accent-purple);"></i> Practice
      <a href="#/projects" style="margin-left: auto; font-size: 0.9rem; font-weight: 500;">View all &rarr;</a>
    </h2>
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1.5rem;">
      ${practiceProjects.map(renderProjectCard).join('')}
    </div>
  `;
}
