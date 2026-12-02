// seasonCalendar.js — the 28-day year: four seasons of seven days.
// Knows which season a day falls in, which crop that season rewards, and
// the weather that day brings. Pure data and arithmetic, no drawing.

export const SEASONS = [
  { name: 'Spring', icon: 'sprout', tint: '#bfe8a8', starCrop: 'Sproutbean' },
  { name: 'Summer', icon: 'sun', tint: '#ffe08a', starCrop: 'Sunmelon' },
  { name: 'Autumn', icon: 'leaf', tint: '#ffc08a', starCrop: 'Moonberry' },
  { name: 'Winter', icon: 'snow', tint: '#bfe0ff', starCrop: 'Frost Kale' },
];

export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = 28;

export function seasonOfDay(day) {
  const idx = Math.floor(((day - 1) % DAYS_PER_YEAR) / DAYS_PER_SEASON);
  return { ...SEASONS[idx], index: idx, dayInSeason: ((day - 1) % DAYS_PER_SEASON) + 1 };
}

// Deterministic weather so a day always feels the same: rain waters every
// bed for free, sun dries the soil faster, cloud is the gentle middle.
export function weatherOfDay(day) {
  const pattern = ['Sunny', 'Sunny', 'Cloudy', 'Sunny', 'Rain', 'Cloudy', 'Sunny'];
  return pattern[(day - 1) % pattern.length];
}

export function seasonRewardText(day) {
  const s = seasonOfDay(day);
  return `${s.name} star: ${s.starCrop} pays 2x — plant for the season!`;
}
