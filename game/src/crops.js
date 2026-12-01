// Emberleaf Garden — crops: what can be planted, what it pays, when it shines.
// Each crop has 5 visible growth stages (0 seed .. 4 fruiting) and a star
// season that doubles its sale price. Growth time is in days.

export const CROPS = [
  {
    id: 'bean',
    name: 'Sproutbean',
    seedCost: 3,
    sellPrice: 8,
    growDays: 2,
    starSeason: 0, // Spring
    leaf: '#6fa055',
    fruit: '#cfe08a',
    fruitDark: '#a8bf5e',
    blurb: 'Quick and cheerful. Ready in 2 days.',
    stages: ['seed', 'sprout', 'vine', 'flower', 'pods'],
  },
  {
    id: 'pepper',
    name: 'Ember Pepper',
    seedCost: 6,
    sellPrice: 18,
    growDays: 3,
    starSeason: 1, // Summer
    leaf: '#4e7d3a',
    fruit: '#d0532f',
    fruitDark: '#a83a1e',
    blurb: 'Warm heat, summer star. Ready in 3 days.',
    stages: ['seed', 'sprout', 'bush', 'flower', 'peppers'],
  },
  {
    id: 'melon',
    name: 'Sunmelon',
    seedCost: 8,
    sellPrice: 24,
    growDays: 4,
    starSeason: 1, // Summer
    leaf: '#5d8a4a',
    fruit: '#e2a93e',
    fruitDark: '#c98a1e',
    blurb: 'Big and golden. Ready in 4 days.',
    stages: ['seed', 'sprout', 'vine', 'flower', 'melons'],
  },
  {
    id: 'kale',
    name: 'Frost Kale',
    seedCost: 9,
    sellPrice: 28,
    growDays: 5,
    starSeason: 3, // Winter
    leaf: '#4a7d6b',
    fruit: '#7fb8a4',
    fruitDark: '#558a76',
    blurb: 'Loves the cold. Winter star. Ready in 5 days.',
    stages: ['seed', 'sprout', 'leaves', 'rosette', 'hearts'],
  },
  {
    id: 'berry',
    name: 'Moonberry',
    seedCost: 12,
    sellPrice: 40,
    growDays: 6,
    starSeason: 2, // Autumn
    leaf: '#5b4a7d',
    fruit: '#8a6fc0',
    fruitDark: '#6a4fa3',
    blurb: 'Slow, rare, precious. Autumn star. Ready in 6 days.',
    stages: ['seed', 'sprout', 'cane', 'blossom', 'berries'],
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

// Growth stage 0..4 for a crop that has been growing `daysGrown` of `growDays`.
export function stageFor(crop, daysGrown) {
  if (daysGrown <= 0) return 0;
  if (daysGrown >= crop.growDays) return 4;
  return Math.min(3, 1 + Math.floor(((daysGrown / crop.growDays) * 3)));
}

export function isMature(crop, daysGrown) {
  return daysGrown >= crop.growDays;
}

// Sale price now: doubled in the crop's star season.
export function salePrice(crop, seasonIndex) {
  return crop.sellPrice * (seasonIndex === crop.starSeason ? 2 : 1);
}
