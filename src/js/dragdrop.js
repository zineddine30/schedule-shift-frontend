export const DragDrop = {
  init(onProfileDrop) {
    this.onProfileDrop = onProfileDrop;
  },

  attachProfileCard(card) {
    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.effectAllowed = 'move';
      const profile = {
        id: card.dataset.profileId,
        firstName: card.dataset.firstName,
        lastName: card.dataset.lastName,
        rank: card.dataset.rank,
        position: card.dataset.position
      };
      e.dataTransfer.setData('application/json', JSON.stringify(profile));
      card.classList.add('opacity-50');
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('opacity-50');
    });
  }
};
