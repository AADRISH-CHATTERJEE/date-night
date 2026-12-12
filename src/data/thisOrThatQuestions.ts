export type ThisOrThatCategory =
  | 'All'
  | 'Date Vibes'
  | 'Food & Treats'
  | 'Cozy Nights'
  | 'Travel & Adventure'
  | 'Romance & Cute'
  | 'Daily Life'
  | 'Spicy Debates';

export interface ThisOrThatQuestion {
  id: number;
  category: Exclude<ThisOrThatCategory, 'All'>;
  optionA: string;
  emojiA: string;
  optionB: string;
  emojiB: string;
}

export const THIS_OR_THAT_CATEGORIES: ThisOrThatCategory[] = [
  'All',
  'Date Vibes',
  'Food & Treats',
  'Cozy Nights',
  'Travel & Adventure',
  'Romance & Cute',
  'Daily Life',
  'Spicy Debates',
];

export const THIS_OR_THAT_QUESTIONS: ThisOrThatQuestion[] = [
  // Date Vibes (16)
  { id: 1, category: 'Date Vibes', optionA: 'Candlelit fancy dinner', emojiA: '🕯️', optionB: 'Street food crawl at night', emojiB: '🌮' },
  { id: 2, category: 'Date Vibes', optionA: 'Sunset picnic in the park', emojiA: '🧺', optionB: 'Rooftop stargazing', emojiB: '✨' },
  { id: 3, category: 'Date Vibes', optionA: 'Arcade & claw machines', emojiA: '🕹️', optionB: 'Mini golf & ice cream', emojiB: '⛳' },
  { id: 4, category: 'Date Vibes', optionA: 'Live concert together', emojiA: '🎸', optionB: 'Comedy club front row', emojiB: '🎤' },
  { id: 5, category: 'Date Vibes', optionA: 'Museum & coffee date', emojiA: '🖼️', optionB: 'Bookstore & bakery date', emojiB: '📚' },
  { id: 6, category: 'Date Vibes', optionA: 'Surprise date planned by partner', emojiA: '🎁', optionB: 'Spontaneous wing-it date', emojiB: '🎲' },
  { id: 7, category: 'Date Vibes', optionA: 'Pottery class together', emojiA: '🏺', optionB: 'Cooking class together', emojiB: '👨‍🍳' },
  { id: 8, category: 'Date Vibes', optionA: 'Drive-in movie in the car', emojiA: '🚗', optionB: 'IMAX theater with giant popcorn', emojiB: '🍿' },
  { id: 9, category: 'Date Vibes', optionA: 'Late-night scenic drive', emojiA: '🌙', optionB: 'Early morning coffee walk', emojiB: '☕' },
  { id: 10, category: 'Date Vibes', optionA: 'Double date with besties', emojiA: '👯', optionB: 'Just the two of us', emojiB: '💑' },
  { id: 11, category: 'Date Vibes', optionA: 'Aquarium date', emojiA: '🐠', optionB: 'Botanical garden date', emojiB: '🌿' },
  { id: 12, category: 'Date Vibes', optionA: 'Roller skating / ice skating', emojiA: '⛸️', optionB: 'Bowling night', emojiB: '🎳' },
  { id: 13, category: 'Date Vibes', optionA: 'Farmers market Sunday', emojiA: '🍓', optionB: 'Flea market & thrift hunt', emojiB: '🧥' },
  { id: 14, category: 'Date Vibes', optionA: 'Dress up to the nines', emojiA: '🥂', optionB: 'Matching hoodies & sneakers', emojiB: '👟' },
  { id: 15, category: 'Date Vibes', optionA: 'Karaoke duet room', emojiA: '🎶', optionB: 'Escape room challenge', emojiB: '🔐' },
  { id: 16, category: 'Date Vibes', optionA: 'Amusement park thrills', emojiA: '🎢', optionB: 'Lazy spa day for two', emojiB: '🧖' },

  // Food & Treats (16)
  { id: 17, category: 'Food & Treats', optionA: 'Pizza night', emojiA: '🍕', optionB: 'Sushi night', emojiB: '🍣' },
  { id: 18, category: 'Food & Treats', optionA: 'Sweet breakfast (pancakes)', emojiA: '🥞', optionB: 'Savory breakfast (eggs & toast)', emojiB: '🍳' },
  { id: 19, category: 'Food & Treats', optionA: 'Ice cream in a waffle cone', emojiA: '🍦', optionB: 'Warm brownie sundae', emojiB: '🍫' },
  { id: 20, category: 'Food & Treats', optionA: 'Iced coffee all year', emojiA: '🧋', optionB: 'Hot cozy latte', emojiB: '☕' },
  { id: 21, category: 'Food & Treats', optionA: 'Share every dish on the table', emojiA: '🍽️', optionB: 'Order our own & steal one bite', emojiB: '🍴' },
  { id: 22, category: 'Food & Treats', optionA: 'Spicy food that makes you sweat', emojiA: '🌶️', optionB: 'Mild & comforting flavors', emojiB: '🧀' },
  { id: 23, category: 'Food & Treats', optionA: 'Tacos & guac', emojiA: '🌮', optionB: 'Ramen & gyoza', emojiB: '🍜' },
  { id: 24, category: 'Food & Treats', optionA: 'Midnight snack run', emojiA: '🍟', optionB: 'Brunch at 11 AM', emojiB: '🥐' },
  { id: 25, category: 'Food & Treats', optionA: 'Home-cooked pasta together', emojiA: '🍝', optionB: 'Takeout on the couch', emojiB: '🥡' },
  { id: 26, category: 'Food & Treats', optionA: 'Cheesecake', emojiA: '🍰', optionB: 'Tiramisu', emojiB: '🍮' },
  { id: 27, category: 'Food & Treats', optionA: 'Boba tea run', emojiA: '🧋', optionB: 'Matcha cafe', emojiB: '🍵' },
  { id: 28, category: 'Food & Treats', optionA: 'Crispy fries', emojiA: '🍟', optionB: 'Onion rings', emojiB: '🧅' },
  { id: 29, category: 'Food & Treats', optionA: 'Chocolate chip cookies', emojiA: '🍪', optionB: 'Cinnamon rolls', emojiB: '🌀' },
  { id: 30, category: 'Food & Treats', optionA: 'Salty snacks (chips & dip)', emojiA: '🥨', optionB: 'Sweet snacks (gummies & candy)', emojiB: '🍬' },
  { id: 31, category: 'Food & Treats', optionA: 'Try a brand-new restaurant', emojiA: '🗺️', optionB: 'Go back to our comfort spot', emojiB: '❤️' },
  { id: 32, category: 'Food & Treats', optionA: 'Cheese board & wine', emojiA: '🍷', optionB: 'Wings & mocktails', emojiB: '🍗' },

  // Cozy Nights (16)
  { id: 33, category: 'Cozy Nights', optionA: 'Binge a new TV series', emojiA: '📺', optionB: 'Rewatch our comfort movie', emojiB: '🎬' },
  { id: 34, category: 'Cozy Nights', optionA: 'Build a pillow fort', emojiA: '⛺', optionB: 'Blanket burrito on the sofa', emojiB: '🛋️' },
  { id: 35, category: 'Cozy Nights', optionA: 'Rainy night indoors', emojiA: '🌧️', optionB: 'Snowy cabin by the fireplace', emojiB: '🔥' },
  { id: 36, category: 'Cozy Nights', optionA: 'Board game marathon', emojiA: '♟️', optionB: 'Co-op video games all night', emojiB: '🎮' },
  { id: 37, category: 'Cozy Nights', optionA: 'Deep 2 AM life talks', emojiA: '🌌', optionB: 'Uncontrollable giggles & memes', emojiB: '😂' },
  { id: 38, category: 'Cozy Nights', optionA: 'Face masks & skincare night', emojiA: '🥒', optionB: 'Long shoulder & back massages', emojiB: '💆' },
  { id: 39, category: 'Cozy Nights', optionA: 'Vinyl / lo-fi music & candles', emojiA: '🕯️', optionB: 'True crime documentary', emojiB: '🔍' },
  { id: 40, category: 'Cozy Nights', optionA: 'Bake cookies from scratch', emojiA: '👩‍🍳', optionB: 'Order dessert delivery', emojiB: '🛵' },
  { id: 41, category: 'Cozy Nights', optionA: 'Horror movie (hold my hand!)', emojiA: '👻', optionB: 'Rom-com marathon', emojiB: '💘' },
  { id: 42, category: 'Cozy Nights', optionA: 'Jigsaw puzzle together', emojiA: '🧩', optionB: 'Lego set build together', emojiB: '🧱' },
  { id: 43, category: 'Cozy Nights', optionA: 'Stay up till sunrise talking', emojiA: '🌅', optionB: 'In bed by 10 PM with snacks', emojiB: '🛏️' },
  { id: 44, category: 'Cozy Nights', optionA: 'Paint each other’s portraits', emojiA: '🎨', optionB: 'Scrapbook our memories', emojiB: '📸' },
  { id: 45, category: 'Cozy Nights', optionA: 'Read books side by side', emojiA: '📖', optionB: 'Scroll TikTok/Reels together', emojiB: '📱' },
  { id: 46, category: 'Cozy Nights', optionA: 'Hot chocolate with marshmallows', emojiA: '☕', optionB: 'Herbal tea & honey', emojiB: '🍯' },
  { id: 47, category: 'Cozy Nights', optionA: 'Share one giant blanket', emojiA: '🛌', optionB: 'Two separate blankets (no theft!)', emojiB: '😤' },
  { id: 48, category: 'Cozy Nights', optionA: 'Fall asleep on FaceTime/call', emojiA: '📞', optionB: 'Long goodnight voice notes', emojiB: '🎙️' },

  // Travel & Adventure (16)
  { id: 49, category: 'Travel & Adventure', optionA: 'Tropical beach resort', emojiA: '🏝️', optionB: 'Cozy mountain chalet', emojiB: '🏔️' },
  { id: 50, category: 'Travel & Adventure', optionA: 'Road trip with curated playlist', emojiA: '🚙', optionB: 'Scenic train across Europe', emojiB: '🚆' },
  { id: 51, category: 'Travel & Adventure', optionA: 'Plan every hour of the trip', emojiA: '📋', optionB: 'Zero itinerary, pure vibes', emojiB: '🧭' },
  { id: 52, category: 'Travel & Adventure', optionA: 'Tokyo neon streets & food', emojiA: '🗼', optionB: 'Amalfi Coast & pasta', emojiB: '🍋' },
  { id: 53, category: 'Travel & Adventure', optionA: 'Glamping under the stars', emojiA: '⛺', optionB: 'Boutique hotel with room service', emojiB: '🛎️' },
  { id: 54, category: 'Travel & Adventure', optionA: 'Sunrise hike to a viewpoint', emojiA: '🥾', optionB: 'Sleep in & explore the city', emojiB: '🏙️' },
  { id: 55, category: 'Travel & Adventure', optionA: 'Northern Lights in Iceland', emojiA: '🌌', optionB: 'Safari adventure in Africa', emojiB: '🦒' },
  { id: 56, category: 'Travel & Adventure', optionA: 'Pack light with just a carry-on', emojiA: '🎒', optionB: 'Bring extra outfits just in case', emojiB: '🧳' },
  { id: 57, category: 'Travel & Adventure', optionA: 'Window seat on the plane', emojiA: '✈️', optionB: 'Aisle seat for legroom', emojiB: '💺' },
  { id: 58, category: 'Travel & Adventure', optionA: 'Rent a scooter by the coast', emojiA: '🛵', optionB: 'Kayak across a calm lake', emojiB: '🛶' },
  { id: 59, category: 'Travel & Adventure', optionA: 'Take 500 couple photos', emojiA: '📷', optionB: 'Live in the moment, 5 photos max', emojiB: '👀' },
  { id: 60, category: 'Travel & Adventure', optionA: 'Theme park vacation', emojiA: '🏰', optionB: 'Island hopping by boat', emojiB: '⛵' },
  { id: 61, category: 'Travel & Adventure', optionA: 'Snowy Christmas in New York', emojiA: '🎄', optionB: 'Warm December in Bali', emojiB: '🌺' },
  { id: 62, category: 'Travel & Adventure', optionA: 'Airbnb with a cute kitchen', emojiA: '🏡', optionB: 'Resort with a giant pool', emojiB: '🏊' },
  { id: 63, category: 'Travel & Adventure', optionA: 'Try skydiving together', emojiA: '🪂', optionB: 'Hot air balloon at sunrise', emojiB: '🎈' },
  { id: 64, category: 'Travel & Adventure', optionA: 'Long weekend city break', emojiA: '🌃', optionB: 'Two-week slow vacation', emojiB: '🗓️' },

  // Romance & Cute (16)
  { id: 65, category: 'Romance & Cute', optionA: 'Handwritten love letter', emojiA: '💌', optionB: 'Surprise bouquet of flowers', emojiB: '💐' },
  { id: 66, category: 'Romance & Cute', optionA: 'Forehead kisses', emojiA: '🥰', optionB: 'Bear hugs from behind', emojiB: '🤗' },
  { id: 67, category: 'Romance & Cute', optionA: 'Cute pet names always', emojiA: '🐻', optionB: 'Using real names tenderly', emojiB: '✨' },
  { id: 68, category: 'Romance & Cute', optionA: 'Slow dancing in the kitchen', emojiA: '💃', optionB: 'Singing loudly in the car', emojiB: '🎵' },
  { id: 69, category: 'Romance & Cute', optionA: 'Stealing your partner’s hoodie', emojiA: '🧥', optionB: 'Matching couple pajamas', emojiB: '🌙' },
  { id: 70, category: 'Romance & Cute', optionA: 'Big grand romantic gesture', emojiA: '🎆', optionB: 'Tiny daily acts of love', emojiB: '☕' },
  { id: 71, category: 'Romance & Cute', optionA: 'Words of affirmation', emojiA: '💬', optionB: 'Physical touch & cuddles', emojiB: '🫶' },
  { id: 72, category: 'Romance & Cute', optionA: 'Holding hands while walking', emojiA: '🤝', optionB: 'Arm around the shoulder', emojiB: '💑' },
  { id: 73, category: 'Romance & Cute', optionA: 'Cute good morning texts', emojiA: '☀️', optionB: 'Random "thinking of you" selfies', emojiB: '🤳' },
  { id: 74, category: 'Romance & Cute', optionA: 'Celebrate every mini-milestone', emojiA: '🎉', optionB: 'Go all out on anniversaries', emojiB: '🥂' },
  { id: 75, category: 'Romance & Cute', optionA: 'Made-you-a-playlist gift', emojiA: '🎧', optionB: 'Handmade DIY gift', emojiB: '🎀' },
  { id: 76, category: 'Romance & Cute', optionA: 'Kiss in the rain', emojiA: '☔', optionB: 'Kiss under fireworks', emojiB: '🎇' },
  { id: 77, category: 'Romance & Cute', optionA: 'Big spoon', emojiA: '🥄', optionB: 'Little spoon', emojiB: '🧸' },
  { id: 78, category: 'Romance & Cute', optionA: 'Love at first sight', emojiA: '⚡', optionB: 'Slow-burn best friends to lovers', emojiB: '🔥' },
  { id: 79, category: 'Romance & Cute', optionA: 'Breakfast in bed', emojiA: '🥐', optionB: 'Candlelit dinner cooked for you', emojiB: '🍝' },
  { id: 80, category: 'Romance & Cute', optionA: 'Polaroid photo wall together', emojiA: '🖼️', optionB: 'Shared digital photo album', emojiB: '📲' },

  // Daily Life (15)
  { id: 81, category: 'Daily Life', optionA: 'Early bird mornings', emojiA: '🐦', optionB: 'Night owl hours', emojiB: '🦉' },
  { id: 82, category: 'Daily Life', optionA: 'Adopt a puppy together', emojiA: '🐶', optionB: 'Adopt a kitten together', emojiB: '🐱' },
  { id: 83, category: 'Daily Life', optionA: 'Cozy city apartment', emojiA: '🏢', optionB: 'Suburban house with a garden', emojiB: '🏡' },
  { id: 84, category: 'Daily Life', optionA: 'I cook, you do the dishes', emojiA: '🍳', optionB: 'You cook, I do the dishes', emojiB: '🧼' },
  { id: 85, category: 'Daily Life', optionA: 'Cold room + heavy duvet', emojiA: '❄️', optionB: 'Warm room + light sheet', emojiB: '☀️' },
  { id: 86, category: 'Daily Life', optionA: 'Texting all day long', emojiA: '💬', optionB: 'One long catch-up call at night', emojiB: '☎️' },
  { id: 87, category: 'Daily Life', optionA: 'Minimalist clean home', emojiA: '🪴', optionB: 'Cozy maximalist with trinkets', emojiB: '🧸' },
  { id: 88, category: 'Daily Life', optionA: 'Grocery shopping together', emojiA: '🛒', optionB: 'Order groceries online', emojiB: '📦' },
  { id: 89, category: 'Daily Life', optionA: 'Workout / gym partners', emojiA: '🏋️', optionB: 'Evening neighborhood walks', emojiB: '🚶' },
  { id: 90, category: 'Daily Life', optionA: 'Hit snooze 5 times', emojiA: '⏰', optionB: 'Jump up on the first alarm', emojiB: '⚡' },
  { id: 91, category: 'Daily Life', optionA: 'Shower in the morning', emojiA: '🚿', optionB: 'Shower before bed', emojiB: '🫧' },
  { id: 92, category: 'Daily Life', optionA: 'Summer heat & sunshine', emojiA: '🌞', optionB: 'Crisp autumn sweaters', emojiB: '🍂' },
  { id: 93, category: 'Daily Life', optionA: 'Always 10 minutes early', emojiA: '⏱️', optionB: 'Fashionably 5 minutes late', emojiB: '🏃' },
  { id: 94, category: 'Daily Life', optionA: 'Keep the TV on for background noise', emojiA: '📺', optionB: 'Peaceful quiet or music only', emojiB: '🎵' },
  { id: 95, category: 'Daily Life', optionA: 'Share calendar & plan the week', emojiA: '📅', optionB: 'Decide what to do day-by-day', emojiB: '🌤️' },

  // Spicy Debates (15)
  { id: 96, category: 'Spicy Debates', optionA: 'Pineapple belongs on pizza', emojiA: '🍍', optionB: 'Absolutely NOT on pizza', emojiB: '🚫' },
  { id: 97, category: 'Spicy Debates', optionA: 'Squeeze toothpaste from the bottom', emojiA: '🪥', optionB: 'Chaotic middle squeezer', emojiB: '😈' },
  { id: 98, category: 'Spicy Debates', optionA: 'Watch spoilers / read the ending', emojiA: '👀', optionB: 'Zero spoilers ever!', emojiB: '🙈' },
  { id: 99, category: 'Spicy Debates', optionA: 'Socks ON in bed', emojiA: '🧦', optionB: 'Barefoot in bed always', emojiB: '🦶' },
  { id: 100, category: 'Spicy Debates', optionA: 'Ketchup on fries (dip)', emojiA: '🍅', optionB: 'Ketchup drizzle all over', emojiB: '🍟' },
  { id: 101, category: 'Spicy Debates', optionA: 'Reply to texts instantly', emojiA: '⚡', optionB: 'Reply in my head & forget for 2 hrs', emojiB: '🧠' },
  { id: 102, category: 'Spicy Debates', optionA: 'Subtitles ALWAYS on', emojiA: '💬', optionB: 'No subtitles, they distract me', emojiB: '🎬' },
  { id: 103, category: 'Spicy Debates', optionA: 'Cereal before milk', emojiA: '🥣', optionB: 'Milk before cereal (chaos)', emojiB: '🥛' },
  { id: 104, category: 'Spicy Debates', optionA: 'Window AC / fan blasting at night', emojiA: '🌬️', optionB: 'Total silence to sleep', emojiB: '🤫' },
  { id: 105, category: 'Spicy Debates', optionA: 'Playfully competitive in games', emojiA: '🏆', optionB: 'Just here for cozy fun', emojiB: '🫶' },
  { id: 106, category: 'Spicy Debates', optionA: 'Passenger princess / DJ', emojiA: '🎵', optionB: 'I prefer to drive', emojiB: '🚗' },
  { id: 107, category: 'Spicy Debates', optionA: 'Keep 47 browser tabs open', emojiA: '💻', optionB: 'Close every tab immediately', emojiB: '✨' },
  { id: 108, category: 'Spicy Debates', optionA: 'Voice notes over long texts', emojiA: '🎙️', optionB: 'Please just text me', emojiB: '⌨️' },
  { id: 109, category: 'Spicy Debates', optionA: 'Who says sorry first: Me', emojiA: '🙋', optionB: 'Usually my partner', emojiB: '👉' },
  { id: 110, category: 'Spicy Debates', optionA: 'Time travel to the past', emojiA: '⏳', optionB: 'Time travel to the future', emojiB: '🚀' },
];
