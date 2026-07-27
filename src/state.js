const defaultState = {
  username: 'Learner',
  xp: 0,
  level: 1,
  locale: 'en',
  lessonsCompleted: [],
  gamesPlayed: {},
  projectsCompleted: [],
  badges: [],
  streakDays: 0,
  lastActiveDate: new Date().toISOString().split('T')[0]
};

export function getState() {
  try {
    const stateStr = localStorage.getItem('asm_quest_state');
    if (!stateStr) {
      setState(defaultState);
      return { ...defaultState };
    }
    const parsed = JSON.parse(stateStr);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid state shape');
    }
    // Merge with defaults so older saves still have new keys
    const merged = { ...defaultState, ...parsed };
    return {
      ...merged,
      locale: merged.locale === 'fr' ? 'fr' : 'en',
      lessonsCompleted: Array.isArray(merged.lessonsCompleted) ? merged.lessonsCompleted : [],
      projectsCompleted: Array.isArray(merged.projectsCompleted) ? merged.projectsCompleted : [],
      badges: Array.isArray(merged.badges) ? merged.badges : [],
      gamesPlayed: (merged.gamesPlayed && typeof merged.gamesPlayed === 'object') ? merged.gamesPlayed : {}
    };
  } catch (e) {
    console.warn('Corrupt asm_quest_state, resetting:', e);
    try { localStorage.removeItem('asm_quest_state'); } catch (_) { /* ignore */ }
    try { setState(defaultState); } catch (_) { /* ignore */ }
    return { ...defaultState };
  }
}

export function setState(partial) {
  let current;
  try {
    const raw = localStorage.getItem('asm_quest_state');
    current = raw ? { ...defaultState, ...JSON.parse(raw) } : { ...defaultState };
  } catch {
    current = { ...defaultState };
  }

  const newState = { ...current, ...partial };
  try {
    localStorage.setItem('asm_quest_state', JSON.stringify(newState));
  } catch (e) {
    console.error('Failed to persist state:', e);
    window.showToast?.('Could not save progress (storage full?)', 'error');
  }

  import('./components/Navbar.js')
    .then((m) => m.updateNavbarProgress())
    .catch((e) => console.warn('Navbar update failed:', e));
  return newState;
}

export function resetState() {
  localStorage.removeItem('asm_quest_state');
  setState(defaultState);
  window.location.reload();
}

export function addXP(amount) {
  const state = getState();
  const newXP = state.xp + amount;
  const newLevel = Math.floor(newXP / 200) + 1;
  
  const updates = { xp: newXP };
  
  if (newLevel > state.level) {
    updates.level = newLevel;
    setTimeout(() => {
      window.showToast(`Level Up! You are now Level ${newLevel}`, 'success');
      // Re-check badges on level up
      checkBadges();
    }, 500);
  }
  
  setState(updates);
  return newXP;
}

export function completeLesson(id, xpReward = 100) {
  const state = getState();
  if (!state.lessonsCompleted.includes(id)) {
    const updated = [...state.lessonsCompleted, id];
    setState({ lessonsCompleted: updated });
    addXP(xpReward);
    window.showToast(`Lesson Completed! +${xpReward} XP`, 'success');
    checkBadges();
  }
}

export function recordGameScore(gameId, score) {
  const state = getState();
  const gameStats = state.gamesPlayed[gameId] || { plays: 0, bestScore: 0 };
  
  gameStats.plays += 1;
  if (score > gameStats.bestScore) {
    gameStats.bestScore = score;
  }
  
  setState({
    gamesPlayed: {
      ...state.gamesPlayed,
      [gameId]: gameStats
    }
  });
  
  checkBadges();
}

export function completeProject(id, xpReward = 75) {
  const state = getState();
  if (!state.projectsCompleted.includes(id)) {
    const updated = [...state.projectsCompleted, id];
    setState({ projectsCompleted: updated });
    addXP(xpReward);
    window.showToast(`Project Completed! +${xpReward} XP`, 'success');
    checkBadges();
  }
}

export function checkBadges() {
  const state = getState();
  const earned = [...state.badges];
  let newlyEarned = false;
  
  const award = (id, name, icon) => {
    if (!earned.includes(id)) {
      earned.push(id);
      newlyEarned = true;
      showBadgePopup(name, icon);
    }
  };
  
  // Logic from task plan
  if (state.lessonsCompleted.length >= 1) award('first_lesson', 'First Steps', 'target');
  if (state.lessonsCompleted.length >= 6) award('all_fundamentals', 'Assembly Scholar', 'book-open');
  if (Object.keys(state.gamesPlayed).length >= 1) award('first_game', 'Player One', 'gamepad-2');
  if (state.projectsCompleted.includes('xor')) award('crypto_kid', 'Crypto Kid', 'lock');
  if (state.projectsCompleted.includes('converter')) award('number_wizard', 'Number Wizard', 'arrow-left-right');
  if (state.projectsCompleted.includes('sorter')) award('sort_king', 'Sort King', 'bar-chart-2');
  if (state.projectsCompleted.length >= 3) award('all_projects', 'Builder', 'hammer');
  if (state.level >= 5) award('level_5', 'Rising Star', 'star');
  if (state.level >= 10) award('level_10', 'Assembly Master', 'award');
  
  if (newlyEarned) {
    setState({ badges: earned });
  }
}

export function initBadgeCheckInterval() {
  // Periodically check badges in case of edge conditions
  setInterval(checkBadges, 10000);
  
  // Daily streak check
  const state = getState();
  const today = new Date().toISOString().split('T')[0];
  if (state.lastActiveDate !== today) {
    // Check if it was exactly yesterday
    const last = new Date(state.lastActiveDate);
    const now = new Date(today);
    const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      setState({ streakDays: state.streakDays + 1, lastActiveDate: today });
    } else {
      setState({ streakDays: 1, lastActiveDate: today });
    }
    
    if (state.streakDays >= 7) {
      checkBadges();
    }
  }
}

function showBadgePopup(name, icon) {
  const container = document.getElementById('modal-container');
  if (!container) {
    window.showToast?.(`Badge unlocked: ${name}`, 'success');
    return;
  }
  container.innerHTML = `
    <div style="position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(5px); z-index: 2000; display: flex; align-items: center; justify-content: center; animation: fadeIn 0.3s ease;">
      <div class="card" style="text-align: center; max-width: 400px; padding: 3rem 2rem; border-color: var(--accent-purple); box-shadow: 0 0 40px rgba(139, 92, 246, 0.3);">
        <div style="font-size: 4rem; color: var(--accent-purple); margin-bottom: 1rem; animation: slideUp 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
          <i data-lucide="${icon}" style="width: 80px; height: 80px;"></i>
        </div>
        <h2 class="glow-text" style="color: var(--accent-purple); text-shadow: 0 0 10px rgba(139, 92, 246, 0.5);">Badge Unlocked!</h2>
        <h3 style="margin-bottom: 2rem;">${name}</h3>
        <button class="btn btn-primary" onclick="document.getElementById('modal-container').innerHTML=''" style="background: var(--accent-purple); width: 100%;">Awesome!</button>
      </div>
    </div>
  `;
  if (window.lucide) window.lucide.createIcons({ root: container });
}
