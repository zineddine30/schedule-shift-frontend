export const Filters = {
  searchTerm: '',
  activeFilters: {
    rank: '',
    position: ''
  },

  setSearchTerm(term) {
    this.searchTerm = term;
  },

  setFilter(key, value) {
    this.activeFilters[key] = value;
  },

  reset() {
    this.searchTerm = '';
    this.activeFilters.rank = '';
    this.activeFilters.position = '';
  }
};
