// DiceBear bottts style — robot avatars, no gender, looks techy and cool
export const getAvatar = (seed) =>
  `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(seed || 'default')}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

// Generate a random seed for regenerating avatar
export const randomSeed = () => Math.random().toString(36).substring(2, 10);
