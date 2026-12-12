export type TriviaCategory =
  | 'All'
  | 'Us Habits'
  | 'Preferences'
  | 'Feelings'
  | 'Date Nights'
  | 'Little Things'
  | 'Dreams';

export interface TriviaQuestion {
  id: number;
  category: Exclude<TriviaCategory, 'All'>;
  question: string;
  options: [string, string, string, string];
}

export const TRIVIA_CATEGORIES: TriviaCategory[] = [
  'All',
  'Us Habits',
  'Preferences',
  'Feelings',
  'Date Nights',
  'Little Things',
  'Dreams',
];

/** Personal preference questions — both answer the same; matching answers score! */
export const TRIVIA_QUESTIONS: TriviaQuestion[] = [
  // Us Habits
  {
    id: 1,
    category: 'Us Habits',
    question: 'Our ideal weekend vibe is…',
    options: ['Cozy home day', 'Out exploring', 'One of each', 'Sleep in then decide'],
  },
  {
    id: 2,
    category: 'Us Habits',
    question: 'How do we usually say goodnight?',
    options: ['Long call / FaceTime', 'Voice note', 'Text + heart', 'Fall asleep mid-chat'],
  },
  {
    id: 3,
    category: 'Us Habits',
    question: 'When we argue, we usually cool down by…',
    options: ['Talking it out same day', 'Space then talk', 'Humor first', 'Writing it out'],
  },
  {
    id: 4,
    category: 'Us Habits',
    question: 'Our default “I miss you” move is…',
    options: ['Send a memory', 'Random selfie', 'Voice note', 'Plan the next meetup'],
  },
  {
    id: 5,
    category: 'Us Habits',
    question: 'Who usually starts the deep talks?',
    options: ['Mostly me', 'Mostly my partner', 'We both do', 'Late-night only'],
  },
  {
    id: 6,
    category: 'Us Habits',
    question: 'Our shared comfort ritual is…',
    options: ['Movie + snacks', 'Cooking together', 'Walks / drives', 'Just quiet company'],
  },
  {
    id: 7,
    category: 'Us Habits',
    question: 'When one of us has a hard day, we mostly need…',
    options: ['Listening', 'Advice', 'Distraction & laughs', 'Hugs / affection'],
  },
  {
    id: 8,
    category: 'Us Habits',
    question: 'Our texting style as a couple is…',
    options: ['All day back-and-forth', 'A few long check-ins', 'Voice notes heavy', 'Memes + hearts'],
  },

  // Preferences
  {
    id: 9,
    category: 'Preferences',
    question: 'Preferred love language between us is closest to…',
    options: ['Words', 'Touch', 'Quality time', 'Acts of service / gifts'],
  },
  {
    id: 10,
    category: 'Preferences',
    question: 'Best shared meal vibe for us…',
    options: ['Home-cooked', 'Fancy dinner out', 'Street food / casual', 'Dessert date'],
  },
  {
    id: 11,
    category: 'Preferences',
    question: 'Music for a drive together should be…',
    options: ['Soft & romantic', 'Upbeat sing-alongs', 'Chill lo-fi', 'Whatever one of us DJs'],
  },
  {
    id: 12,
    category: 'Preferences',
    question: 'Ideal temperature / blanket situation…',
    options: ['Cold room + big blanket', 'Warm & cozy', 'One blanket shared', 'Two blankets forever'],
  },
  {
    id: 13,
    category: 'Preferences',
    question: 'Morning person energy in this relationship…',
    options: ['Both early birds', 'Both night owls', 'One of each', 'Depends on the week'],
  },
  {
    id: 14,
    category: 'Preferences',
    question: 'Photos of us should feel…',
    options: ['Candid always', 'Cute posed', 'A mix', 'Rare but meaningful'],
  },
  {
    id: 15,
    category: 'Preferences',
    question: 'Pet names between us are…',
    options: ['All the time', 'Sometimes', 'Rare but sweet', 'We use real names mostly'],
  },
  {
    id: 16,
    category: 'Preferences',
    question: 'Social media as a couple…',
    options: ['Soft launch vibes', 'Proud posts', 'Private forever', 'Occasional stories only'],
  },

  // Feelings
  {
    id: 17,
    category: 'Feelings',
    question: 'I feel most loved when my partner…',
    options: ['Checks in thoughtfully', 'Makes time for me', 'Says sweet things', 'Does small helpful acts'],
  },
  {
    id: 18,
    category: 'Feelings',
    question: 'I feel closest to you when we…',
    options: ['Talk for hours', 'Share silence comfortably', 'Laugh uncontrollably', 'Plan our future'],
  },
  {
    id: 19,
    category: 'Feelings',
    question: 'When I’m insecure, I need you to…',
    options: ['Reassure me gently', 'Give me space', 'Distract me playfully', 'Hold me / stay close'],
  },
  {
    id: 20,
    category: 'Feelings',
    question: 'The emotion we share most easily is…',
    options: ['Joy / laughter', 'Soft affection', 'Ambition / drive', 'Protectiveness'],
  },
  {
    id: 21,
    category: 'Feelings',
    question: 'A hard conversation goes best when we…',
    options: ['Start soft & curious', 'Be direct & clear', 'Write first then talk', 'Take a walk while talking'],
  },
  {
    id: 22,
    category: 'Feelings',
    question: 'I trust you most with…',
    options: ['My secrets', 'My bad days', 'My dreams', 'My weird hobbies'],
  },
  {
    id: 23,
    category: 'Feelings',
    question: 'After a disagreement, repair looks like…',
    options: ['A sincere apology', 'A hug first', 'A funny peace offering', 'A clear next-step plan'],
  },
  {
    id: 24,
    category: 'Feelings',
    question: 'I feel “chosen” by you when you…',
    options: ['Prioritize me without being asked', 'Defend us kindly', 'Remember tiny details', 'Show up consistently'],
  },

  // Date Nights
  {
    id: 25,
    category: 'Date Nights',
    question: 'Perfect at-home date for us…',
    options: ['Movie marathon', 'Cook + playlist', 'Board / video games', 'Deep talk + tea'],
  },
  {
    id: 26,
    category: 'Date Nights',
    question: 'Perfect going-out date for us…',
    options: ['Dinner & walk', 'Something active', 'Artsy (museum / show)', 'Surprise adventure'],
  },
  {
    id: 27,
    category: 'Date Nights',
    question: 'Dress code for a special night…',
    options: ['Dress up fully', 'Cute casual', 'Matching cozy fits', 'Whatever feels like us'],
  },
  {
    id: 28,
    category: 'Date Nights',
    question: 'Who should plan the next date?',
    options: ['Take turns', 'Whoever has the idea', 'Surprise each other', 'Plan it together'],
  },
  {
    id: 29,
    category: 'Date Nights',
    question: 'Best late-night date energy…',
    options: ['Rooftop / night drive', 'Dessert run', 'Long call until sleep', 'Dancing in the kitchen'],
  },
  {
    id: 30,
    category: 'Date Nights',
    question: 'Budget vibe for dates…',
    options: ['Simple & frequent', 'Occasional splurge', 'Mix of both', 'Experiences over stuff'],
  },
  {
    id: 31,
    category: 'Date Nights',
    question: 'A “just because” date should include…',
    options: ['A handwritten note', 'Their favorite snack', 'A playlist', 'An unplanned adventure'],
  },
  {
    id: 32,
    category: 'Date Nights',
    question: 'Screens on a date night…',
    options: ['Phone-down mostly', 'Shared watching only', 'Fine if we’re together', 'Depends on the mood'],
  },

  // Little Things
  {
    id: 33,
    category: 'Little Things',
    question: 'The cutest everyday habit we have is…',
    options: ['Good morning texts', 'Sharing memes', 'Checking in midday', 'Pet names'],
  },
  {
    id: 34,
    category: 'Little Things',
    question: 'I notice you most when you…',
    options: ['Do something thoughtful quietly', 'Laugh at my jokes', 'Remember my preferences', 'Make time even when busy'],
  },
  {
    id: 35,
    category: 'Little Things',
    question: 'Our “signature” couple thing is…',
    options: ['An inside joke', 'A shared playlist', 'A recurring date spot', 'A silly ritual'],
  },
  {
    id: 36,
    category: 'Little Things',
    question: 'Best tiny gift between us…',
    options: ['Handwritten note', 'Favorite snack', 'A photo / polaroid', 'A playlist link'],
  },
  {
    id: 37,
    category: 'Little Things',
    question: 'When we’re apart, the best tether is…',
    options: ['Scheduled calls', 'Random “thinking of you” texts', 'Shared shows', 'Counting down visits'],
  },
  {
    id: 38,
    category: 'Little Things',
    question: 'I feel spoiled by you when you…',
    options: ['Surprise me', 'Listen fully', 'Handle something I dread', 'Celebrate my small wins'],
  },
  {
    id: 39,
    category: 'Little Things',
    question: 'Our favorite shared smell / sensory comfort is…',
    options: ['Perfume / cologne', 'Home cooking', 'Fresh laundry', 'Rainy-day coziness'],
  },
  {
    id: 40,
    category: 'Little Things',
    question: 'A 2-minute love refill looks like…',
    options: ['A voice note', 'A tight hug (or virtual one)', 'A sweet compliment', 'Sending a song'],
  },

  // Dreams
  {
    id: 41,
    category: 'Dreams',
    question: 'Our dream trip vibe is…',
    options: ['Beach reset', 'City exploring', 'Mountains / nature', 'Road trip freestyle'],
  },
  {
    id: 42,
    category: 'Dreams',
    question: 'In 5 years, I hope we mostly have…',
    options: ['A cozy home base', 'Lots of shared adventures', 'Deep daily partnership', 'Growing careers side by side'],
  },
  {
    id: 43,
    category: 'Dreams',
    question: 'A dream Sunday morning together…',
    options: ['Breakfast in bed', 'Long walk + coffee', 'Lazy movies', 'Cooking a big brunch'],
  },
  {
    id: 44,
    category: 'Dreams',
    question: 'Our dream living situation feels like…',
    options: ['Quiet neighborhood', 'Busy city energy', 'Near family / friends', 'Wherever we build “us”'],
  },
  {
    id: 45,
    category: 'Dreams',
    question: 'A tradition I want us to keep forever…',
    options: ['Anniversary dates', 'Monthly adventures', 'Nightly check-ins', 'Holiday rituals'],
  },
  {
    id: 46,
    category: 'Dreams',
    question: 'If we could master one shared hobby…',
    options: ['Cooking', 'Travel photography', 'Dancing', 'Building something creative'],
  },
  {
    id: 47,
    category: 'Dreams',
    question: 'Our dream “old couple” energy is…',
    options: ['Still teasing each other', 'Still holding hands', 'Still planning trips', 'Still best friends first'],
  },
  {
    id: 48,
    category: 'Dreams',
    question: 'The biggest dream I want us to protect is…',
    options: ['Emotional safety', 'Adventure & curiosity', 'Loyalty & trust', 'Joy in ordinary days'],
  },
  {
    id: 49,
    category: 'Preferences',
    question: 'If we had a free evening with zero plans…',
    options: ['Stay in together', 'Go somewhere spontaneous', 'Separate hobbies then reconnect', 'Catch up deeply'],
  },
  {
    id: 50,
    category: 'Feelings',
    question: 'The sentence that fits “us” best right now…',
    options: [
      'We’re building something real',
      'We’re each other’s calm',
      'We’re partners in crime',
      'We’re growing carefully & kindly',
    ],
  },
];
