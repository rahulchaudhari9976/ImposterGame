export const CATEGORY_LABELS = {
  all: 'Mix (All)',
  food: 'Food',
  places: 'Places',
  movies: 'Movies & Fun',
  culture: 'Holidays',
  objects: 'Everyday Items',
  nature: 'Animals & Nature',
  sports: 'Sports',
};

export const AVATAR_COLORS = [
  '#f97316', // orange
  '#eab308', // yellow
  '#10b981', // emerald
  '#06b6d4', // cyan
  '#6366f1', // indigo
  '#ec4899', // pink
  '#f43f5e', // rose
  '#8b5cf6', // violet
  '#14b8a6', // teal
  '#84cc16', // lime
  '#f59e0b', // amber
  '#3b82f6', // blue
];

export const WORD_PAIRS = [
  // Food
  { common: 'Pizza', imposter: 'Burger', category: 'food' },
  { common: 'Coffee', imposter: 'Tea', category: 'food' },
  { common: 'Ice Cream', imposter: 'Frozen Yogurt', category: 'food' },
  { common: 'Pasta', imposter: 'Noodles', category: 'food' },
  { common: 'Pancake', imposter: 'Waffle', category: 'food' },
  { common: 'Apple', imposter: 'Pear', category: 'food' },
  { common: 'Banana', imposter: 'Mango', category: 'food' },
  { common: 'Bread', imposter: 'Toast', category: 'food' },
  { common: 'Chocolate', imposter: 'Candy', category: 'food' },
  { common: 'Soup', imposter: 'Stew', category: 'food' },
  { common: 'Cake', imposter: 'Cupcake', category: 'food' },
  { common: 'Taco', imposter: 'Burrito', category: 'food' },
  { common: 'French Fries', imposter: 'Potato Chips', category: 'food' },
  { common: 'Rice', imposter: 'Quinoa', category: 'food' },
  { common: 'Milkshake', imposter: 'Smoothie', category: 'food' },

  // Places
  { common: 'Beach', imposter: 'Pool', category: 'places' },
  { common: 'School', imposter: 'College', category: 'places' },
  { common: 'Airport', imposter: 'Train Station', category: 'places' },
  { common: 'Mall', imposter: 'Market', category: 'places' },
  { common: 'Park', imposter: 'Forest', category: 'places' },
  { common: 'Hotel', imposter: 'Motel', category: 'places' },
  { common: 'Library', imposter: 'Bookstore', category: 'places' },
  { common: 'Hospital', imposter: 'Clinic', category: 'places' },
  { common: 'Kitchen', imposter: 'Restaurant', category: 'places' },
  { common: 'Castle', imposter: 'Palace', category: 'places' },
  { common: 'Island', imposter: 'Desert', category: 'places' },
  { common: 'Museum', imposter: 'Art Gallery', category: 'places' },
  { common: 'Zoo', imposter: 'Farm', category: 'places' },

  // Movies & Fun
  { common: 'Movie', imposter: 'TV Show', category: 'movies' },
  { common: 'Guitar', imposter: 'Violin', category: 'movies' },
  { common: 'Piano', imposter: 'Keyboard', category: 'movies' },
  { common: 'Singer', imposter: 'Actor', category: 'movies' },
  { common: 'Song', imposter: 'Poem', category: 'movies' },
  { common: 'Book', imposter: 'Comic', category: 'movies' },
  { common: 'Concert', imposter: 'Festival', category: 'movies' },
  { common: 'Video Game', imposter: 'Board Game', category: 'movies' },
  { common: 'Magic Show', imposter: 'Circus', category: 'movies' },
  { common: 'Radio', imposter: 'Podcast', category: 'movies' },

  // Holidays
  { common: 'Birthday', imposter: 'Anniversary', category: 'culture' },
  { common: 'Wedding', imposter: 'Party', category: 'culture' },
  { common: 'Fireworks', imposter: 'Lanterns', category: 'culture' },
  { common: 'Christmas', imposter: 'New Year', category: 'culture' },
  { common: 'Halloween', imposter: 'Carnival', category: 'culture' },
  { common: 'Gift', imposter: 'Card', category: 'culture' },
  { common: 'Candle', imposter: 'Lamp', category: 'culture' },
  { common: 'Suit', imposter: 'Tuxedo', category: 'culture' },
  { common: 'Parade', imposter: 'Rally', category: 'culture' },
  { common: 'Balloon', imposter: 'Confetti', category: 'culture' },

  // Everyday Items
  { common: 'Phone', imposter: 'Tablet', category: 'objects' },
  { common: 'Umbrella', imposter: 'Raincoat', category: 'objects' },
  { common: 'Glasses', imposter: 'Sunglasses', category: 'objects' },
  { common: 'Watch', imposter: 'Bracelet', category: 'objects' },
  { common: 'Backpack', imposter: 'Suitcase', category: 'objects' },
  { common: 'Key', imposter: 'Lock', category: 'objects' },
  { common: 'Pen', imposter: 'Pencil', category: 'objects' },
  { common: 'Bicycle', imposter: 'Scooter', category: 'objects' },
  { common: 'Airplane', imposter: 'Helicopter', category: 'objects' },
  { common: 'Fan', imposter: 'Air Conditioner', category: 'objects' },

  // Animals & Nature
  { common: 'Tiger', imposter: 'Lion', category: 'nature' },
  { common: 'Dog', imposter: 'Cat', category: 'nature' },
  { common: 'Eagle', imposter: 'Owl', category: 'nature' },
  { common: 'Cow', imposter: 'Goat', category: 'nature' },
  { common: 'Rain', imposter: 'Snow', category: 'nature' },
  { common: 'Sun', imposter: 'Moon', category: 'nature' },
  { common: 'Flower', imposter: 'Leaf', category: 'nature' },
  { common: 'River', imposter: 'Ocean', category: 'nature' },
  { common: 'Mountain', imposter: 'Hill', category: 'nature' },
  { common: 'Dolphin', imposter: 'Shark', category: 'nature' },

  // Sports
  { common: 'Cricket', imposter: 'Baseball', category: 'sports' },
  { common: 'Soccer', imposter: 'Hockey', category: 'sports' },
  { common: 'Basketball', imposter: 'Volleyball', category: 'sports' },
  { common: 'Badminton', imposter: 'Tennis', category: 'sports' },
  { common: 'Chess', imposter: 'Checkers', category: 'sports' },
  { common: 'Swimming', imposter: 'Surfing', category: 'sports' },
  { common: 'Running', imposter: 'Cycling', category: 'sports' },
  { common: 'Boxing', imposter: 'Wrestling', category: 'sports' },
];

export function pickRandomWordPair(category, usedKeys) {
  const pool =
    category === 'all'
      ? WORD_PAIRS
      : WORD_PAIRS.filter((pair) => pair.category === category);

  let available = pool.filter(
    (p) => !usedKeys.has(`${p.common}|${p.imposter}`),
  );

  if (available.length === 0) {
    // Reset only keys in this pool so rounds stay fresh
    pool.forEach((p) => usedKeys.delete(`${p.common}|${p.imposter}`));
    available = pool;
  }

  const chosen = available[Math.floor(Math.random() * available.length)];
  usedKeys.add(`${chosen.common}|${chosen.imposter}`);

  // Randomly swap common & imposter so neither word is predictable
  const shouldSwap = Math.random() < 0.5;
  return {
    common: shouldSwap ? chosen.imposter : chosen.common,
    imposter: shouldSwap ? chosen.common : chosen.imposter,
    categoryName: CATEGORY_LABELS[chosen.category],
  };
}
