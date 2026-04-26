// DiceBear fun-emoji style — expressive emoji faces, great for writers
export const getAvatar = (seed) =>
  `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(seed || 'default')}`;

// Generate a random seed for regenerating avatar
export const randomSeed = () => Math.random().toString(36).substring(2, 10);
