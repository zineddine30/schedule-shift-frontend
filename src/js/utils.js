export const Utils = {
  debounce(fn, wait = 300) {
    let timeout;
    return (...args) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => fn(...args), wait);
    };
  },

  formatDate(date) {
    return date.toISOString().slice(0, 10);
  },

  getDayName(date) {
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  }
};
