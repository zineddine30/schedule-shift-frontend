/**
 * Collapse/Expand state management
 */

export const CollapseState = {
  states: {
    filters: true,
    profiles: true
  },

  /**
   * Initialize collapse state from localStorage
   */
  init() {
    const stored = localStorage.getItem('collapseState');
    if (stored) {
      this.states = JSON.parse(stored);
    }
    this.setupToggleButtons();
  },

  /**
   * Save state to localStorage
   */
  saveState() {
    localStorage.setItem('collapseState', JSON.stringify(this.states));
  },

  /**
   * Toggle collapse state
   */
  toggle(key) {
    this.states[key] = !this.states[key];
    this.saveState();
    this.updateUI(key);
  },

  /**
   * Setup toggle button listeners
   */
  setupToggleButtons() {
    const filterToggle = document.getElementById('toggle-filters');
    const profileToggle = document.getElementById('toggle-profiles');

    if (filterToggle) {
      filterToggle.addEventListener('click', () => {
        this.toggle('filters');
      });
    }

    if (profileToggle) {
      profileToggle.addEventListener('click', () => {
        this.toggle('profiles');
      });
    }

    // Apply initial state
    this.updateUI('filters');
    this.updateUI('profiles');
  },

  /**
   * Update UI based on state
   */
  updateUI(key) {
    const isExpanded = this.states[key];

    if (key === 'filters') {
      const content = document.getElementById('filters-content');
      const icon = document.getElementById('filter-toggle-icon');
      if (content) {
        content.classList.toggle('collapsed', !isExpanded);
        if (icon) icon.textContent = isExpanded ? '−' : '+';
      }
    } else if (key === 'profiles') {
      const content = document.getElementById('profiles-content');
      const icon = document.getElementById('profiles-toggle-icon');
      const sidebar = document.getElementById('profiles-sidebar');
      const schedulerWrapper = document.getElementById('scheduler-wrapper');
      const calendarSection = document.getElementById('calendar-section');

      if (content) {
        content.classList.toggle('collapsed', !isExpanded);
        if (icon) icon.textContent = isExpanded ? '−' : '+';
        if (sidebar) {
          sidebar.classList.toggle('profiles-collapsed', !isExpanded);
          sidebar.style.position = '';
          sidebar.style.left = '';
          sidebar.style.right = '';
          sidebar.style.top = '';
          sidebar.style.bottom = '';
          sidebar.style.height = '';
          sidebar.style.zIndex = '';
        }
        if (schedulerWrapper) {
          schedulerWrapper.classList.toggle('profiles-collapsed-active', !isExpanded);
        }
        if (calendarSection) {
          if (isExpanded) {
            calendarSection.classList.remove('lg:col-span-4');
            calendarSection.classList.add('lg:col-span-3');
          } else {
            calendarSection.classList.remove('lg:col-span-3');
            calendarSection.classList.add('lg:col-span-4');
          }
        }
      }
    }
  },

  /**
   * Get collapse state
   */
  isExpanded(key) {
    return this.states[key];
  }
};
