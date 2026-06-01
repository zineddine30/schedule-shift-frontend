import { Profiles } from './profiles.js';
import { UI } from './ui.js';

export const ExcelImport = {
  init() {
    const fileInput = document.getElementById('profiles-file-input');
    const downloadBtn = document.getElementById('download-profiles-json');

    if (fileInput) {
      fileInput.addEventListener('change', async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        try {
          const data = await file.arrayBuffer();
          const workbook = XLSX.read(data, { type: 'array' });
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          const json = XLSX.utils.sheet_to_json(sheet, { defval: '' });
          Profiles.importFromArray(json);
          UI.renderFilters();
          window.app?.refreshUI();
          alert(`Imported ${json.length} profiles.`);
        } catch (err) {
          console.error(err);
          alert('Failed to import Excel file.');
        } finally {
          fileInput.value = '';
        }
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify({ profiles: Profiles.allProfiles }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'person_profiles.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  ExcelImport.init();
});
