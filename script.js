const tray = document.getElementById('tray');
const dock = document.getElementById('dock');
const btnDash = document.getElementById('btnDash');
const btnChecklist = document.getElementById('btnChecklist');
const btnSettings = document.getElementById('btnSettings');
const btnProfile = document.getElementById('btnProfile');

function setMode(mode) {
  dock.dataset.mode = mode; // 'dash', 'tasks', 'settings', 'profile'

  btnDash.classList.toggle('btn--active', mode === 'dash');
  btnChecklist.classList.toggle('btn--active', mode === 'tasks');
  btnSettings.classList.toggle('btn--active', mode === 'settings');
  btnProfile.classList.toggle('btn--active', mode === 'profile');

  // hide all rail sections
  document.querySelectorAll('.rail-block .section').forEach(s => (s.style.display = 'none'));

  // show the rail section for this mode (fallback to dash)
  const railSection = document.querySelector('.rail-block .sec--' + mode);
  if (railSection) {
    railSection.style.display = 'flex';
  } else {
    const fallback = document.querySelector('.rail-block .sec--dash');
    if (fallback) fallback.style.display = 'flex';
  }

  // Sync the collapsed rail icons with the panel content for this mode
  syncRailIcons(mode);

  // panel search visibility and placeholder
  const panelSearchContainer = document.getElementById('panelSearchContainer');
  if (panelSearchContainer) {
    panelSearchContainer.style.display = (mode === 'profile' ? 'none' : 'block');
  }

  const panelSearch = document.getElementById('panelSearch');
  if (panelSearch) {
    panelSearch.placeholder = mode === 'tasks' ? 'Search Tasks...' : 'Search...';
  }

  // show/hide inline panel sections
  const panelMap = {
    dash: document.getElementById('panelDash'),
    tasks: document.getElementById('panelTasks'),
    settings: document.getElementById('panelSettings'),
    profile: document.getElementById('panelProfile')
  };
  Object.values(panelMap).forEach(el => el && (el.style.display = 'none'));
  (panelMap[mode] || panelMap.dash).style.display = 'block';
}

/**
 * Build the small icon buttons inside the rail for the current mode
 * by reading icons from the corresponding panel section.
 */
function syncRailIcons(mode) {
  try {
    const railSection = document.querySelector('.rail-block .sec--' + mode);
    if (!railSection) return;
    const railScroll = railSection.querySelector('.rail-scroll');
    if (!railScroll) return;

    // Map mode -> panel id (panelDash, panelTasks, ...)
    const panelId = 'panel' + mode.charAt(0).toUpperCase() + mode.slice(1);
    const panelSection = document.getElementById(panelId);
    if (!panelSection) return;

    // Grab every row in order (top-level + nested submenu rows)
    const icons = [];
    // Get icons from direct .row children of .list
    panelSection.querySelectorAll('.list > .row').forEach(row => {
      const iconEl = row.querySelector('.left .material-symbols-outlined');
      if (iconEl) {
        const name = iconEl.textContent.trim();
        if (name) icons.push(name);
      }
    });
    // Get icons from .row within summary of direct details.accordion children of .list
    panelSection.querySelectorAll('.list > details.accordion > summary .row').forEach(row => {
      const iconEl = row.querySelector('.left .material-symbols-outlined');
      if (iconEl) {
        const name = iconEl.textContent.trim();
        if (name) icons.push(name);
      }
    });

    // If panel has no icons found, keep existing rail content (do nothing)
    if (icons.length === 0) return;

    // Replace rail-scroll content with small icon buttons (same order)
    railScroll.innerHTML = '';
    const frag = document.createDocumentFragment();
    icons.forEach(iconName => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn--sm';
      btn.setAttribute('aria-label', iconName);
      btn.innerHTML = `<span class="material-symbols-outlined">${iconName}</span>`;
      frag.appendChild(btn);
    });
    railScroll.appendChild(frag);
  } catch (err) {
    console.error('syncRailIcons error', err);
  }
}

/* ========== Event wiring and helpers (unchanged logic) ========== */
btnDash.addEventListener('click', () => setMode('dash'));
btnChecklist.addEventListener('click', () => setMode('tasks'));
btnSettings.addEventListener('click', () => setMode('settings'));
btnProfile.addEventListener('click', () => setMode('profile'));

document.querySelectorAll('.togglePanel').forEach(btn => {
  btn.addEventListener('click', () => tray.classList.toggle('is-open'));
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') tray.classList.remove('is-open');
});

// accordion animation
const EASE = 'cubic-bezier(.2,.7,.2,1)';
const DUR = 340;
function expand(body) {
  body.style.height = '0px';
  body.offsetHeight;
  body.style.transition = `height ${DUR}ms ${EASE}`;
  body.style.height = body.scrollHeight + 'px';
  const end = () => { body.style.transition = ''; body.style.height = 'auto'; body.removeEventListener('transitionend', end); };
  body.addEventListener('transitionend', end);
}
function collapse(body) {
  body.style.height = body.scrollHeight + 'px';
  body.offsetHeight;
  body.style.transition = `height ${DUR}ms ${EASE}`;
  body.style.height = '0px';
  const end = () => { body.style.transition = ''; body.removeEventListener('transitionend', end); };
  body.addEventListener('transitionend', end);
}
document.querySelectorAll('details[data-acc]').forEach(det => {
  const body = det.querySelector('.acc-body');
  if (det.hasAttribute('open')) {
    body.style.height = body.scrollHeight + 'px';
    requestAnimationFrame(() => (body.style.height = 'auto'));
  }
  det.addEventListener('toggle', () => (det.open ? expand(body) : collapse(body)));
});

// theme toggle (persist)
const themeSwitch = document.getElementById('themeSwitch');
const storedTheme = localStorage.getItem('theme');
themeSwitch.checked = storedTheme === 'light';
themeSwitch.addEventListener('change', () => {
  try { localStorage.setItem('theme', themeSwitch.checked ? 'light' : 'dark'); } catch {}
});

// initial
setMode('dash');
syncRailIcons('dash');
syncRailIcons('tasks');
syncRailIcons('settings');
syncRailIcons('profile');
syncRailIcons('dash');
syncRailIcons('tasks');
syncRailIcons('settings');
syncRailIcons('profile');