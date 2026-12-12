export type MeOrYouCategory =
  | 'All'
  | 'Skills & Chaos'
  | 'Personality'
  | 'Habits'
  | 'Romance'
  | 'Daily Life'
  | 'Fun Debates';

export interface MeOrYouQuestion {
  id: number;
  category: Exclude<MeOrYouCategory, 'All'>;
  question: string;
  emoji: string;
}

export const ME_OR_YOU_CATEGORIES: MeOrYouCategory[] = [
  'All',
  'Skills & Chaos',
  'Personality',
  'Habits',
  'Romance',
  'Daily Life',
  'Fun Debates',
];

export const ME_OR_YOU_QUESTIONS: MeOrYouQuestion[] = [
  // Skills & Chaos
  { id: 1, category: 'Skills & Chaos', question: 'Who is the better dancer?', emoji: '💃' },
  { id: 2, category: 'Skills & Chaos', question: 'Who is the better cook?', emoji: '🍳' },
  { id: 3, category: 'Skills & Chaos', question: 'Who sings better in the car / shower?', emoji: '🎤' },
  { id: 4, category: 'Skills & Chaos', question: 'Who is better at directions?', emoji: '🗺️' },
  { id: 5, category: 'Skills & Chaos', question: 'Who would survive longer in a zombie apocalypse?', emoji: '🧟' },
  { id: 6, category: 'Skills & Chaos', question: 'Who is better at packing a suitcase?', emoji: '🧳' },
  { id: 7, category: 'Skills & Chaos', question: 'Who takes better photos?', emoji: '📸' },
  { id: 8, category: 'Skills & Chaos', question: 'Who is more likely to win at board games?', emoji: '🎲' },

  // Personality
  { id: 9, category: 'Personality', question: 'Who is the bigger softie?', emoji: '🥺' },
  { id: 10, category: 'Personality', question: 'Who is more dramatic?', emoji: '🎭' },
  { id: 11, category: 'Personality', question: 'Who is the bigger overthinker?', emoji: '🧠' },
  { id: 12, category: 'Personality', question: 'Who is more competitive?', emoji: '🏆' },
  { id: 13, category: 'Personality', question: 'Who is the bigger romantic?', emoji: '💘' },
  { id: 14, category: 'Personality', question: 'Who is more spontaneous?', emoji: '⚡' },
  { id: 15, category: 'Personality', question: 'Who is the bigger planner?', emoji: '📋' },
  { id: 16, category: 'Personality', question: 'Who laughs louder?', emoji: '😂' },

  // Habits
  { id: 17, category: 'Habits', question: 'Who steals the blanket more?', emoji: '🛏️' },
  { id: 18, category: 'Habits', question: 'Who is worse at replying to texts?', emoji: '📱' },
  { id: 19, category: 'Habits', question: 'Who snoozes the alarm more?', emoji: '⏰' },
  { id: 20, category: 'Habits', question: 'Who spends longer getting ready?', emoji: '✨' },
  { id: 21, category: 'Habits', question: 'Who is messier?', emoji: '🧦' },
  { id: 22, category: 'Habits', question: 'Who always loses their keys / charger?', emoji: '🔑' },
  { id: 23, category: 'Habits', question: 'Who is more addicted to snacks?', emoji: '🍫' },
  { id: 24, category: 'Habits', question: 'Who falls asleep first during movies?', emoji: '🎬' },

  // Romance
  { id: 25, category: 'Romance', question: 'Who initiates cute texts more?', emoji: '💌' },
  { id: 26, category: 'Romance', question: 'Who plans better dates?', emoji: '🕯️' },
  { id: 27, category: 'Romance', question: 'Who says “I love you” more?', emoji: '💕' },
  { id: 28, category: 'Romance', question: 'Who remembers anniversaries better?', emoji: '📅' },
  { id: 29, category: 'Romance', question: 'Who gives better compliments?', emoji: '🥰' },
  { id: 30, category: 'Romance', question: 'Who is better at apologies?', emoji: '🤍' },
  { id: 31, category: 'Romance', question: 'Who is more likely to cry at a love story?', emoji: '🥹' },
  { id: 32, category: 'Romance', question: 'Who is more physically affectionate?', emoji: '🤗' },

  // Daily Life
  { id: 33, category: 'Daily Life', question: 'Who is the morning person?', emoji: '☀️' },
  { id: 34, category: 'Daily Life', question: 'Who is the night owl?', emoji: '🌙' },
  { id: 35, category: 'Daily Life', question: 'Who handles money more carefully?', emoji: '💸' },
  { id: 36, category: 'Daily Life', question: 'Who is more likely to adopt a pet first?', emoji: '🐶' },
  { id: 37, category: 'Daily Life', question: 'Who would be the better driver on a road trip?', emoji: '🚗' },
  { id: 38, category: 'Daily Life', question: 'Who is the DJ / aux-cord boss?', emoji: '🎧' },
  { id: 39, category: 'Daily Life', question: 'Who is more likely to start a deep 2 AM talk?', emoji: '🌌' },
  { id: 40, category: 'Daily Life', question: 'Who is better at keeping plants alive?', emoji: '🪴' },

  // Fun Debates
  { id: 41, category: 'Fun Debates', question: 'Who would win in a pillow fight?', emoji: '🛏️' },
  { id: 42, category: 'Fun Debates', question: 'Who is more likely to get us lost?', emoji: '🧭' },
  { id: 43, category: 'Fun Debates', question: 'Who would survive a horror movie longer?', emoji: '👻' },
  { id: 44, category: 'Fun Debates', question: 'Who is more likely to burn the toast?', emoji: '🍞' },
  { id: 45, category: 'Fun Debates', question: 'Who would win a stare contest?', emoji: '👀' },
  { id: 46, category: 'Fun Debates', question: 'Who is more likely to cry laughing first?', emoji: '😭' },
  { id: 47, category: 'Fun Debates', question: 'Who would be the chaos gremlin on a trip?', emoji: '😈' },
  { id: 48, category: 'Fun Debates', question: 'Who is more likely to say “one more episode”?', emoji: '📺' },
  { id: 49, category: 'Fun Debates', question: 'Who would win karaoke night?', emoji: '🎶' },
  { id: 50, category: 'Fun Debates', question: 'Who is secretly the boss of this relationship?', emoji: '👑' },
];
