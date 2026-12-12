export const SCRIBBLE_WORDS: string[] = [
  // Date Night & Cozy
  'candlelight', 'picnic', 'cupcake', 'sunflower', 'polaroid', 'rainbow', 'starlight',
  'campfire', 'ice cream', 'coffee mug', 'pillow fort', 'love letter', 'moonlight',
  'ferris wheel', 'roller coaster', 'hot air balloon', 'movie night', 'popcorn',
  'karaoke', 'pizza slice', 'sushi roll', 'boba tea', 'pancakes', 'chocolate',
  'strawberry', 'bouquet', 'teddy bear', 'fireplace', 'hammock', 'umbrella',
  // Fun & Classic
  'penguin', 'octopus', 'flamingo', 'butterfly', 'jellyfish', 'hedgehog', 'avocado',
  'pineapple', 'watermelon', 'taco', 'donut', 'croissant', 'pretzel', 'hamburger',
  'spaceship', 'astronaut', 'lighthouse', 'windmill', 'treehouse', 'submarine',
  'sailboat', 'bicycle', 'skateboard', 'guitar', 'headphones', 'camera', 'telescope',
  'hourglass', 'treasure chest', 'crown', 'diamond', 'magic wand', 'snowman',
  'cactus', 'mushroom', 'volcano', 'island', 'waterfall', 'rainbow', 'cloud',
  'cat', 'puppy', 'panda', 'koala', 'giraffe', 'elephant', 'dolphin', 'whale',
  'mermaid', 'unicorn', 'dragon', 'ghost', 'robot', 'alien', 'wizard', 'pirate',
  'sunglasses', 'backpack', 'sneakers', 'umbrella', 'alarm clock', 'paper plane',
  'kite', 'balloon', 'birthday cake', 'gift box', 'envelope', 'key', 'compass',
];

export function pickRandomWords(count = 3): string[] {
  const copy = [...SCRIBBLE_WORDS];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}
