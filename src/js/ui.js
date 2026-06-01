import { Utils } from './utils.js';
import { Calendar } from './calendar.js';
import { Profiles } from './profiles.js';

export const UI = {
  renderCalendar() {
    const calendarGrid = document.getElementById('calendar-grid');
    if (!calendarGrid) return;

    calendarGrid.innerHTML = '';

    const weekHeader = document.createElement('div');
    weekHeader.className = 'col-span-7 mb-4 flex items-center justify-between';
    weekHeader.innerHTML = `
      <button id="prev-week" class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">← Previous</button>
      <h2 class="text-xl font-semibold">${Calendar.getWeekLabel()}</h2>
      <button id="next-week" class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">Next →</button>
    `;
    calendarGrid.appendChild(weekHeader);

    Calendar.currentWeek.forEach(date => {
      const dateStr = Utils.formatDate(date);
      const dayName = Utils.getDayName(date);
      const dayNum = date.getDate();
      const profiles = Calendar.getProfilesForDay(dateStr);

      const dayColumn = document.createElement('div');
      dayColumn.className = 'border border-gray-300 rounded-lg p-3 bg-white min-h-64';
      dayColumn.dataset.date = dateStr;

      const header = document.createElement('div');
      header.className = 'font-semibold text-gray-700 mb-3 border-b pb-2';
      header.innerHTML = `<div>${dayName}</div><div class="text-sm text-gray-500">${dayNum}</div>`;
      dayColumn.appendChild(header);

      const dropZone = document.createElement('div');
      dropZone.className = 'drop-zone bg-white rounded min-h-48 p-2 transition';
      dropZone.dataset.dropZone = dateStr;

      profiles.forEach(item => {
        const card = this.createScheduledCard(item, dateStr);
        dropZone.appendChild(card);
      });

      dayColumn.appendChild(dropZone);
      calendarGrid.appendChild(dayColumn);

      window.app?.setupDropZoneListeners?.(dropZone, dateStr);
    });

    document.getElementById('prev-week')?.addEventListener('click', () => {
      Calendar.previousWeek();
      this.renderCalendar();
    });
    document.getElementById('next-week')?.addEventListener('click', () => {
      Calendar.nextWeek();
      this.renderCalendar();
    });
  },

  renderProfiles(profiles) {
    const profilesContainer = document.getElementById('profiles-content');
    if (!profilesContainer) return;

    profilesContainer.innerHTML = '';
    if (profiles.length === 0) {
      profilesContainer.innerHTML = '<div class="text-gray-500 text-center py-4">All profiles scheduled</div>';
      return;
    }

    profiles.forEach(profile => {
      const card = this.createProfileCard(profile);
      profilesContainer.appendChild(card);
    });
  },

  createProfileCard(profile) {
    const card = document.createElement('div');
    card.className = 'p-3 bg-blue-50 border border-blue-200 rounded cursor-move hover:shadow-md transition';
    card.dataset.profileId = profile.id;
    card.dataset.firstName = profile.first_name;
    card.dataset.lastName = profile.last_name;
    card.dataset.rank = profile.rank;
    card.dataset.position = profile.position;
    card.draggable = true;

    card.innerHTML = `
      <div class="font-semibold text-sm text-gray-800">${profile.first_name} ${profile.last_name}</div>
      <div class="text-xs text-gray-600 mt-1">${profile.rank}</div>
      <div class="text-xs text-gray-600">${profile.position}</div>
    `;

    window.app?.setupDraggableProfile?.(card);
    return card;
  },

  createScheduledCard(item, dateStr) {
    const card = document.createElement('div');
    card.className = 'p-2 bg-green-100 border border-green-300 rounded text-sm mb-2 cursor-grab active:cursor-grabbing flex justify-between items-start scheduled-card';
    card.dataset.itemId = item.id;
    card.dataset.dateStr = dateStr;
    card.dataset.profileId = item.profileId;
    card.draggable = true;

    const info = document.createElement('div');
    info.innerHTML = `
      <div class="font-semibold text-gray-800">${item.profile.first_name} ${item.profile.last_name}</div>
      <div class="text-xs text-gray-600">${item.profile.rank}</div>
    `;

    const removeBtn = document.createElement('button');
    removeBtn.className = 'text-red-500 hover:text-red-700 text-lg leading-none';
    removeBtn.innerHTML = '×';
    removeBtn.onclick = (e) => {
      e.stopPropagation();
      Calendar.removeProfileFromDay(dateStr, item.id);
      window.app?.refreshUI?.();
    };

    card.appendChild(info);
    card.appendChild(removeBtn);

    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.effectAllowed = 'move';
      const payload = {
        itemId: item.id,
        fromDate: dateStr,
        profile: item.profile
      };
      e.dataTransfer.setData('application/x-scheduled-item', JSON.stringify(payload));
      card.classList.add('opacity-50');
    });
    card.addEventListener('dragend', () => {
      card.classList.remove('opacity-50');
    });

    return card;
  },

  renderFilters() {
    const filtersContainer = document.getElementById('filters-content');
    if (!filtersContainer) return;

    const ranks = Profiles.getRanks();
    const positions = Profiles.getPositions();

    filtersContainer.innerHTML = `
      <div class="flex flex-col gap-3">
        <div>
          <input type="text" id="search-input" placeholder="Search profiles..." class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500">
        </div>
        <div class="grid grid-cols-2 gap-2">
          <select id="rank-filter" class="px-2 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">All Ranks</option>
            ${ranks.map(r => `<option value="${r}">${r}</option>`).join('')}
          </select>
          <select id="position-filter" class="px-2 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">All Positions</option>
            ${positions.map(p => `<option value="${p}">${p}</option>`).join('')}
          </select>
        </div>
        <button id="reset-filters" class="px-3 py-2 bg-gray-400 text-white rounded hover:bg-gray-500 text-sm">Reset Filters</button>
      </div>
    `;

    window.app?.setupFilterListeners?.();
  }
};
