// cropCatalog.js — the five Glowroot crops: how long each takes, what it
// costs, what it pays, which season pays double for it, and the colours and
// leaf shape that make it recognisable at every growth stage.

export const CROPS = [
  {
    id: 'sproutbean', name: 'Sproutbean', days: 2, seedCost: 3, sellPrice: 8,
    starSeason: 'Spring', leaf: '#7ec850', leafDark: '#4c9430', fruit: '#a8e063',
    flower: '#ffffff', shape: 'climber', blurb: 'Fast 2-day pods',
  },
  {
    id: 'emberpepper', name: 'Ember Pepper', days: 3, seedCost: 6, sellPrice: 18,
    starSeason: 'Summer', leaf: '#3fae5a', leafDark: '#257a3c', fruit: '#e83e22',
    flower: '#fff3b0', shape: 'bush', blurb: '3 days, hot price',
  },
  {
    id: 'sunmelon', name: 'Sunmelon', days: 4, seedCost: 8, sellPrice: 24,
    starSeason: 'Summer', leaf: '#58b368', leafDark: '#35794a', fruit: '#ffb020',
    flower: '#ffd93b', shape: 'vine', blurb: '4 days, Summer star',
  },
  {
    id: 'frostkale', name: 'Frost Kale', days: 5, seedCost: 9, sellPrice: 28,
    starSeason: 'Winter', leaf: '#3aa79b', leafDark: '#1f7a70', fruit: '#7fe3d0',
    flower: '#c9f7ee', shape: 'rosette', blurb: '5 days, slow gold',
  },
  {
    id: 'moonberry', name: 'Moonberry', days: 6, seedCost: 12, sellPrice: 40,
    starSeason: 'Autumn', leaf: '#5b5fc7', leafDark: '#383c96', fruit: '#8b5cf6',
    flower: '#e3d7ff', shape: 'tendril', blurb: '6 days, big payoff',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || CROPS[0];
}

// Growth stage from age: 0 seed, 1 sprout, 2 growing, 3 flowering, 4 ripe.
export function stageOf(bed) {
  if (!bed.cropId) return -1;
  const crop = cropById(bed.cropId);
  if (bed.age >= crop.days) return 4;
  if (bed.age <= 0) return 0;
  const ratio = bed.age / crop.days;
  if (ratio < 0.34) return 1;
  if (ratio < 0.72) return 2;
  return 3;
}

export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Flowering', 'RIPE!'];
