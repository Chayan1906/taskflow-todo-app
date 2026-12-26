/**
 * TaskFlow — Smart To-Do Workspace
 * Modular Vanilla JavaScript application with LocalStorage persistence,
 * filtering, searching, sorting, theme management, and accessible modals.
 */
(() => {
  'use strict';

  /* ========================================================================
     1. Constants & Configuration
     ======================================================================== */
  const STORAGE_KEYS = {
    TASKS: 'taskflow_tasks_v1',
    THEME: 'taskflow_theme_v1',
    INITIALIZED: 'taskflow_initialized_v1',
    SORT: 'taskflow_sort_v1',
  };

  const VALID_CATEGORIES = ['Personal', 'Work', 'Study', 'Shopping', 'Other'];
  const VALID_PRIORITIES = ['Low', 'Medium', 'High'];
  const VALID_SORTS = ['smart', 'dueAsc', 'dueDesc', 'priorityDesc', 'priorityAsc', 'newest', 'titleAsc'];

  const PRIORITY_WEIGHT = {
    High: 3,
    Medium: 2,
    Low: 1,
  };

  const VIEW_TITLES = {
    all: 'All Tasks',
    today: "Today's Tasks",
    upcoming: 'Upcoming Tasks',
    pending: 'Pending Tasks',
    completed: 'Completed Tasks',
  };

  const TITLE_MAX_LENGTH = 120;
  const DESC_MAX_LENGTH = 600;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 20; // r = 20

  /* ========================================================================
     2. Application State
     ======================================================================== */
  const state = {
    tasks: [],
    filter: 'all', // all | today | upcoming | pending | completed
    category: 'all', // all | Personal | Work | Study | Shopping | Other
    priority: 'all', // all | High | Medium | Low
    search: '',
    sort: 'smart',
    theme: 'light',
    editingTaskId: null,
    isSubmitting: false,
    confirmCallback: null,
    lastFocusedElement: null,
    lastDeletedTask: null,
    lastDeletedIndex: -1,
  };

  /* ========================================================================
     3. DOM Element References
     ======================================================================== */
  const els = {};

  function cacheElements() {
    els.html = document.documentElement;
    els.sidebar = document.getElementById('sidebar');
    els.sidebarBackdrop = document.getElementById('sidebarBackdrop');
    els.menuToggleBtn = document.getElementById('menuToggleBtn');
    els.sidebarCloseBtn = document.getElementById('sidebarCloseBtn');
    els.brandLink = document.getElementById('brandLink');

    els.greetingTitle = document.getElementById('greetingTitle');
    els.todayDateDisplay = document.getElementById('todayDateDisplay');

    els.searchInput = document.getElementById('searchInput');
    els.searchClearBtn = document.getElementById('searchClearBtn');
    els.searchWrapper = els.searchInput.closest('.search-wrapper');

    els.sidebarThemeToggle = document.getElementById('sidebarThemeToggle');
    els.topbarThemeToggle = document.getElementById('topbarThemeToggle');
    els.themeToggleLabel = document.getElementById('themeToggleLabel');

    els.sidebarAddTaskBtn = document.getElementById('sidebarAddTaskBtn');
    els.topbarAddTaskBtn = document.getElementById('topbarAddTaskBtn');
    els.emptyAddTaskBtn = document.getElementById('emptyAddTaskBtn');
    els.emptyResetFiltersBtn = document.getElementById('emptyResetFiltersBtn');
    els.loadSamplesBtn = document.getElementById('loadSamplesBtn');

    els.navFilterButtons = document.querySelectorAll('[data-filter]');
    els.navCategoryButtons = document.querySelectorAll('[data-category]');
    els.priorityButtons = document.querySelectorAll('[data-priority]');
    els.statClickCards = document.querySelectorAll('[data-stat-click]');

    els.countAll = document.getElementById('countAll');
    els.countToday = document.getElementById('countToday');
    els.countUpcoming = document.getElementById('countUpcoming');
    els.countPending = document.getElementById('countPending');
    els.countCompleted = document.getElementById('countCompleted');

    els.catCountAll = document.getElementById('catCountAll');
    els.catCountPersonal = document.getElementById('catCountPersonal');
    els.catCountWork = document.getElementById('catCountWork');
    els.catCountStudy = document.getElementById('catCountStudy');
    els.catCountShopping = document.getElementById('catCountShopping');
    els.catCountOther = document.getElementById('catCountOther');

    els.statTotal = document.getElementById('statTotal');
    els.statCompleted = document.getElementById('statCompleted');
    els.statPending = document.getElementById('statPending');
    els.statOverdue = document.getElementById('statOverdue');
    els.statOverdueCard = document.getElementById('statOverdueCard');
    els.statCompletionPct = document.getElementById('statCompletionPct');
    els.progressRingFg = document.getElementById('progressRingFg');
    els.mainProgressBar = document.getElementById('mainProgressBar');
    els.mainProgressFill = document.getElementById('mainProgressFill');
    els.progressCaption = document.getElementById('progressCaption');

    els.sidebarProgressPct = document.getElementById('sidebarProgressPct');
    els.sidebarProgressBar = document.getElementById('sidebarProgressBar');
    els.sidebarProgressFill = document.getElementById('sidebarProgressFill');
    els.sidebarProgressMeta = document.getElementById('sidebarProgressMeta');

    els.currentViewTitle = document.getElementById('currentViewTitle');
    els.visibleTaskCount = document.getElementById('visibleTaskCount');
    els.activeFiltersContainer = document.getElementById('activeFiltersContainer');
    els.sortSelect = document.getElementById('sortSelect');
    els.clearCompletedBtn = document.getElementById('clearCompletedBtn');

    els.taskList = document.getElementById('taskList');
    els.emptyState = document.getElementById('emptyState');
    els.emptyTitle = document.getElementById('emptyTitle');
    els.emptyDescription = document.getElementById('emptyDescription');

    // Task Modal
    els.taskModalOverlay = document.getElementById('taskModalOverlay');
    els.taskModalTitle = document.getElementById('taskModalTitle');
    els.taskModalSubtitle = document.getElementById('taskModalSubtitle');
    els.taskModalCloseBtn = document.getElementById('taskModalCloseBtn');
    els.taskForm = document.getElementById('taskForm');
    els.taskTitleInput = document.getElementById('taskTitleInput');
    els.taskTitleError = document.getElementById('taskTitleError');
    els.titleCharCount = document.getElementById('titleCharCount');
    els.taskDescInput = document.getElementById('taskDescInput');
    els.taskDescError = document.getElementById('taskDescError');
    els.descCharCount = document.getElementById('descCharCount');
    els.taskCategorySelect = document.getElementById('taskCategorySelect');
    els.taskDueDateInput = document.getElementById('taskDueDateInput');
    els.quickDateButtons = document.querySelectorAll('[data-date-preset]');
    els.taskCancelBtn = document.getElementById('taskCancelBtn');
    els.taskSaveBtn = document.getElementById('taskSaveBtn');

    // Confirm Modal
    els.confirmModalOverlay = document.getElementById('confirmModalOverlay');
    els.confirmModalTitle = document.getElementById('confirmModalTitle');
    els.confirmModalMessage = document.getElementById('confirmModalMessage');
    els.confirmCancelBtn = document.getElementById('confirmCancelBtn');
    els.confirmActionBtn = document.getElementById('confirmActionBtn');

    els.toastContainer = document.getElementById('toastContainer');
  }

  /* ========================================================================
     4. Local Date Helpers (Timezone-Safe YYYY-MM-DD)
     ======================================================================== */
  function getLocalDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function addDaysToToday(days) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + days);
    return getLocalDateString(date);
  }

  function isValidDateString(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }
    const [y, m, d] = value.split('-').map(Number);
    const parsed = new Date(y, m - 1, d);
    return (
      parsed.getFullYear() === y &&
      parsed.getMonth() === m - 1 &&
      parsed.getDate() === d
    );
  }

  function getDayDifference(dateStr) {
    if (!isValidDateString(dateStr)) return null;
    const todayStr = getLocalDateString();
    const [ty, tm, td] = todayStr.split('-').map(Number);
    const [y, m, d] = dateStr.split('-').map(Number);
    const todayUtc = Date.UTC(ty, tm - 1, td);
    const targetUtc = Date.UTC(y, m - 1, d);
    return Math.round((targetUtc - todayUtc) / 86400000);
  }

  function formatDisplayDate(dateStr) {
    if (!isValidDateString(dateStr)) return '';
    const diff = getDayDifference(dateStr);
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const shortFmt = date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
    });

    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    if (diff === -1) return 'Yesterday';
    if (diff !== null && diff < -1) return `${Math.abs(diff)}d overdue · ${shortFmt}`;
    return shortFmt;
  }

  function isTaskOverdue(task) {
    if (!task || task.completed || !task.dueDate) return false;
    return task.dueDate < getLocalDateString();
  }

  function isTaskDueToday(task) {
    if (!task || !task.dueDate) return false;
    return task.dueDate === getLocalDateString();
  }

  function isTaskUpcoming(task) {
    if (!task || task.completed || !task.dueDate) return false;
    return task.dueDate > getLocalDateString();
  }

  /* ========================================================================
     5. Storage & Data Sanitization
     ======================================================================== */
  function generateId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `tf_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  function sanitizeTask(raw) {
    if (!raw || typeof raw !== 'object') return null;

    const title = typeof raw.title === 'string' ? raw.title.trim().slice(0, TITLE_MAX_LENGTH) : '';
    if (!title) return null;

    const description =
      typeof raw.description === 'string' ? raw.description.trim().slice(0, DESC_MAX_LENGTH) : '';

    const category = VALID_CATEGORIES.includes(raw.category) ? raw.category : 'Other';
    const priority = VALID_PRIORITIES.includes(raw.priority) ? raw.priority : 'Medium';
    const dueDate = isValidDateString(raw.dueDate) ? raw.dueDate : '';
    const completed = Boolean(raw.completed);
    const createdAt =
      typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt)
        ? raw.createdAt
        : Date.now();
    const updatedAt =
      typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
        ? raw.updatedAt
        : createdAt;
    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : generateId();

    return {
      id,
      title,
      description,
      category,
      priority,
      dueDate,
      completed,
      createdAt,
      updatedAt,
    };
  }

  function createSampleTasks() {
    const now = Date.now();
    return [
      {
        id: generateId(),
        title: 'Finalize Q1 product roadmap presentation',
        description: 'Summarize key milestones, resource estimates, and launch timeline for the Monday review.',
        category: 'Work',
        priority: 'High',
        dueDate: addDaysToToday(0),
        completed: false,
        createdAt: now - 1000 * 60 * 60 * 5,
        updatedAt: now - 1000 * 60 * 60 * 5,
      },
      {
        id: generateId(),
        title: 'Renew cloud hosting subscription',
        description: 'Verify billing card details and confirm auto-renewal settings before the invoice closes.',
        category: 'Work',
        priority: 'High',
        dueDate: addDaysToToday(-1),
        completed: false,
        createdAt: now - 1000 * 60 * 60 * 48,
        updatedAt: now - 1000 * 60 * 60 * 48,
      },
      {
        id: generateId(),
        title: 'Complete JavaScript DOM & accessibility notes',
        description: 'Review keyboard navigation patterns, ARIA roles, and event delegation examples.',
        category: 'Study',
        priority: 'Medium',
        dueDate: addDaysToToday(2),
        completed: false,
        createdAt: now - 1000 * 60 * 60 * 12,
        updatedAt: now - 1000 * 60 * 60 * 12,
      },
      {
        id: generateId(),
        title: 'Pick up weekly groceries',
        description: 'Fresh vegetables, oats, Greek yogurt, coffee beans, and olive oil.',
        category: 'Shopping',
        priority: 'Low',
        dueDate: addDaysToToday(1),
        completed: false,
        createdAt: now - 1000 * 60 * 60 * 3,
        updatedAt: now - 1000 * 60 * 60 * 3,
      },
      {
        id: generateId(),
        title: 'Evening 30-minute walk & stretch',
        description: 'Unplug from screens after work and hit the daily step goal.',
        category: 'Personal',
        priority: 'Low',
        dueDate: addDaysToToday(0),
        completed: true,
        createdAt: now - 1000 * 60 * 60 * 24,
        updatedAt: now - 1000 * 60 * 30,
      },
    ];
  }

  function safeStorageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.warn('TaskFlow: Unable to read from LocalStorage.', error);
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      console.warn('TaskFlow: Unable to write to LocalStorage.', error);
      showToast('Could not save changes to browser storage.', 'error');
      return false;
    }
  }

  function loadTasks() {
    const initialized = safeStorageGet(STORAGE_KEYS.INITIALIZED);
    const raw = safeStorageGet(STORAGE_KEYS.TASKS);

    if (raw === null && !initialized) {
      // First-time visit: seed thoughtful sample tasks so workspace feels alive.
      const samples = createSampleTasks();
      state.tasks = samples;
      safeStorageSet(STORAGE_KEYS.INITIALIZED, 'true');
      safeStorageSet(STORAGE_KEYS.TASKS, JSON.stringify(samples));
      return;
    }

    if (!raw) {
      state.tasks = [];
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        throw new Error('Stored tasks data is not an array');
      }
      const seenIds = new Set();
      state.tasks = parsed
        .map(sanitizeTask)
        .filter((task) => {
          if (!task || seenIds.has(task.id)) return false;
          seenIds.add(task.id);
          return true;
        });
    } catch (error) {
      console.warn('TaskFlow: Invalid tasks JSON found in LocalStorage. Resetting safely.', error);
      state.tasks = [];
      safeStorageSet(STORAGE_KEYS.TASKS, JSON.stringify([]));
      safeStorageSet(STORAGE_KEYS.INITIALIZED, 'true');
      showToast('Stored task data was corrupted and has been reset safely.', 'warning');
    }
  }

  function saveTasks() {
    safeStorageSet(STORAGE_KEYS.INITIALIZED, 'true');
    safeStorageSet(STORAGE_KEYS.TASKS, JSON.stringify(state.tasks));
  }

  function loadPreferences() {
    const savedTheme = safeStorageGet(STORAGE_KEYS.THEME);
    if (savedTheme === 'dark' || savedTheme === 'light') {
      state.theme = savedTheme;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      state.theme = 'dark';
    } else {
      state.theme = 'light';
    }
    applyTheme(state.theme, false);

    const savedSort = safeStorageGet(STORAGE_KEYS.SORT);
    if (savedSort && VALID_SORTS.includes(savedSort)) {
      state.sort = savedSort;
      els.sortSelect.value = savedSort;
    }
  }

  /* ========================================================================
     6. Theme & Header Greeting
     ======================================================================== */
  function applyTheme(theme, persist = true) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    els.html.setAttribute('data-theme', state.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#0b101b' : '#4f46e5');
    }
    if (els.themeToggleLabel) {
      els.themeToggleLabel.textContent = state.theme === 'dark' ? 'Light Mode' : 'Dark Mode';
    }
    const labelText =
      state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    els.sidebarThemeToggle.setAttribute('aria-label', labelText);
    els.topbarThemeToggle.setAttribute('aria-label', labelText);
    els.topbarThemeToggle.setAttribute('title', labelText);

    if (persist) {
      safeStorageSet(STORAGE_KEYS.THEME, state.theme);
    }
  }

  function toggleTheme() {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme, true);
  }

  function updateGreetingAndDate() {
    const now = new Date();
    const hour = now.getHours();
    let greeting = 'Welcome back';
    if (hour < 12) greeting = 'Good morning';
    else if (hour < 17) greeting = 'Good afternoon';
    else greeting = 'Good evening';

    els.greetingTitle.textContent = `${greeting}! Let's stay productive.`;
    els.todayDateDisplay.textContent = now.toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  /* ========================================================================
     7. Filtering, Searching & Sorting Pipeline
     ======================================================================== */
  function getFilteredAndSortedTasks() {
    const query = state.search.trim().toLowerCase();

    const filtered = state.tasks.filter((task) => {
      // View filter
      if (state.filter === 'today' && !isTaskDueToday(task)) return false;
      if (state.filter === 'upcoming' && !isTaskUpcoming(task)) return false;
      if (state.filter === 'pending' && task.completed) return false;
      if (state.filter === 'completed' && !task.completed) return false;

      // Category filter
      if (state.category !== 'all' && task.category !== state.category) return false;

      // Priority filter
      if (state.priority !== 'all' && task.priority !== state.priority) return false;

      // Search filter (title + description)
      if (query) {
        const inTitle = task.title.toLowerCase().includes(query);
        const inDesc = task.description.toLowerCase().includes(query);
        if (!inTitle && !inDesc) return false;
      }

      return true;
    });

    return sortTasks(filtered, state.sort);
  }

  function compareDueDates(a, b, ascending = true) {
    const hasA = Boolean(a.dueDate);
    const hasB = Boolean(b.dueDate);
    if (hasA && !hasB) return -1;
    if (!hasA && hasB) return 1;
    if (!hasA && !hasB) return 0;
    const cmp = a.dueDate.localeCompare(b.dueDate);
    return ascending ? cmp : -cmp;
  }

  function sortTasks(list, sortMode) {
    const copy = list.slice();
    copy.sort((a, b) => {
      // Always place completed tasks after pending in smart mode
      if (sortMode === 'smart') {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        const overdueA = isTaskOverdue(a);
        const overdueB = isTaskOverdue(b);
        if (overdueA !== overdueB) return overdueA ? -1 : 1;
        const prioDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (prioDiff !== 0) return prioDiff;
        const dueDiff = compareDueDates(a, b, true);
        if (dueDiff !== 0) return dueDiff;
        return b.createdAt - a.createdAt;
      }

      if (sortMode === 'dueAsc') {
        const dueDiff = compareDueDates(a, b, true);
        return dueDiff !== 0 ? dueDiff : PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      }

      if (sortMode === 'dueDesc') {
        const dueDiff = compareDueDates(a, b, false);
        return dueDiff !== 0 ? dueDiff : PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      }

      if (sortMode === 'priorityDesc') {
        const prioDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        return prioDiff !== 0 ? prioDiff : compareDueDates(a, b, true);
      }

      if (sortMode === 'priorityAsc') {
        const prioDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
        return prioDiff !== 0 ? prioDiff : compareDueDates(a, b, true);
      }

      if (sortMode === 'titleAsc') {
        return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
      }

      // newest
      return b.createdAt - a.createdAt;
    });
    return copy;
  }

  /* ========================================================================
     8. Safe SVG & DOM Builders
     ======================================================================== */
  function createSvgElement(pathDefs, size = 16, viewBox = '0 0 24 24', strokeWidth = 2) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', String(strokeWidth));
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    pathDefs.forEach((def) => {
      const el = document.createElementNS(ns, def.tag || 'path');
      Object.entries(def).forEach(([attr, val]) => {
        if (attr !== 'tag') el.setAttribute(attr, String(val));
      });
      svg.appendChild(el);
    });
    return svg;
  }

  function buildTaskCard(task) {
    const overdue = isTaskOverdue(task);
    const dueToday = isTaskDueToday(task);

    const li = document.createElement('li');
    li.className = `task-card priority-${task.priority.toLowerCase()}`;
    li.dataset.taskId = task.id;
    if (task.completed) li.classList.add('is-completed');
    if (overdue) li.classList.add('is-overdue');

    // Accessible Checkbox
    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'task-check-btn';
    checkBtn.dataset.action = 'toggle';
    checkBtn.setAttribute(
      'aria-label',
      task.completed ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`
    );
    checkBtn.setAttribute('aria-pressed', String(task.completed));
    checkBtn.appendChild(createSvgElement([{ d: 'M5 12.5l4.5 4.5L19 7.5' }], 13, '0 0 24 24', 3));

    // Content Wrapper
    const content = document.createElement('div');
    content.className = 'task-content';

    const title = document.createElement('h3');
    title.className = 'task-title';
    title.textContent = task.title;
    content.appendChild(title);

    if (task.description) {
      const desc = document.createElement('p');
      desc.className = 'task-desc';
      desc.textContent = task.description;
      content.appendChild(desc);
    }

    // Metadata Pills
    const meta = document.createElement('div');
    meta.className = 'task-meta';

    // Category badge
    const catBadge = document.createElement('span');
    catBadge.className = `badge badge-cat-${task.category.toLowerCase()}`;
    const catDot = document.createElement('span');
    catDot.className = `cat-dot cat-dot-${task.category.toLowerCase()}`;
    catDot.style.margin = '0';
    catDot.style.width = '6px';
    catDot.style.height = '6px';
    catBadge.appendChild(catDot);
    catBadge.appendChild(document.createTextNode(task.category));
    meta.appendChild(catBadge);

    // Priority badge
    const prioBadge = document.createElement('span');
    prioBadge.className = `badge badge-prio-${task.priority.toLowerCase()}`;
    const prioDot = document.createElement('span');
    prioDot.className = `priority-dot ${task.priority.toLowerCase()}`;
    prioBadge.appendChild(prioDot);
    prioBadge.appendChild(document.createTextNode(`${task.priority} Priority`));
    meta.appendChild(prioBadge);

    // Due date badge
    if (task.dueDate) {
      const dateBadge = document.createElement('span');
      dateBadge.className = 'badge badge-date';
      if (overdue) dateBadge.classList.add('is-overdue');
      else if (dueToday && !task.completed) dateBadge.classList.add('is-today');

      const iconPaths = overdue
        ? [
            { tag: 'circle', cx: 12, cy: 12, r: 9 },
            { d: 'M12 8v4M12 16h.01' },
          ]
        : [
            { tag: 'rect', x: 3, y: 4, width: 18, height: 18, rx: 2 },
            { d: 'M16 2v4M8 2v4M3 10h18' },
          ];
      dateBadge.appendChild(createSvgElement(iconPaths, 12, '0 0 24 24', 2.2));
      dateBadge.appendChild(document.createTextNode(formatDisplayDate(task.dueDate)));
      dateBadge.title = `Due date: ${task.dueDate}`;
      meta.appendChild(dateBadge);
    }

    if (task.completed) {
      const doneBadge = document.createElement('span');
      doneBadge.className = 'badge badge-completed-label';
      doneBadge.textContent = 'Completed';
      meta.appendChild(doneBadge);
    }

    content.appendChild(meta);

    // Action Buttons (Edit / Delete)
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'task-action-btn btn-edit';
    editBtn.dataset.action = 'edit';
    editBtn.setAttribute('aria-label', `Edit "${task.title}"`);
    editBtn.title = 'Edit task';
    editBtn.appendChild(
      createSvgElement(
        [{ d: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' }, { d: 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' }],
        15
      )
    );

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'task-action-btn btn-delete';
    deleteBtn.dataset.action = 'delete';
    deleteBtn.setAttribute('aria-label', `Delete "${task.title}"`);
    deleteBtn.title = 'Delete task';
    deleteBtn.appendChild(
      createSvgElement(
        [{ d: 'M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6' }],
        15
      )
    );

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(checkBtn);
    li.appendChild(content);
    li.appendChild(actions);

    return li;
  }

  /* ========================================================================
     9. Render Functions
     ======================================================================== */
  function render() {
    renderStatsAndCounts();
    renderFilterIndicators();
    renderTaskList();
  }

  function renderStatsAndCounts() {
    const total = state.tasks.length;
    const completed = state.tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const overdue = state.tasks.filter(isTaskOverdue).length;
    const todayCount = state.tasks.filter(isTaskDueToday).length;
    const upcomingCount = state.tasks.filter(isTaskUpcoming).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Sidebar view counts
    els.countAll.textContent = String(total);
    els.countToday.textContent = String(todayCount);
    els.countUpcoming.textContent = String(upcomingCount);
    els.countPending.textContent = String(pending);
    els.countCompleted.textContent = String(completed);

    // Sidebar category counts
    els.catCountAll.textContent = String(total);
    const catMap = {
      Personal: els.catCountPersonal,
      Work: els.catCountWork,
      Study: els.catCountStudy,
      Shopping: els.catCountShopping,
      Other: els.catCountOther,
    };
    VALID_CATEGORIES.forEach((cat) => {
      catMap[cat].textContent = String(state.tasks.filter((t) => t.category === cat).length);
    });

    // KPI Cards
    els.statTotal.textContent = String(total);
    els.statCompleted.textContent = String(completed);
    els.statPending.textContent = String(pending);
    els.statOverdue.textContent = String(overdue);
    els.statOverdueCard.classList.toggle('has-overdue', overdue > 0);

    // Completion Rate Ring & Bars
    els.statCompletionPct.textContent = `${percentage}%`;
    const offset = RING_CIRCUMFERENCE - (percentage / 100) * RING_CIRCUMFERENCE;
    els.progressRingFg.style.strokeDashoffset = String(offset);
    els.progressRingFg.classList.toggle('is-complete', total > 0 && percentage === 100);

    els.mainProgressBar.setAttribute('aria-valuenow', String(percentage));
    els.mainProgressFill.style.width = `${percentage}%`;
    els.mainProgressFill.classList.toggle('is-complete', total > 0 && percentage === 100);

    els.progressCaption.textContent =
      total === 0
        ? 'No tasks yet'
        : percentage === 100
          ? 'All tasks completed!'
          : `${completed} of ${total} tasks completed`;

    // Sidebar Mini Progress
    els.sidebarProgressPct.textContent = `${percentage}%`;
    els.sidebarProgressBar.setAttribute('aria-valuenow', String(percentage));
    els.sidebarProgressFill.style.width = `${percentage}%`;
    els.sidebarProgressMeta.textContent = `${completed} of ${total} completed`;

    // Clear Completed button state
    els.clearCompletedBtn.disabled = completed === 0;
  }

  function renderFilterIndicators() {
    // Sync nav view buttons (sidebar + mobile strip)
    els.navFilterButtons.forEach((btn) => {
      const isActive = btn.dataset.filter === state.filter;
      btn.classList.toggle('active', isActive);
      if (btn.hasAttribute('aria-pressed')) {
        btn.setAttribute('aria-pressed', String(isActive));
      }
    });

    // Sync category buttons
    els.navCategoryButtons.forEach((btn) => {
      const isActive = btn.dataset.category === state.category;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    // Sync priority pills
    els.priorityButtons.forEach((btn) => {
      const isActive = btn.dataset.priority === state.priority;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    // View heading
    els.currentViewTitle.textContent =
      state.category !== 'all'
        ? `${state.category} · ${VIEW_TITLES[state.filter]}`
        : VIEW_TITLES[state.filter];

    // Search clear button visibility
    const hasSearch = state.search.trim().length > 0;
    els.searchClearBtn.hidden = !hasSearch;
    els.searchWrapper.classList.toggle('has-value', hasSearch);

    // Removable active filter chips
    els.activeFiltersContainer.textContent = '';

    if (state.category !== 'all') {
      els.activeFiltersContainer.appendChild(
        createFilterChip(`Category: ${state.category}`, () => {
          state.category = 'all';
          render();
        })
      );
    }

    if (state.priority !== 'all') {
      els.activeFiltersContainer.appendChild(
        createFilterChip(`Priority: ${state.priority}`, () => {
          state.priority = 'all';
          render();
        })
      );
    }

    if (hasSearch) {
      els.activeFiltersContainer.appendChild(
        createFilterChip(`Search: "${state.search.trim()}"`, () => {
          state.search = '';
          els.searchInput.value = '';
          render();
        })
      );
    }
  }

  function createFilterChip(label, onRemove) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'filter-chip';
    chip.setAttribute('aria-label', `Remove filter ${label}`);
    chip.appendChild(document.createTextNode(`${label} `));
    chip.appendChild(createSvgElement([{ d: 'M18 6L6 18M6 6l12 12' }], 12, '0 0 24 24', 2.5));
    chip.addEventListener('click', onRemove);
    return chip;
  }

  function renderTaskList() {
    const visibleTasks = getFilteredAndSortedTasks();
    const countLabel = visibleTasks.length === 1 ? '1 task' : `${visibleTasks.length} tasks`;
    els.visibleTaskCount.textContent = countLabel;

    els.taskList.textContent = '';

    if (visibleTasks.length === 0) {
      els.taskList.hidden = true;
      els.emptyState.hidden = false;
      updateEmptyStateContent();
      return;
    }

    els.taskList.hidden = false;
    els.emptyState.hidden = true;

    const fragment = document.createDocumentFragment();
    visibleTasks.forEach((task) => {
      fragment.appendChild(buildTaskCard(task));
    });
    els.taskList.appendChild(fragment);
  }

  function updateEmptyStateContent() {
    const hasAnyFilters =
      state.filter !== 'all' ||
      state.category !== 'all' ||
      state.priority !== 'all' ||
      state.search.trim().length > 0;

    if (state.tasks.length === 0) {
      els.emptyTitle.textContent = 'Your task list is spotless!';
      els.emptyDescription.textContent =
        'Add your first task to start organizing your day, setting priorities, and tracking progress.';
      els.emptyAddTaskBtn.hidden = false;
      els.emptyResetFiltersBtn.hidden = true;
      els.loadSamplesBtn.hidden = false;
      return;
    }

    if (hasAnyFilters) {
      const titles = {
        today: 'Nothing due today',
        upcoming: 'No upcoming tasks scheduled',
        pending: 'All caught up — no pending tasks!',
        completed: 'No completed tasks yet',
      };
      els.emptyTitle.textContent =
        state.search.trim() || state.priority !== 'all' || state.category !== 'all'
          ? 'No matching tasks found'
          : titles[state.filter] || 'No tasks match this view';

      els.emptyDescription.textContent =
        'Try adjusting your search keywords or resetting the active filters to see all tasks.';
      els.emptyAddTaskBtn.hidden = false;
      els.emptyResetFiltersBtn.hidden = false;
      els.loadSamplesBtn.hidden = true;
    }
  }

  /* ========================================================================
     10. CRUD Operations
     ======================================================================== */
  function addTask(data) {
    const now = Date.now();
    const task = sanitizeTask({
      id: generateId(),
      title: data.title,
      description: data.description,
      category: data.category,
      priority: data.priority,
      dueDate: data.dueDate,
      completed: false,
      createdAt: now,
      updatedAt: now,
    });

    if (!task) return false;
    state.tasks.unshift(task);
    saveTasks();
    render();
    showToast('Task added successfully.', 'success');
    return true;
  }

  function updateTask(taskId, data) {
    const idx = state.tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) return false;

    const existing = state.tasks[idx];
    const updated = sanitizeTask({
      ...existing,
      title: data.title,
      description: data.description,
      category: data.category,
      priority: data.priority,
      dueDate: data.dueDate,
      updatedAt: Date.now(),
    });

    if (!updated) return false;
    state.tasks[idx] = updated;
    saveTasks();
    render();
    showToast('Task updated successfully.', 'info');
    return true;
  }

  function toggleTaskCompletion(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;

    task.completed = !task.completed;
    task.updatedAt = Date.now();
    saveTasks();
    render();
    showToast(
      task.completed ? 'Task marked as completed!' : 'Task reopened as pending.',
      task.completed ? 'success' : 'info'
    );
  }

  function deleteTaskConfirmed(taskId) {
    const idx = state.tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) return;

    const [removed] = state.tasks.splice(idx, 1);
    state.lastDeletedTask = removed;
    state.lastDeletedIndex = idx;
    saveTasks();
    render();

    showToast('Task deleted.', 'info', {
      undoLabel: 'Undo',
      onUndo: () => {
        if (!state.lastDeletedTask) return;
        const restoreIdx = Math.min(Math.max(0, state.lastDeletedIndex), state.tasks.length);
        state.tasks.splice(restoreIdx, 0, state.lastDeletedTask);
        state.lastDeletedTask = null;
        state.lastDeletedIndex = -1;
        saveTasks();
        render();
        showToast('Task restored.', 'success');
      },
    });
  }

  function clearCompletedConfirmed() {
    const count = state.tasks.filter((t) => t.completed).length;
    if (count === 0) return;

    state.tasks = state.tasks.filter((t) => !t.completed);
    saveTasks();
    render();
    showToast(
      count === 1 ? '1 completed task cleared.' : `${count} completed tasks cleared.`,
      'success'
    );
  }

  function resetAllFilters() {
    state.filter = 'all';
    state.category = 'all';
    state.priority = 'all';
    state.search = '';
    els.searchInput.value = '';
    render();
  }

  /* ========================================================================
     11. Modals (Task Create/Edit & Confirmation)
     ======================================================================== */
  function openTaskModal(taskId = null) {
    state.lastFocusedElement = document.activeElement;
    state.editingTaskId = taskId;
    state.isSubmitting = false;
    els.taskSaveBtn.disabled = false;
    clearFormValidation();

    if (taskId) {
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return;
      els.taskModalTitle.textContent = 'Edit Task';
      els.taskModalSubtitle.textContent = 'Update your task details and save your changes.';
      els.taskSaveBtn.textContent = 'Update Task';
      els.taskTitleInput.value = task.title;
      els.taskDescInput.value = task.description;
      els.taskCategorySelect.value = task.category;
      els.taskDueDateInput.value = task.dueDate;
      setSelectedPriority(task.priority);
    } else {
      els.taskModalTitle.textContent = 'Create New Task';
      els.taskModalSubtitle.textContent = 'Add details, priority, and a due date to stay on track.';
      els.taskSaveBtn.textContent = 'Save Task';
      els.taskForm.reset();
      els.taskCategorySelect.value = state.category !== 'all' ? state.category : 'Personal';
      els.taskDueDateInput.value = state.filter === 'today' ? getLocalDateString() : '';
      setSelectedPriority(state.priority !== 'all' ? state.priority : 'Medium');
    }

    updateCharCounters();
    els.taskModalOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => els.taskTitleInput.focus(), 20);
  }

  function closeTaskModal() {
    els.taskModalOverlay.hidden = true;
    state.editingTaskId = null;
    els.taskSaveBtn.disabled = false;
    restoreFocusAndScroll();
  }

  function openConfirmModal({ title, message, confirmLabel = 'Confirm', onConfirm }) {
    state.lastFocusedElement = document.activeElement;
    state.confirmCallback = onConfirm;
    els.confirmModalTitle.textContent = title;
    els.confirmModalMessage.textContent = message;
    els.confirmActionBtn.textContent = confirmLabel;
    els.confirmModalOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => els.confirmCancelBtn.focus(), 20);
  }

  function closeConfirmModal() {
    els.confirmModalOverlay.hidden = true;
    state.confirmCallback = null;
    restoreFocusAndScroll();
  }

  function restoreFocusAndScroll() {
    const anyModalOpen = !els.taskModalOverlay.hidden || !els.confirmModalOverlay.hidden;
    if (!anyModalOpen) {
      document.body.style.overflow = '';
      if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
        state.lastFocusedElement.focus();
      }
      state.lastFocusedElement = null;
    }
  }

  function getSelectedPriority() {
    const checked = els.taskForm.querySelector('input[name="taskPriority"]:checked');
    return checked && VALID_PRIORITIES.includes(checked.value) ? checked.value : 'Medium';
  }

  function setSelectedPriority(value) {
    const target = els.taskForm.querySelector(`input[name="taskPriority"][value="${value}"]`);
    if (target) target.checked = true;
  }

  function clearFormValidation() {
    els.taskTitleError.textContent = '';
    els.taskDescError.textContent = '';
    els.taskTitleInput.classList.remove('is-invalid');
    els.taskDescInput.classList.remove('is-invalid');
  }

  function updateCharCounters() {
    els.titleCharCount.textContent = `${els.taskTitleInput.value.length} / ${TITLE_MAX_LENGTH}`;
    els.descCharCount.textContent = `${els.taskDescInput.value.length} / ${DESC_MAX_LENGTH}`;
  }

  function validateTaskForm() {
    clearFormValidation();
    let isValid = true;

    const title = els.taskTitleInput.value.trim();
    const description = els.taskDescInput.value.trim();

    if (!title) {
      els.taskTitleError.textContent = 'Please enter a task title.';
      els.taskTitleInput.classList.add('is-invalid');
      els.taskTitleInput.focus();
      isValid = false;
    } else if (title.length > TITLE_MAX_LENGTH) {
      els.taskTitleError.textContent = `Title must be ${TITLE_MAX_LENGTH} characters or fewer.`;
      els.taskTitleInput.classList.add('is-invalid');
      isValid = false;
    }

    if (description.length > DESC_MAX_LENGTH) {
      els.taskDescError.textContent = `Description must be ${DESC_MAX_LENGTH} characters or fewer.`;
      els.taskDescInput.classList.add('is-invalid');
      isValid = false;
    }

    return isValid;
  }

  function handleTaskFormSubmit(event) {
    event.preventDefault();

    // Prevent duplicate creation caused by rapid double-clicks or queued events
    if (state.isSubmitting || els.taskModalOverlay.hidden) return;
    if (!validateTaskForm()) return;

    state.isSubmitting = true;
    els.taskSaveBtn.disabled = true;

    const payload = {
      title: els.taskTitleInput.value.trim(),
      description: els.taskDescInput.value.trim(),
      category: els.taskCategorySelect.value,
      priority: getSelectedPriority(),
      dueDate: isValidDateString(els.taskDueDateInput.value) ? els.taskDueDateInput.value : '',
    };

    const success = state.editingTaskId
      ? updateTask(state.editingTaskId, payload)
      : addTask(payload);

    if (success) {
      closeTaskModal();
    } else {
      state.isSubmitting = false;
      els.taskSaveBtn.disabled = false;
      showToast('Could not save the task. Please check your input.', 'error');
    }
  }

  /* ========================================================================
     12. Mobile Sidebar Drawer
     ======================================================================== */
  function openSidebar() {
    els.sidebar.classList.add('is-open');
    els.sidebarBackdrop.classList.add('visible');
    els.menuToggleBtn.setAttribute('aria-expanded', 'true');
  }

  function closeSidebar() {
    els.sidebar.classList.remove('is-open');
    els.sidebarBackdrop.classList.remove('visible');
    els.menuToggleBtn.setAttribute('aria-expanded', 'false');
  }

  /* ========================================================================
     13. Toast Notifications
     ======================================================================== */
  function showToast(message, type = 'success', options = {}) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');

    const dot = document.createElement('span');
    dot.className = 'toast-dot';
    dot.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.className = 'toast-text';
    text.textContent = message;

    toast.appendChild(dot);
    toast.appendChild(text);

    let dismissTimer = null;

    const dismiss = () => {
      if (toast.classList.contains('is-leaving')) return;
      clearTimeout(dismissTimer);
      toast.classList.add('is-leaving');
      setTimeout(() => toast.remove(), 200);
    };

    if (options.undoLabel && typeof options.onUndo === 'function') {
      const undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'toast-undo-btn';
      undoBtn.textContent = options.undoLabel;
      undoBtn.addEventListener('click', () => {
        options.onUndo();
        dismiss();
      });
      toast.appendChild(undoBtn);
    }

    els.toastContainer.appendChild(toast);

    // Keep maximum 3 toasts visible at a time
    while (els.toastContainer.children.length > 3) {
      els.toastContainer.firstElementChild.remove();
    }

    dismissTimer = setTimeout(dismiss, options.undoLabel ? 4800 : 3000);
  }

  /* ========================================================================
     14. Event Listeners
     ======================================================================== */
  function bindEvents() {
    // Mobile sidebar controls
    els.menuToggleBtn.addEventListener('click', openSidebar);
    els.sidebarCloseBtn.addEventListener('click', closeSidebar);
    els.sidebarBackdrop.addEventListener('click', closeSidebar);

    els.brandLink.addEventListener('click', (event) => {
      event.preventDefault();
      resetAllFilters();
      closeSidebar();
    });

    // Theme toggles
    els.sidebarThemeToggle.addEventListener('click', toggleTheme);
    els.topbarThemeToggle.addEventListener('click', toggleTheme);

    // Add Task buttons
    els.sidebarAddTaskBtn.addEventListener('click', () => {
      closeSidebar();
      openTaskModal();
    });
    els.topbarAddTaskBtn.addEventListener('click', () => openTaskModal());
    els.emptyAddTaskBtn.addEventListener('click', () => openTaskModal());
    els.emptyResetFiltersBtn.addEventListener('click', resetAllFilters);

    els.loadSamplesBtn.addEventListener('click', () => {
      const samples = createSampleTasks();
      state.tasks = samples;
      saveTasks();
      render();
      showToast('Sample tasks loaded.', 'success');
    });

    // View filter buttons (sidebar & mobile strip)
    els.navFilterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter;
        closeSidebar();
        render();
      });
    });

    // Category filter buttons
    els.navCategoryButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.category;
        closeSidebar();
        render();
      });
    });

    // Priority filter pills
    els.priorityButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.priority = btn.dataset.priority;
        render();
      });
    });

    // Stat cards quick-filter click & keyboard activation
    els.statClickCards.forEach((card) => {
      const activate = () => {
        state.filter = card.dataset.statClick;
        state.category = 'all';
        render();
      };
      card.addEventListener('click', activate);
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activate();
        }
      });
    });

    // Search input
    els.searchInput.addEventListener('input', () => {
      state.search = els.searchInput.value;
      render();
    });

    els.searchClearBtn.addEventListener('click', () => {
      state.search = '';
      els.searchInput.value = '';
      els.searchInput.focus();
      render();
    });

    // Sort select
    els.sortSelect.addEventListener('change', () => {
      if (VALID_SORTS.includes(els.sortSelect.value)) {
        state.sort = els.sortSelect.value;
        safeStorageSet(STORAGE_KEYS.SORT, state.sort);
        render();
      }
    });

    // Clear completed tasks
    els.clearCompletedBtn.addEventListener('click', () => {
      const completedCount = state.tasks.filter((t) => t.completed).length;
      if (completedCount === 0) return;

      openConfirmModal({
        title: 'Clear completed tasks?',
        message:
          completedCount === 1
            ? 'This will permanently remove 1 completed task from your list.'
            : `This will permanently remove all ${completedCount} completed tasks from your list.`,
        confirmLabel: 'Clear Completed',
        onConfirm: clearCompletedConfirmed,
      });
    });

    // Event delegation for task card actions
    els.taskList.addEventListener('click', (event) => {
      const actionBtn = event.target.closest('[data-action]');
      if (!actionBtn) return;

      const card = actionBtn.closest('.task-card');
      if (!card) return;
      const taskId = card.dataset.taskId;
      const action = actionBtn.dataset.action;

      if (action === 'toggle') {
        toggleTaskCompletion(taskId);
      } else if (action === 'edit') {
        openTaskModal(taskId);
      } else if (action === 'delete') {
        const task = state.tasks.find((t) => t.id === taskId);
        if (!task) return;
        openConfirmModal({
          title: 'Delete this task?',
          message: `"${task.title}" will be removed from your list.`,
          confirmLabel: 'Delete Task',
          onConfirm: () => deleteTaskConfirmed(taskId),
        });
      }
    });

    // Task modal events
    els.taskForm.addEventListener('submit', handleTaskFormSubmit);
    els.taskModalCloseBtn.addEventListener('click', closeTaskModal);
    els.taskCancelBtn.addEventListener('click', closeTaskModal);
    els.taskModalOverlay.addEventListener('click', (event) => {
      if (event.target === els.taskModalOverlay) closeTaskModal();
    });

    els.taskTitleInput.addEventListener('input', () => {
      updateCharCounters();
      if (els.taskTitleInput.value.trim()) {
        els.taskTitleError.textContent = '';
        els.taskTitleInput.classList.remove('is-invalid');
      }
    });

    els.taskDescInput.addEventListener('input', updateCharCounters);

    // Quick due date preset buttons inside modal
    els.quickDateButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.datePreset;
        if (preset === 'today') els.taskDueDateInput.value = addDaysToToday(0);
        else if (preset === 'tomorrow') els.taskDueDateInput.value = addDaysToToday(1);
        else if (preset === 'week') els.taskDueDateInput.value = addDaysToToday(7);
        else if (preset === 'clear') els.taskDueDateInput.value = '';
      });
    });

    // Confirmation modal events
    els.confirmCancelBtn.addEventListener('click', closeConfirmModal);
    els.confirmModalOverlay.addEventListener('click', (event) => {
      if (event.target === els.confirmModalOverlay) closeConfirmModal();
    });
    els.confirmActionBtn.addEventListener('click', () => {
      const callback = state.confirmCallback;
      closeConfirmModal();
      if (typeof callback === 'function') callback();
    });

    // Global keyboard shortcuts
    document.addEventListener('keydown', handleGlobalKeydown);

    // Sync across multiple browser tabs
    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_KEYS.TASKS) {
        loadTasks();
        render();
      } else if (event.key === STORAGE_KEYS.THEME) {
        const nextTheme = event.newValue === 'dark' ? 'dark' : 'light';
        applyTheme(nextTheme, false);
      }
    });
  }

  function handleGlobalKeydown(event) {
    if (event.key === 'Escape') {
      if (!els.confirmModalOverlay.hidden) {
        closeConfirmModal();
        return;
      }
      if (!els.taskModalOverlay.hidden) {
        closeTaskModal();
        return;
      }
      if (els.sidebar.classList.contains('is-open')) {
        closeSidebar();
        return;
      }
      if (document.activeElement === els.searchInput && state.search) {
        state.search = '';
        els.searchInput.value = '';
        render();
      }
      return;
    }

    // Skip single-key shortcuts while typing or when a modal is open
    const tag = event.target && event.target.tagName;
    const isTypingField =
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      (event.target && event.target.isContentEditable);

    if (
      isTypingField ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      !els.taskModalOverlay.hidden ||
      !els.confirmModalOverlay.hidden
    ) {
      return;
    }

    if (event.key === 'n' || event.key === 'N') {
      event.preventDefault();
      openTaskModal();
    } else if (event.key === '/') {
      event.preventDefault();
      els.searchInput.focus();
    }
  }

  /* ========================================================================
     15. Initialization
     ======================================================================== */
  function init() {
    cacheElements();
    loadPreferences();
    loadTasks();
    updateGreetingAndDate();
    bindEvents();
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
