/* ============================================================
   HUNTER SYSTEM — Solo Leveling Gamified Workout Engine
   ============================================================
   Manages: Status Page, Daily Quests, Dungeons, System Store,
            Penalty Zone, EXP/Level/Rank progression, Inventory.
   All state persists via localStorage.
   ============================================================ */

(function () {
  'use strict';

  // ──────────────────────────────────────────────
  //  CONSTANTS & DATA
  // ──────────────────────────────────────────────

  const LS_KEY = 'soloLevelingHunterState';
  const LS_QUEST_DATE = 'soloLevelingQuestDate';

  /** Rank thresholds — key = minimum level for that rank */
  const RANKS = [
    { rank: 'E', min: 1 },
    { rank: 'D', min: 11 },
    { rank: 'C', min: 26 },
    { rank: 'B', min: 46 },
    { rank: 'A', min: 66 },
    { rank: 'S', min: 86 }
  ];

  /** Title milestones — awarded when level >= threshold */
  const TITLES = [
    { level: 100, title: 'Shadow Monarch' },
    { level: 85, title: 'S-Rank Hunter' },
    { level: 65, title: 'National-Level Hunter' },
    { level: 45, title: 'Elite Hunter' },
    { level: 25, title: 'Skilled Hunter' },
    { level: 10, title: 'Apprentice Hunter' },
    { level: 1, title: 'None' }
  ];

  /** Class milestones */
  const CLASSES = [
    { level: 100, class_: 'Monarch' },
    { level: 85, class_: 'Ruler' },
    { level: 65, class_: 'Assassin' },
    { level: 45, class_: 'Mage' },
    { level: 25, class_: 'Fighter' },
    { level: 1, class_: 'None' }
  ];

  /** Daily quests data */
  const QUESTS = [
    { id: 'pushups', name: 'Pushups', desc: 'Complete 100 push-ups', target: 100, icon: '💪', unit: 'reps' },
    { id: 'situps', name: 'Situps', desc: 'Complete 100 sit-ups', target: 100, icon: '🔥', unit: 'reps' },
    { id: 'squats', name: 'Squats', desc: 'Complete 100 squats', target: 100, icon: '🦵', unit: 'reps' },
    { id: 'running', name: 'Running', desc: 'Run 10 kilometers', target: 10, icon: '🏃', unit: 'km' }
  ];

  /** Dungeon / Gate data */
  const DUNGEONS = [
    { id: 'e_gate', name: 'E-Rank Gate', rank: 'e', minLevel: 1, enemies: ['Goblin', 'Wolf', 'Snake'], boss: 'Goblin Chief', bossHP: 50, goldReward: 100, expReward: 30, statPointsReward: 1, emoji: '🏰' },
    { id: 'd_gate', name: 'D-Rank Gate', rank: 'd', minLevel: 11, enemies: ['Orc', 'Troll', 'Ogre'], boss: 'Orc Warlord', bossHP: 120, goldReward: 250, expReward: 80, statPointsReward: 2, emoji: '🗡️' },
    { id: 'c_gate', name: 'C-Rank Gate', rank: 'c', minLevel: 26, enemies: ['Ice Bear', 'Ice Elf', 'Cerberus'], boss: 'Ice Monarch', bossHP: 300, goldReward: 500, expReward: 150, statPointsReward: 3, emoji: '❄️' },
    { id: 'b_gate', name: 'B-Rank Gate', rank: 'b', minLevel: 46, enemies: ['Demon', 'Dragon Kin', 'Naga'], boss: 'Demon King', bossHP: 600, goldReward: 1000, expReward: 300, statPointsReward: 5, emoji: '🔥' },
    { id: 'a_gate', name: 'A-Rank Gate', rank: 'a', minLevel: 66, enemies: ['Shadow Soldier', 'Architect', 'Golem'], boss: 'The Architect', bossHP: 1200, goldReward: 2000, expReward: 600, statPointsReward: 8, emoji: '⚡' },
    { id: 's_gate', name: 'S-Rank Gate', rank: 's', minLevel: 86, enemies: ['Monarch Guard', 'Dragon', 'Behemoth'], boss: 'Antares', bossHP: 3000, goldReward: 5000, expReward: 1500, statPointsReward: 15, emoji: '👑' },
    { id: 'monarch_gate', name: 'Monarch Gate (Void)', rank: 'monarch', minLevel: 100, enemies: ['Beast Monarch', 'Iron Body Monarch', 'Plague Monarch'], boss: 'Antares (Dragon Monarch)', bossHP: 10000, goldReward: 20000, expReward: 5000, statPointsReward: 50, emoji: '🌌' }
  ];

  /** Store catalogue */
  const STORE_ITEMS = [
    { id: 'kasaka_fang', name: "Kasaka's Venom Fang", desc: '+5 Strength', stat: 'strength', bonus: 5, cost: 200, icon: '🗡️' },
    { id: 'elixir_life', name: 'Elixir of Life', desc: '+5 Vitality', stat: 'vitality', bonus: 5, cost: 200, icon: '🧪' },
    { id: 'monarch_ring', name: "Monarch's Ring", desc: '+5 Intelligence', stat: 'intelligence', bonus: 5, cost: 300, icon: '💍' },
    { id: 'agility_boots', name: 'Agility Boots', desc: '+5 Agility', stat: 'agility', bonus: 5, cost: 200, icon: '👢' },
    { id: 'sense_crystal', name: 'Sense Crystal', desc: '+5 Sense', stat: 'sense', bonus: 5, cost: 250, icon: '🔮' },
    { id: 'shadow_extract', name: 'Shadow Extract', desc: '+3 All Stats', stat: 'all', bonus: 3, cost: 500, icon: '👥' },
    { id: 'exp_potion', name: 'EXP Potion', desc: '+50 EXP', type: 'exp', bonus: 50, cost: 150, icon: '⚗️' },
    { id: 'gold_charm', name: 'Gold Charm', desc: '+100 Gold Bonus', type: 'gold_bonus', bonus: 100, cost: 80, icon: '✨' }
  ];

  /** Attribute display names and matching stat keys */
  const ATTRIBUTES = [
    { key: 'strength', label: 'Strength', icon: '⚔️' },
    { key: 'agility', label: 'Agility', icon: '💨' },
    { key: 'vitality', label: 'Vitality', icon: '❤️' },
    { key: 'sense', label: 'Sense', icon: '👁️' },
    { key: 'intelligence', label: 'Intelligence', icon: '🧠' }
  ];

  // Allocation slider active state
  let activeSliderStat = null;
  let activeSliderValue = 1;

  // ──────────────────────────────────────────────
  //  DEFAULT STATE
  // ──────────────────────────────────────────────

  function defaultState() {
    return {
      name: 'Hunter',
      rank: 'E',
      level: 1,
      exp: 0,
      expToNext: 100,         // level * 100
      title: 'None',
      class_: 'None',
      gold: 500,
      stats: { strength: 10, agility: 10, vitality: 10, sense: 10, intelligence: 10 },
      statPoints: 0,
      inventory: [],          // array of item ids
      questsCompleted: 0,
      dungeonsCleared: 0
    };
  }

  // ──────────────────────────────────────────────
  //  STATE HELPERS
  // ──────────────────────────────────────────────

  /** Load state from localStorage or create defaults */
  function loadState() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Merge with defaults to cover any new keys added in updates
        return Object.assign(defaultState(), parsed);
      }
    } catch (e) {
      console.warn('[SYSTEM] Corrupted save — resetting hunter state.', e);
    }
    return defaultState();
  }

  /** Save state to localStorage & update sidebar */
  function saveState() {
    localStorage.setItem(LS_KEY, JSON.stringify(window.hunterState));
    updateSidebar();
  }

  /** Sync sidebar mini-status */
  function updateSidebar() {
    const s = window.hunterState;
    const elRank = document.getElementById('sidebarRank');
    const elName = document.getElementById('sidebarName');
    const elLevel = document.getElementById('sidebarLevel');
    if (elRank) elRank.textContent = s.rank;
    if (elName) elName.textContent = s.name;
    if (elLevel) elLevel.textContent = 'Lv. ' + s.level;
  }

  // ──────────────────────────────────────────────
  //  RANK / TITLE / CLASS CALCULATORS
  // ──────────────────────────────────────────────

  function computeRank(level) {
    for (let i = RANKS.length - 1; i >= 0; i--) {
      if (level >= RANKS[i].min) return RANKS[i].rank;
    }
    return 'E';
  }

  function computeTitle(level) {
    for (const t of TITLES) {
      if (level >= t.level) return t.title;
    }
    return 'None';
  }

  function computeClass(level) {
    for (const c of CLASSES) {
      if (level >= c.level) return c.class_;
    }
    return 'None';
  }

  function rankCSSClass(rank) {
    return 'rank-' + rank.toLowerCase();
  }

  // ──────────────────────────────────────────────
  //  GLOBAL HELPER FUNCTIONS
  // ──────────────────────────────────────────────

  /**
   * Show a system notification toast.
   * @param {string} msg
   */
  window.showSystemNotification = function (msg) {
    const el = document.getElementById('systemNotification');
    const txt = document.getElementById('notificationText');
    if (!el || !txt) return;
    txt.textContent = msg;
    el.classList.remove('hidden');
    el.style.animation = 'notifIn .5s var(--ease-out-expo) both';
    clearTimeout(window._notifTimer);
    window._notifTimer = setTimeout(() => {
      el.style.animation = 'notifOut .4s ease forwards';
      setTimeout(() => el.classList.add('hidden'), 450);
    }, 3000);
  };

  /**
   * Show the level-up overlay for ~2 seconds.
   * @param {string} detail — e.g. "Level 5 reached!"
   */
  window.showLevelUp = function (detail) {
    const overlay = document.getElementById('levelUpOverlay');
    const detailEl = document.getElementById('levelUpDetail');
    if (!overlay) return;
    if (detailEl) detailEl.textContent = detail;
    overlay.classList.remove('hidden');
    setTimeout(() => overlay.classList.add('hidden'), 2500);
  };

  /**
   * Award EXP and handle levelling-up (may chain multiple levels).
   * @param {number} amount
   */
  window.addExp = function (amount) {
    const s = window.hunterState;
    s.exp += amount;

    // Level-up loop
    while (s.exp >= s.expToNext) {
      s.exp -= s.expToNext;
      s.level++;
      s.expToNext = s.level * 100;
      s.statPoints += 3;

      // Recalculate rank / title / class
      const newRank = computeRank(s.level);
      const newTitle = computeTitle(s.level);
      const newClass = computeClass(s.level);

      if (newRank !== s.rank) {
        s.rank = newRank;
        window.showSystemNotification(`⚡ Rank Up! You are now ${s.rank}-Rank!`);
      }
      s.title = newTitle;
      s.class_ = newClass;

      window.showLevelUp('Level ' + s.level + ' reached!');
    }

    saveState();
    renderStatusPage();   // refresh status display
  };

  /**
   * Award Gold.
   * @param {number} amount
   */
  window.addGold = function (amount) {
    window.hunterState.gold += amount;
    saveState();
  };

  // ──────────────────────────────────────────────
  //  1.  STATUS PAGE
  // ──────────────────────────────────────────────

  function renderStatusPage() {
    const page = document.getElementById('page-status');
    if (!page) return;

    const s = window.hunterState;
    
    // Clamp slider selection if points change or decrease
    if (s.statPoints <= 0) {
      activeSliderStat = null;
    }
    if (activeSliderStat && activeSliderValue > s.statPoints) {
      activeSliderValue = s.statPoints;
    }

    const expPercent = Math.min((s.exp / s.expToNext) * 100, 100);
    const rc = rankCSSClass(s.rank);

    page.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">HUNTER STATUS</h1>
        <p class="page-subtitle">Your current abilities and attributes</p>
      </div>

      <div class="status-grid">
        <!-- Left Column — Profile & Attributes -->
        <div>
          <div class="glass-panel mb-lg">
            <div class="hunter-profile">
              <div class="profile-avatar">⚔️</div>
              <div class="profile-details">
                <div class="name-edit">
                  <input type="text" id="hunterNameInput" value="${escHTML(s.name)}" maxlength="20" spellcheck="false" />
                </div>
                <div class="hunter-title">${s.title}</div>
                <div class="hunter-class">Class: ${s.class_}</div>
              </div>
            </div>

            <!-- EXP Bar -->
            <div class="progress-container">
              <div class="progress-label">
                <span>Experience</span>
                <span>${s.exp} / ${s.expToNext} EXP</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" style="width:${expPercent}%"></div>
              </div>
            </div>

            <!-- Gold -->
            <div class="gold-display mt-md">
              <span class="gold-icon">🪙</span> ${s.gold} Gold
            </div>
          </div>

          <!-- Attributes -->
          <div class="glass-panel">
            <div class="section-title"><span class="section-icon">📊</span> Attributes</div>
            <p class="mb-sm" style="font-size:.82rem;color:var(--text-secondary)">
              Stat Points: <strong style="color:var(--color-primary)">${s.statPoints}</strong>
            </p>
            <div class="attributes-grid">
              ${ATTRIBUTES.map(a => {
                if (a.key === activeSliderStat) {
                  return `
                    <div class="attribute-item active-slider" style="flex-direction: column; align-items: stretch; gap: 8px; grid-column: span 1; width: 100%;">
                      <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
                        <div class="attr-name">${a.icon} ${a.label}</div>
                        <div class="attr-value">${s.stats[a.key]} <span style="color: var(--color-success); font-size: 0.9rem; text-shadow: var(--glow-sm);" id="preview-${a.key}">+ ${activeSliderValue}</span></div>
                      </div>
                      <div class="slider-row" style="display: flex; align-items: center; gap: 8px; width: 100%;">
                        <input type="range" class="stat-slider" min="1" max="${s.statPoints}" value="${activeSliderValue}" data-stat="${a.key}" style="flex: 1; accent-color: var(--color-primary);" />
                        <button class="slider-confirm-btn" data-stat="${a.key}">✓</button>
                        <button class="slider-cancel-btn">✗</button>
                      </div>
                    </div>
                  `;
                } else {
                  return `
                    <div class="attribute-item">
                      <div>
                        <div class="attr-name">${a.icon} ${a.label}</div>
                        <div class="attr-value">${s.stats[a.key]}</div>
                      </div>
                      <button class="attr-up-btn" data-stat="${a.key}" ${s.statPoints <= 0 ? 'disabled' : ''}>+</button>
                    </div>
                  `;
                }
              }).join('')}
            </div>
          </div>
        </div>

        <!-- Right Column — Rank Display -->
        <div>
          <div class="glass-panel" style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center">
            <div class="rank-display">
              <div class="rank-letter ${rc}">${s.rank}</div>
              <div class="rank-label">Hunter Rank</div>
            </div>
            <div style="margin-top:18px;text-align:center">
              <div class="stat-card" style="background:transparent;border:none;box-shadow:none">
                <div class="stat-value" style="font-size:2.8rem">${s.level}</div>
                <div class="stat-label">Level</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // ── Event: name change ──
    const nameInput = document.getElementById('hunterNameInput');
    if (nameInput) {
      nameInput.addEventListener('input', () => {
        s.name = nameInput.value.trim() || 'Hunter';
        saveState();
        document.dispatchEvent(new CustomEvent('hunterNameChanged', { detail: { name: s.name } }));
      });
    }

    // ── Event: Click + to open slider ──
    page.querySelectorAll('.attr-up-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const stat = btn.dataset.stat;
        if (s.statPoints <= 0) return;
        activeSliderStat = stat;
        activeSliderValue = 1;
        renderStatusPage();
      });
    });

    // ── Event: Range input adjustments ──
    page.querySelectorAll('.stat-slider').forEach(slider => {
      slider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value) || 1;
        activeSliderValue = val;
        
        // Update display text dynamically without a full render status page call
        const stat = slider.dataset.stat;
        const previewEl = document.getElementById(`preview-${stat}`);
        if (previewEl) {
          previewEl.textContent = `+ ${val}`;
        }
      });
    });

    // ── Event: Slider allocation confirmation ──
    page.querySelectorAll('.slider-confirm-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const stat = btn.dataset.stat;
        if (s.statPoints < activeSliderValue) return;
        
        s.stats[stat] += activeSliderValue;
        s.statPoints -= activeSliderValue;
        
        const increasedAmount = activeSliderValue;
        activeSliderStat = null;
        activeSliderValue = 1;
        
        saveState();
        renderStatusPage();
        window.showSystemNotification(`📈 ${stat.charAt(0).toUpperCase() + stat.slice(1)} increased by ${increasedAmount}!`);
      });
    });

    // ── Event: Slider allocation cancellation ──
    page.querySelectorAll('.slider-cancel-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeSliderStat = null;
        activeSliderValue = 1;
        renderStatusPage();
      });
    });
  }

  // ──────────────────────────────────────────────
  //  2.  QUESTS PAGE
  // ──────────────────────────────────────────────

  /** Get today's date string YYYY-MM-DD */
  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  /** Reset quest progress if the day has changed */
  function resetQuestsIfNewDay() {
    const saved = localStorage.getItem(LS_QUEST_DATE);
    if (saved !== todayStr()) {
      localStorage.setItem(LS_QUEST_DATE, todayStr());
      // Clear quest progress values
      QUESTS.forEach(q => localStorage.removeItem('quest_' + q.id));
    }
  }

  function getQuestProgress(id) {
    return parseInt(localStorage.getItem('quest_' + id)) || 0;
  }

  function setQuestProgress(id, val) {
    localStorage.setItem('quest_' + id, String(val));
  }

  function renderQuestsPage() {
    const page = document.getElementById('page-quests');
    if (!page) return;

    resetQuestsIfNewDay();

    page.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">DAILY QUESTS</h1>
        <p class="page-subtitle">Complete all quests to grow stronger. Quests reset every day.</p>
      </div>

      <div class="quest-list">
        ${QUESTS.map(q => {
          const prog = getQuestProgress(q.id);
          const pct = Math.min((prog / q.target) * 100, 100);
          const done = prog >= q.target;
          return `
            <div class="quest-item${done ? ' completed' : ''}">
              <div class="quest-icon">${q.icon}</div>
              <div class="quest-info">
                <div class="quest-name">${q.name}</div>
                <div class="quest-desc">${q.desc}</div>
                <div class="quest-input-row">
                  <input type="number" class="quest-input" data-quest="${q.id}" min="0" max="${q.target}" value="${prog}" />
                  <span class="quest-target">/ ${q.target} ${q.unit}</span>
                </div>
                <div class="progress-container" style="margin-top:8px">
                  <div class="progress-bar${done ? ' success' : ''}">
                    <div class="progress-fill" style="width:${pct}%"></div>
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="quest-actions">
        <button class="btn btn-primary btn-lg" id="completeAllQuests">✅ Complete All Quests</button>
        <button class="btn btn-danger" id="failQuestBtn">💀 Fail Quest</button>
      </div>
    `;

    // ── Save progress on input change ──
    page.querySelectorAll('.quest-input').forEach(inp => {
      inp.addEventListener('change', () => {
        let val = parseInt(inp.value) || 0;
        if (val < 0) val = 0;
        const qData = QUESTS.find(q => q.id === inp.dataset.quest);
        if (qData && val > qData.target) val = qData.target;
        inp.value = val;
        setQuestProgress(inp.dataset.quest, val);
        renderQuestsPage();   // re-render to update bars
      });
    });

    // ── Complete All Quests ──
    const completeBtn = document.getElementById('completeAllQuests');
    if (completeBtn) {
      completeBtn.addEventListener('click', () => {
        const allDone = QUESTS.every(q => getQuestProgress(q.id) >= q.target);
        if (!allDone) {
          window.showSystemNotification('❌ Complete all quests before claiming rewards!');
          return;
        }
        // Award rewards
        window.addGold(50);
        window.hunterState.statPoints += 2;
        window.hunterState.questsCompleted++;
        saveState();
        window.addExp(40);   // handles level-up internally

        window.showSystemNotification('🎉 Daily Quests Complete! +50 Gold, +40 EXP, +2 Stat Points');
        renderQuestsPage();
        renderStatusPage();
      });
    }

    // ── Fail Quest — navigate to penalty zone ──
    const failBtn = document.getElementById('failQuestBtn');
    if (failBtn) {
      failBtn.addEventListener('click', () => {
        navigateToPage('penalty');
      });
    }
  }

  // ──────────────────────────────────────────────
  //  3.  DUNGEONS PAGE
  // ──────────────────────────────────────────────

  /** Flag to prevent simultaneous dungeon runs */
  let dungeonBattleActive = false;

  function renderDungeonsPage() {
    const page = document.getElementById('page-dungeons');
    if (!page) return;

    const s = window.hunterState;

    page.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">GATES & DUNGEONS</h1>
        <p class="page-subtitle">Enter dimensional gates and defeat dungeon bosses for rewards.</p>
      </div>

      <div class="dungeon-grid" id="dungeonGrid">
        ${DUNGEONS.map(d => {
          const locked = s.level < d.minLevel;
          return `
            <div class="dungeon-card dungeon-${d.rank}${locked ? ' locked' : ''}" data-dungeon="${d.id}">
              <div class="dungeon-banner">${d.emoji}</div>
              <div class="dungeon-rank-badge badge badge-rank ${rankCSSClass(d.rank.toUpperCase())}">${d.rank.toUpperCase()}-Rank</div>
              <div class="dungeon-body">
                <div class="dungeon-name">${d.name}</div>
                <div class="dungeon-boss">Boss: ${d.boss} (HP ${d.bossHP})</div>
                <div class="dungeon-rewards" style="flex-wrap: wrap;">
                  <div class="dungeon-reward">🪙 <span>${d.goldReward}</span> Gold</div>
                  <div class="dungeon-reward">⚡ <span>${d.expReward}</span> EXP</div>
                  <div class="dungeon-reward">📊 <span>+${d.statPointsReward}</span> Stats</div>
                </div>
                ${locked ? `<div style="margin-top:8px;font-size:.75rem;color:var(--color-danger)">🔒 Requires Lv.${d.minLevel}</div>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div id="battleArea"></div>
    `;

    // ── Click handler for dungeon cards ──
    page.querySelectorAll('.dungeon-card:not(.locked)').forEach(card => {
      card.addEventListener('click', () => {
        if (dungeonBattleActive) return;
        const dId = card.dataset.dungeon;
        const dungeon = DUNGEONS.find(d => d.id === dId);
        if (dungeon) startDungeonBattle(dungeon);
      });
    });
  }

  /**
   * Simulate a dungeon battle with auto-typed console lines.
   * @param {object} dungeon
   */
  function startDungeonBattle(dungeon) {
    dungeonBattleActive = true;
    const area = document.getElementById('battleArea');
    if (!area) return;

    area.innerHTML = `<div class="battle-console" id="battleConsole"></div>`;
    const console_ = document.getElementById('battleConsole');

    const s = window.hunterState;
    const lines = [];  // { text, cls, delay }

    let delay = 0;
    const addLine = (text, cls, dt) => { delay += dt; lines.push({ text, cls, delay }); };

    // ── Entering ──
    addLine(`[SYSTEM] Entering ${dungeon.name}...`, 'system', 800);

    // ── Enemies ──
    dungeon.enemies.forEach(enemy => {
      addLine(`[BATTLE] You encountered a ${enemy}!`, '', 1000);
      const dmg = s.stats.strength * 2 + Math.floor(Math.random() * 20) + 1;
      addLine(`[DAMAGE] You dealt ${dmg} damage!`, 'damage', 600);
      addLine(`[SYSTEM] ${enemy} defeated!`, 'system', 500);
    });

    // ── Boss ──
    addLine(`[SYSTEM] BOSS APPEARED: ${dungeon.boss}!`, 'system', 1200);
    let bossHP = dungeon.bossHP;
    while (bossHP > 0) {
      const dmg = s.stats.strength * 2 + Math.floor(Math.random() * 20) + 1;
      bossHP -= dmg;
      if (bossHP < 0) bossHP = 0;
      addLine(`[DAMAGE] You dealt ${dmg} damage! Boss HP: ${bossHP}`, 'damage', 500);
    }
    addLine(`[SYSTEM] ${dungeon.boss} defeated!`, 'system', 600);
    addLine(`[REWARD] Dungeon Cleared! +${dungeon.goldReward} Gold, +${dungeon.expReward} EXP, +${dungeon.statPointsReward} Stat Points`, 'reward', 800);

    // ── Render lines with delays ──
    lines.forEach(l => {
      setTimeout(() => {
        const div = document.createElement('div');
        div.className = 'battle-line' + (l.cls ? ' ' + l.cls : '');
        div.textContent = l.text;
        console_.appendChild(div);
        console_.scrollTop = console_.scrollHeight;
      }, l.delay);
    });

    // ── After battle completes ──
    setTimeout(() => {
      window.addGold(dungeon.goldReward);
      window.addExp(dungeon.expReward);
      window.hunterState.statPoints += dungeon.statPointsReward;
      window.hunterState.dungeonsCleared++;
      saveState();
      renderStatusPage();
      window.showSystemNotification(`🏆 ${dungeon.name} cleared! +${dungeon.goldReward} Gold, +${dungeon.expReward} EXP, +${dungeon.statPointsReward} Stat Points`);
      dungeonBattleActive = false;
    }, delay + 1000);
  }

  // ──────────────────────────────────────────────
  //  4.  STORE PAGE
  // ──────────────────────────────────────────────

  function renderStorePage() {
    const page = document.getElementById('page-store');
    if (!page) return;

    const s = window.hunterState;

    page.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">SYSTEM STORE</h1>
        <p class="page-subtitle">Spend your hard-earned gold on powerful items and consumables.</p>
      </div>

      <div class="glass-panel mb-lg" style="display:inline-block">
        <div class="gold-display" style="font-size:1.3rem">
          <span class="gold-icon">🪙</span> <span id="storeGold">${s.gold}</span> Gold
        </div>
      </div>

      <div class="section-title"><span class="section-icon">🛒</span> Items</div>
      <div class="store-grid">
        ${STORE_ITEMS.map(item => `
          <div class="store-item">
            <div class="store-item-icon">${item.icon}</div>
            <div class="store-item-name">${item.name}</div>
            <div class="store-item-desc">${item.desc}</div>
            <div class="store-item-cost">${item.cost}</div>
            <button class="btn btn-accent btn-sm buy-btn" data-item="${item.id}">Buy</button>
          </div>
        `).join('')}
      </div>

      <div class="section-title mt-lg"><span class="section-icon">🎒</span> Inventory</div>
      <div class="inventory-grid" id="inventoryGrid">
        ${renderInventory(s.inventory)}
      </div>
    `;

    // ── Buy handlers ──
    page.querySelectorAll('.buy-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const itemId = btn.dataset.item;
        const item = STORE_ITEMS.find(i => i.id === itemId);
        if (!item) return;
        buyItem(item);
      });
    });
  }

  function renderInventory(inv) {
    if (!inv || inv.length === 0) {
      return '<p style="color:var(--text-muted);font-size:.85rem">No items yet. Visit the store!</p>';
    }
    return inv.map(id => {
      const item = STORE_ITEMS.find(i => i.id === id);
      if (!item) return '';
      return `
        <div class="inventory-item">
          <div class="inv-icon">${item.icon}</div>
          <div class="inv-name">${item.name}</div>
        </div>
      `;
    }).join('');
  }

  function buyItem(item) {
    const s = window.hunterState;

    if (s.gold < item.cost) {
      window.showSystemNotification('❌ Not enough Gold!');
      return;
    }

    // Deduct gold
    s.gold -= item.cost;

    // Apply bonuses
    if (item.type === 'exp') {
      // EXP consumable — apply after save so addExp can save again
      s.inventory.push(item.id);
      saveState();
      window.addExp(item.bonus);
    } else if (item.type === 'gold_bonus') {
      s.gold += item.bonus;
      s.inventory.push(item.id);
      saveState();
    } else if (item.stat === 'all') {
      ATTRIBUTES.forEach(a => { s.stats[a.key] += item.bonus; });
      s.inventory.push(item.id);
      saveState();
    } else if (item.stat) {
      s.stats[item.stat] += item.bonus;
      s.inventory.push(item.id);
      saveState();
    }

    window.showSystemNotification(`✅ Purchased ${item.name}!`);
    renderStorePage();
    renderStatusPage();
  }

  // ──────────────────────────────────────────────
  //  5.  PENALTY PAGE
  // ──────────────────────────────────────────────

  let penaltyGameLoop = null;   // animation frame or interval id

  function renderPenaltyPage() {
    const page = document.getElementById('page-penalty');
    if (!page) return;

    // Clean up any previous game loop
    if (penaltyGameLoop) { clearInterval(penaltyGameLoop); penaltyGameLoop = null; }

    page.innerHTML = `
      <div class="penalty-zone">
        <div class="page-header" style="text-align:center">
          <h1 class="page-title" style="color:var(--color-danger)">PENALTY ZONE</h1>
        </div>

        <div class="penalty-warning">⚠ PENALTY ZONE ⚠</div>
        <p class="penalty-desc">
          You have failed to complete the daily quests.<br>
          As punishment, you must survive the Penalty Zone for <strong>30 seconds</strong>.<br>
          Move with <strong>← →</strong> or <strong>A / D</strong> keys to dodge falling enemies.<br>
          Failure results in stat loss and gold penalty.
        </p>

        <div class="penalty-timer" id="penaltyTimer">30</div>

        <div class="penalty-canvas-wrap">
          <canvas id="penaltyCanvas"></canvas>
        </div>

        <div class="penalty-score" id="penaltyLives">Lives: ❤️❤️❤️</div>

        <button class="btn btn-danger btn-lg mt-lg" id="startPenaltyBtn">💀 Start Survival Trial</button>
      </div>
    `;

    const startBtn = document.getElementById('startPenaltyBtn');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        startBtn.disabled = true;
        startPenaltyGame();
      });
    }
  }

  function startPenaltyGame() {
    const canvas = document.getElementById('penaltyCanvas');
    if (!canvas) return;

    const wrap = canvas.parentElement;
    canvas.width = wrap.clientWidth || 700;
    canvas.height = wrap.clientHeight || 400;

    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    // Player
    const player = { x: W / 2, y: H - 30, r: 14, speed: 6 };
    let lives = 3;
    let timeLeft = 30;
    let gameOver = false;

    // Enemies
    const enemies = [];
    const keys = {};

    // Key listeners
    function onKeyDown(e) { keys[e.key] = true; }
    function onKeyUp(e) { keys[e.key] = false; }
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);

    // Timer display
    const timerEl = document.getElementById('penaltyTimer');
    const livesEl = document.getElementById('penaltyLives');

    function updateLivesDisplay() {
      if (livesEl) livesEl.textContent = 'Lives: ' + '❤️'.repeat(Math.max(lives, 0));
    }

    // Spawn enemies periodically
    const spawnInterval = setInterval(() => {
      if (gameOver) return;
      const count = 1 + Math.floor((30 - timeLeft) / 10);   // more enemies over time
      for (let i = 0; i < count; i++) {
        enemies.push({
          x: Math.random() * (W - 20) + 10,
          y: -10,
          r: 8 + Math.random() * 6,
          vy: 2 + Math.random() * 3
        });
      }
    }, 600);

    // Countdown
    const countdownInterval = setInterval(() => {
      if (gameOver) return;
      timeLeft--;
      if (timerEl) timerEl.textContent = timeLeft;
      if (timeLeft <= 0) endGame(true);
    }, 1000);

    function endGame(survived) {
      gameOver = true;
      clearInterval(spawnInterval);
      clearInterval(countdownInterval);
      if (penaltyGameLoop) { clearInterval(penaltyGameLoop); penaltyGameLoop = null; }
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);

      const s = window.hunterState;
      if (survived) {
        window.showSystemNotification('🎉 You survived the Penalty Zone!');
      } else {
        // Apply penalties
        ATTRIBUTES.forEach(a => {
          s.stats[a.key] = Math.max(s.stats[a.key] - 2, 1);
        });
        s.gold = Math.max(s.gold - 50, 0);
        saveState();
        renderStatusPage();
        window.showSystemNotification('💀 Penalty Zone Failed! -2 All Stats, -50 Gold');
      }

      // Re-enable start button
      const btn = document.getElementById('startPenaltyBtn');
      if (btn) btn.disabled = false;
    }

    // Collision check (circle vs circle)
    function collides(a, b) {
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      return Math.sqrt(dx * dx + dy * dy) < a.r + b.r;
    }

    // Main game loop (~60fps via setInterval)
    penaltyGameLoop = setInterval(() => {
      if (gameOver) return;

      // ── Input ──
      if (keys['ArrowLeft'] || keys['a'] || keys['A']) player.x -= player.speed;
      if (keys['ArrowRight'] || keys['d'] || keys['D']) player.x += player.speed;
      // Clamp
      if (player.x < player.r) player.x = player.r;
      if (player.x > W - player.r) player.x = W - player.r;

      // ── Update enemies ──
      for (let i = enemies.length - 1; i >= 0; i--) {
        enemies[i].y += enemies[i].vy;
        // Off screen
        if (enemies[i].y > H + 20) { enemies.splice(i, 1); continue; }
        // Collision
        if (collides(player, enemies[i])) {
          enemies.splice(i, 1);
          lives--;
          updateLivesDisplay();
          if (lives <= 0) { endGame(false); return; }
        }
      }

      // ── Draw ──
      ctx.clearRect(0, 0, W, H);

      // Background grid effect
      ctx.strokeStyle = 'rgba(255,56,96,0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      for (let gy = 0; gy < H; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

      // Player (cyan circle)
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
      ctx.fillStyle = '#00f0ff';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Enemies (red circles)
      enemies.forEach(e => {
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = '#ff3860';
        ctx.shadowColor = '#ff3860';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

    }, 1000 / 60);
  }

  // ──────────────────────────────────────────────
  //  PAGE NAVIGATION HELPER
  // ──────────────────────────────────────────────

  /**
   * Navigate to a given page by ID and update the sidebar active state.
   * Works alongside whatever router app.js has, or standalone.
   */
  function navigateToPage(pageName) {
    // Hide all pages, show the target
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById('page-' + pageName);
    if (target) target.classList.add('active');

    // Update sidebar nav active state
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const navBtn = document.getElementById('nav-' + pageName) ||
                   document.querySelector(`.nav-item[data-page="${pageName}"]`);
    if (navBtn) navBtn.classList.add('active');

    // Render the target page
    renderPage(pageName);
  }

  /** Render a specific page by name */
  function renderPage(name) {
    switch (name) {
      case 'status': renderStatusPage(); break;
      case 'quests': renderQuestsPage(); break;
      case 'dungeons': renderDungeonsPage(); break;
      case 'store': renderStorePage(); break;
      case 'penalty': renderPenaltyPage(); break;
      // members & training are handled by other modules
    }
  }

  // ──────────────────────────────────────────────
  //  HTML ESCAPE UTILITY
  // ──────────────────────────────────────────────

  function escHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ──────────────────────────────────────────────
  //  INIT
  // ──────────────────────────────────────────────

  /**
   * Master initializer — sets up state, renders all pages,
   * wires sidebar navigation for the pages this module owns.
   */
  window.initHunterSystem = function () {
    // Load persisted state (or defaults)
    window.hunterState = loadState();
    window.hunterState.expToNext = window.hunterState.level * 100; // recalc in case
    saveState();

    // Render all owned pages
    renderStatusPage();
    renderQuestsPage();
    renderDungeonsPage();
    renderStorePage();
    renderPenaltyPage();

    // Wire sidebar nav clicks for our pages
    const ownedPages = ['status', 'quests', 'dungeons', 'store', 'penalty'];
    document.querySelectorAll('.nav-item').forEach(btn => {
      const page = btn.dataset.page;
      if (!page) return;
      btn.addEventListener('click', () => {
        navigateToPage(page);

        // Close mobile sidebar if open
        const sidebar = document.getElementById('sidebar');
        if (sidebar) sidebar.classList.remove('open');
      });
    });

    console.log('[SYSTEM] Hunter System initialized. Welcome, ' + window.hunterState.name + '!');
  };

  // ── Auto-run on load ──
  window.initHunterSystem();

})();
