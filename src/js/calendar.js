import { Utils } from './utils.js';

export const Calendar = {
  currentWeek: [],
  scheduledItems: {},

  init() {
    const today = new Date();
    const day = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((day + 6) % 7));

    this.currentWeek = Array.from({ length: 7 }, (_, i) => {
      const next = new Date(monday);
      next.setDate(monday.getDate() + i);
      return next;
    });

    this.scheduledItems = this.loadFromStorage() || {};
  },

  getWeekLabel() {
    const first = this.currentWeek[0];
    const last = this.currentWeek[6];
    return `${first.toLocaleString('default', { month: 'short' })} ${first.getDate()} - ${last.toLocaleString('default', { month: 'short' })} ${last.getDate()}, ${last.getFullYear()}`;
  },

  previousWeek() {
    this.currentWeek = this.currentWeek.map(date => {
      const next = new Date(date);
      next.setDate(date.getDate() - 7);
      return next;
    });
  },

  nextWeek() {
    this.currentWeek = this.currentWeek.map(date => {
      const next = new Date(date);
      next.setDate(date.getDate() + 7);
      return next;
    });
  },

  getProfilesForDay(dateStr) {
    return this.scheduledItems[dateStr] || [];
  },

  addProfileToDay(dateStr, profileId, profile) {
    if (!this.scheduledItems[dateStr]) {
      this.scheduledItems[dateStr] = [];
    }
    this.scheduledItems[dateStr].push({ id: `${profileId}-${Date.now()}`, profileId, profile });
    this.saveToStorage();
  },

  removeProfileFromDay(dateStr, itemId) {
    if (!this.scheduledItems[dateStr]) return;
    this.scheduledItems[dateStr] = this.scheduledItems[dateStr].filter(item => item.id !== itemId);
    this.saveToStorage();
  },

  moveProfileToDay(fromDate, itemId, toDate) {
    const items = this.scheduledItems[fromDate] || [];
    const item = items.find(x => x.id === itemId);
    if (!item) return;
    this.removeProfileFromDay(fromDate, itemId);
    this.addProfileToDay(toDate, item.profileId, item.profile);
  },

  getAllScheduledProfileIds() {
    return Object.values(this.scheduledItems).flat().map(item => String(item.profileId));
  },

  saveToStorage() {
    try {
      localStorage.setItem('schedulerScheduled', JSON.stringify(this.scheduledItems));
    } catch (e) {
      console.warn('Could not persist schedule', e);
    }
  },

  loadFromStorage() {
    try {
      const stored = localStorage.getItem('schedulerScheduled');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  }
};
