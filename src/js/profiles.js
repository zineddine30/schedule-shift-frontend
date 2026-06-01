import { Calendar } from './calendar.js';

export const Profiles = {
  allProfiles: [],
  filteredProfiles: [],

  async load() {
    try {
      const response = await fetch('./person_profiles.json');
      if (!response.ok) throw new Error('Profile file not found');
      const data = await response.json();
      this.allProfiles = (data.profiles || []).map(profile => ({ ...profile, id: String(profile.id) }));
    } catch (err) {
      this.loadFallbackProfiles();
    }

    this.filteredProfiles = [...this.allProfiles];
    return this.allProfiles;
  },

  loadFallbackProfiles() {
    const fallback = [
      { id: '1', first_name: 'Abdellatif', last_name: 'Zineddine', rank: 'Senior Manager', position: 'Project Lead' },
      { id: '2', first_name: 'Sarah', last_name: 'Johnson', rank: 'Middle Manager', position: 'Team Lead' },
      { id: '3', first_name: 'Ahmed', last_name: 'Hassan', rank: 'Senior Manager', position: 'Senior Developer' },
      { id: '4', first_name: 'Mona', last_name: 'El-Sayed', rank: 'Junior Manager', position: 'QA Lead' },
      { id: '5', first_name: 'Laila', last_name: 'Farid', rank: 'Project Coordinator', position: 'Operations' },
      { id: '6', first_name: 'Omar', last_name: 'Dawood', rank: 'Senior Developer', position: 'Frontend Engineer' }
    ];
    this.allProfiles = fallback;
    this.filteredProfiles = [...fallback];
  },

  async reloadDefaultProfiles() {
    await this.load();
    this.filteredProfiles = [...this.allProfiles];
    return this.allProfiles;
  },

  getById(id) {
    return this.allProfiles.find(p => String(p.id) === String(id));
  },

  getFiltered() {
    const scheduledIds = Calendar.getAllScheduledProfileIds();
    return this.filteredProfiles.filter(profile => !scheduledIds.includes(String(profile.id)));
  },

  applyFilter(searchTerm = '', filters = {}) {
    this.filteredProfiles = this.allProfiles.filter(profile => {
      const name = `${profile.first_name} ${profile.last_name}`.toLowerCase();
      const matchesSearch = !searchTerm || name.includes(searchTerm.toLowerCase());
      const matchesRank = !filters.rank || profile.rank === filters.rank;
      const matchesPosition = !filters.position || profile.position === filters.position;
      return matchesSearch && matchesRank && matchesPosition;
    });
    return this.getFiltered();
  },

  getRanks() {
    return Array.from(new Set(this.allProfiles.map(p => p.rank).filter(Boolean)));
  },

  getPositions() {
    return Array.from(new Set(this.allProfiles.map(p => p.position).filter(Boolean)));
  },

  importFromArray(arr) {
    if (!Array.isArray(arr)) return [];
    let nextId = this.allProfiles.length ? Math.max(...this.allProfiles.map(p => Number(p.id) || 0)) + 1 : 1;
    this.allProfiles = arr.map(item => {
      const id = item.id || String(nextId++);
      return {
        id: String(id),
        first_name: item.first_name || item.firstName || item['First Name'] || item['first name'] || '',
        last_name: item.last_name || item.lastName || item['Last Name'] || item['last name'] || '',
        rank: item.rank || item.Rank || '',
        position: item.position || item.Position || '',
        absent_motif: item.absent_motif || item.AbsentMotif || item['absent_motif'] || '',
        absent_from: item.absent_from || item.AbsentFrom || item['absent_from'] || '',
        absent_dur: item.absent_dur || item.AbsentDur || item['absent_dur'] || ''
      };
    });
    this.filteredProfiles = [...this.allProfiles];
    return this.allProfiles;
  }
}
