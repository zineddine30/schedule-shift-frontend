import { Calendar } from './calendar.js';
import { Profiles } from './profiles.js';
import { DragDrop } from './dragdrop.js';
import { Filters } from './filters.js';
import { UI } from './ui.js';

class SchedulerApp {
  async init() {
    await Profiles.load();
    Calendar.init();
    UI.renderFilters();
    UI.renderProfiles(Profiles.getFiltered());
    UI.renderCalendar();
    this.setupProfileControls();
    DragDrop.init((profile, dateStr) => {
      if (!profile || !dateStr) return;
      Calendar.addProfileToDay(dateStr, profile.id, {
        id: profile.id,
        first_name: profile.firstName,
        last_name: profile.lastName,
        rank: profile.rank,
        position: profile.position
      });
      this.refreshUI();
    });
  }

  refreshUI() {
    UI.renderProfiles(Profiles.getFiltered());
    UI.renderCalendar();
  }

  setupFilterListeners() {
    const searchInput = document.getElementById('search-input');
    const rankFilter = document.getElementById('rank-filter');
    const positionFilter = document.getElementById('position-filter');
    const resetBtn = document.getElementById('reset-filters');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        Filters.setSearchTerm(e.target.value);
        Profiles.applyFilter(Filters.searchTerm, Filters.activeFilters);
        UI.renderProfiles(Profiles.getFiltered());
      });
    }
    if (rankFilter) {
      rankFilter.addEventListener('change', (e) => {
        Filters.setFilter('rank', e.target.value);
        Profiles.applyFilter(Filters.searchTerm, Filters.activeFilters);
        UI.renderProfiles(Profiles.getFiltered());
      });
    }
    if (positionFilter) {
      positionFilter.addEventListener('change', (e) => {
        Filters.setFilter('position', e.target.value);
        Profiles.applyFilter(Filters.searchTerm, Filters.activeFilters);
        UI.renderProfiles(Profiles.getFiltered());
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        Filters.reset();
        if (searchInput) searchInput.value = '';
        if (rankFilter) rankFilter.value = '';
        if (positionFilter) positionFilter.value = '';
        Profiles.applyFilter(Filters.searchTerm, Filters.activeFilters);
        UI.renderProfiles(Profiles.getFiltered());
      });
    }
  }

  setupProfileControls() {
    const resetProfilesBtn = document.getElementById('reset-profiles');
    if (!resetProfilesBtn) return;

    resetProfilesBtn.addEventListener('click', async () => {
      try {
        await Profiles.reloadDefaultProfiles();
        Filters.reset();

        const searchInput = document.getElementById('search-input');
        const rankFilter = document.getElementById('rank-filter');
        const positionFilter = document.getElementById('position-filter');

        if (searchInput) searchInput.value = '';
        if (rankFilter) rankFilter.value = '';
        if (positionFilter) positionFilter.value = '';

        UI.renderFilters();
        UI.renderProfiles(Profiles.getFiltered());
        UI.renderCalendar();
      } catch (err) {
        console.error('Failed to reset profiles', err);
        alert('Unable to reload default profiles.');
      }
    });
  }

  setupDraggableProfile(card) {
    DragDrop.attachProfileCard(card);
  }

  setupDropZoneListeners(dropZone, dateStr) {
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('border-2', 'border-blue-500', 'bg-blue-50');
    });
    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('border-2', 'border-blue-500', 'bg-blue-50');
    });
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('border-2', 'border-blue-500', 'bg-blue-50');

      const scheduledPayload = e.dataTransfer.getData('application/x-scheduled-item');
      if (scheduledPayload) {
        try {
          const payload = JSON.parse(scheduledPayload);
          if (payload && payload.itemId && payload.fromDate) {
            Calendar.moveProfileToDay(payload.fromDate, payload.itemId, dateStr);
            this.refreshUI();
            return;
          }
        } catch (err) {
          console.warn('Scheduled item move ignored', err);
        }
      }

      const sidebarPayload = e.dataTransfer.getData('application/json');
      if (!sidebarPayload) return;
      try {
        const profile = JSON.parse(sidebarPayload);
        Calendar.addProfileToDay(dateStr, profile.id, {
          id: profile.id,
          first_name: profile.firstName,
          last_name: profile.lastName,
          rank: profile.rank,
          position: profile.position
        });
        this.refreshUI();
      } catch (err) {
        console.warn('Drop ignored', err);
      }
    });
  }
}

window.app = new SchedulerApp();
window.addEventListener('DOMContentLoaded', () => {
  window.app.init();
});
