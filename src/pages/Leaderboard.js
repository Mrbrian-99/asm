import { getState } from '../state.js';
import { t } from '../i18n/index.js';

export default function renderLeaderboard() {
  const state = getState();
  
  const ghosts = [
    { username: 'x64_ninja', xp: 4500, level: 23, badges: 12 },
    { username: 'segfault_king', xp: 3200, level: 17, badges: 9 },
    { username: 'byte_me', xp: 2850, level: 15, badges: 7 },
    { username: 'stack_smasher', xp: 1900, level: 10, badges: 5 },
    { username: 'null_ptr', xp: 1200, level: 7, badges: 4 },
    { username: 'mov_rax_1', xp: 800, level: 5, badges: 3 },
    { username: 'hello_world', xp: 350, level: 2, badges: 1 },
    { username: 'newbie101', xp: 50, level: 1, badges: 0 }
  ];
  
  const userStats = {
    username: `${state.username} ${t('leaderboard.you')}`,
    xp: state.xp,
    level: state.level,
    badges: state.badges.length,
    isUser: true
  };
  
  const allPlayers = [...ghosts, userStats].sort((a, b) => b.xp - a.xp);
  
  const renderRow = (player, index) => `
    <div style="${player.isUser ? 'background: rgba(0, 255, 136, 0.1); border: 1px solid var(--accent-green);' : 'border-bottom: 1px solid var(--border);'} display: flex; align-items: center; padding: 1rem; border-radius: ${player.isUser ? 'var(--radius-sm)' : '0'}; margin-bottom: ${player.isUser ? '0.5rem' : '0'};">
      <div style="width: 50px; font-weight: bold; color: ${index === 0 ? 'var(--accent-amber)' : index === 1 ? '#e2e8f0' : index === 2 ? '#b45309' : 'var(--text-secondary)'}; font-size: 1.2rem;">
        #${index + 1}
      </div>
      <div style="flex: 2; font-weight: ${player.isUser ? 'bold' : 'normal'}; color: ${player.isUser ? 'var(--accent-green)' : 'var(--text-primary)'};">
        ${player.username}
      </div>
      <div style="flex: 1; text-align: center; color: var(--accent-blue);">
        ${t('leaderboard.lvl', { n: player.level })}
      </div>
      <div style="flex: 1; text-align: center; color: var(--accent-purple);">
        ${player.badges} <i data-lucide="award" style="width: 14px; height: 14px; display: inline-block; vertical-align: middle;"></i>
      </div>
      <div style="flex: 1; text-align: right; font-family: 'JetBrains Mono', monospace; font-weight: bold;">
        ${player.xp} XP
      </div>
    </div>
  `;

  return `
    <div style="max-width: 800px; margin: 0 auto;">
      <div style="text-align: center; margin-bottom: 3rem;">
        <i data-lucide="trophy" style="width: 64px; height: 64px; color: var(--accent-amber); margin-bottom: 1rem;"></i>
        <h1 class="glow-text">${t('leaderboard.title')}</h1>
        <p style="color: var(--text-secondary);">${t('leaderboard.subtitle')}</p>
      </div>
      
      <div class="card" style="padding: 0;">
        <div style="display: flex; padding: 1rem; border-bottom: 2px solid var(--border); font-weight: bold; color: var(--text-secondary); text-transform: uppercase; font-size: 0.85rem; letter-spacing: 0.05em;">
          <div style="width: 50px;">${t('leaderboard.rank')}</div>
          <div style="flex: 2;">${t('leaderboard.hacker')}</div>
          <div style="flex: 1; text-align: center;">${t('leaderboard.level')}</div>
          <div style="flex: 1; text-align: center;">${t('leaderboard.badges')}</div>
          <div style="flex: 1; text-align: right;">${t('leaderboard.experience')}</div>
        </div>
        
        <div style="padding: 0.5rem;">
          ${allPlayers.map((p, i) => renderRow(p, i)).join('')}
        </div>
      </div>
    </div>
  `;
}
