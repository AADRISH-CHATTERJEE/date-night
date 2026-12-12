export interface JinxRack {
  id: string;
  baseWord: string;
  jumbled: string[];
  theme: string;
  validWords: string[];
}

export const JINX_RACKS: JinxRack[] = [
  {
    id: 'hearts',
    baseWord: 'HEARTS',
    jumbled: ['R', 'A', 'H', 'T', 'E', 'S'],
    theme: 'Romance',
    validWords: [
      'hearts', 'heart', 'earth', 'hater', 'hares', 'hears', 'heats', 'hates', 'rates', 'tears',
      'stare', 'share', 'shear', 'trash', 'tarse', 'earths', 'haters', 'hear', 'heat', 'hate',
      'hare', 'rate', 'tear', 'star', 'arts', 'rest', 'east', 'seat', 'eats', 'sate', 'rash',
      'hats', 'rats', 'tars', 'ears', 'eras', 'sear', 'hare', 'hers', 'rash', 'seth', 'ear',
      'art', 'eat', 'tea', 'hat', 'sat', 'rat', 'tar', 'are', 'her', 'she', 'the', 'ate', 'era',
      'sea', 'set', 'has', 'ash', 'rah',
    ],
  },
  {
    id: 'starlit',
    baseWord: 'STARLIT',
    jumbled: ['L', 'I', 'S', 'T', 'A', 'R', 'T'],
    theme: 'Night Sky',
    validWords: [
      'starlit', 'traits', 'trails', 'trials', 'strait', 'artist', 'start', 'stilt', 'trait',
      'trail', 'trial', 'rails', 'liars', 'tails', 'tarts', 'tilts', 'lists', 'sitar', 'stair',
      'star', 'stir', 'tail', 'tall', 'tart', 'tilt', 'list', 'liar', 'rail', 'sail', 'salt',
      'silt', 'slat', 'slit', 'arts', 'rats', 'tars', 'airs', 'lair', 'last', 'lats', 'rids',
      'art', 'air', 'ail', 'alt', 'its', 'lit', 'rat', 'sat', 'sir', 'sit', 'tar', 'tat', 'til',
      'tit', 'las', 'lis',
    ],
  },
  {
    id: 'candles',
    baseWord: 'CANDLES',
    jumbled: ['N', 'C', 'E', 'L', 'A', 'S', 'D'],
    theme: 'Date Night',
    validWords: [
      'candles', 'candle', 'dances', 'lances', 'cleans', 'scaled', 'laced', 'lands', 'lanes',
      'leads', 'leans', 'loads', 'sands', 'scale', 'scald', 'scend', 'sedan', 'deans', 'deals',
      'dance', 'clean', 'clans', 'canes', 'cases', 'laces', 'lends', 'sand', 'sane', 'sale',
      'seal', 'send', 'sled', 'scan', 'scad', 'land', 'lane', 'lace', 'lade', 'lads', 'lead',
      'lean', 'lend', 'lens', 'cane', 'cans', 'case', 'clad', 'clan', 'dale', 'dace', 'deal',
      'dean', 'dens', 'ends', 'aces', 'ales', 'ands', 'ace', 'ads', 'ale', 'and', 'cad', 'can',
      'dal', 'dan', 'den', 'end', 'lad', 'las', 'lea', 'led', 'sad', 'sea', 'sec',
    ],
  },
  {
    id: 'romance',
    baseWord: 'ROMANCE',
    jumbled: ['M', 'A', 'R', 'C', 'O', 'N', 'E'],
    theme: 'Love',
    validWords: [
      'romance', 'cameron', 'cornea', 'macron', 'enamor', 'moaner', 'roamer', 'crema', 'crane',
      'crone', 'carom', 'caper', 'canoe', 'cameo', 'manor', 'macro', 'minor', 'namer', 'norma',
      'ocean', 'roam', 'race', 'rack', 'rare', 'ream', 'roan', 'more', 'morn', 'mare', 'mane',
      'mace', 'moan', 'name', 'near', 'norm', 'orca', 'once', 'omen', 'acre', 'acne', 'amen',
      'care', 'came', 'cane', 'core', 'corn', 'corm', 'cone', 'come', 'cram', 'earn', 'ace',
      'are', 'arm', 'cam', 'can', 'car', 'con', 'ear', 'eon', 'era', 'mac', 'man', 'mar', 'men',
      'moa', 'nam', 'nor', 'oar', 'oca', 'one', 'ora', 'ore', 'ram', 'ran', 'rec', 'rem', 'roc',
      'roe', 'rom',
    ],
  },
  {
    id: 'flowers',
    baseWord: 'FLOWERS',
    jumbled: ['W', 'O', 'F', 'R', 'S', 'L', 'E'],
    theme: 'Bouquet',
    validWords: [
      'flowers', 'flower', 'fowlers', 'lowers', 'slower', 'wolfs', 'fowls', 'flows', 'fores',
      'frows', 'lores', 'loser', 'lower', 'owls', 'roles', 'rowel', 'serf', 'slew', 'slow',
      'sore', 'sole', 'self', 'serf', 'flew', 'flow', 'floe', 'foes', 'fore', 'fowl', 'froe',
      'lore', 'lose', 'lows', 'ores', 'owes', 'owls', 'roes', 'role', 'rose', 'rows', 'woes',
      'wolf', 'wore', 'elf', 'els', 'ers', 'few', 'foe', 'for', 'fro', 'low', 'oes', 'ole',
      'ore', 'ors', 'ose', 'owe', 'owl', 'ref', 'res', 'roe', 'row', 'sel', 'ser', 'sew', 'sol',
      'sow', 'woe',
    ],
  },
  {
    id: 'dreamer',
    baseWord: 'DREAMER',
    jumbled: ['R', 'E', 'D', 'M', 'A', 'R', 'E'],
    theme: 'Daydream',
    validWords: [
      'dreamer', 'reamed', 'redder', 'reared', 'dearer', 'dream', 'armed', 'drear', 'eader',
      'mader', 'rared', 'rearm', 'reded', 'derma', 'dare', 'dame', 'dear', 'deer', 'deme',
      'dram', 'made', 'mare', 'mead', 'mere', 'rade', 'rare', 'read', 'ream', 'rear', 'rede',
      'reed', 'are', 'arm', 'dam', 'dee', 'ear', 'eme', 'era', 'ere', 'mad', 'mae', 'mar',
      'med', 'rad', 'ram', 'red', 'ree', 'rem',
    ],
  },
  {
    id: 'gardens',
    baseWord: 'GARDENS',
    jumbled: ['G', 'S', 'A', 'D', 'R', 'N', 'E'],
    theme: 'Picnic',
    validWords: [
      'gardens', 'dangers', 'ganders', 'gangers', 'garden', 'danger', 'gander', 'grades',
      'grands', 'ranges', 'sander', 'snared', 'anger', 'dangs', 'dares', 'darns', 'deans',
      'dears', 'drags', 'earns', 'gages', 'gears', 'grade', 'grand', 'grans', 'nares', 'nears',
      'raged', 'rages', 'rands', 'range', 'reads', 'rends', 'sager', 'sands', 'saned', 'saner',
      'sarge', 'sedan', 'snare', 'aged', 'ages', 'ands', 'ares', 'dags', 'dang', 'dare', 'darn',
      'dean', 'dear', 'dens', 'drag', 'earn', 'ears', 'ends', 'eras', 'gads', 'gags', 'gear',
      'gens', 'grad', 'gran', 'nags', 'near', 'nerd', 'rads', 'rage', 'rags', 'rand', 'rang',
      'read', 'reds', 'rend', 'sage', 'sags', 'sand', 'sane', 'sang', 'sear', 'send', 'snag',
      'ads', 'age', 'and', 'are', 'dag', 'dan', 'den', 'ear', 'end', 'era', 'erg', 'gad', 'gag',
      'gan', 'gar', 'gas', 'ged', 'gen', 'nag', 'rad', 'rag', 'ran', 'red', 'reg', 'res', 'sad',
      'sag', 'sea', 'seg', 'sen', 'ser',
    ],
  },
  {
    id: 'darling',
    baseWord: 'DARLING',
    jumbled: ['L', 'I', 'D', 'G', 'R', 'A', 'N'],
    theme: 'Pet Name',
    validWords: [
      'darling', 'lading', 'lairing', 'daring', 'align', 'algin', 'angil', 'dinar', 'drain',
      'gland', 'glair', 'gnarl', 'grail', 'grain', 'grand', 'grind', 'laird', 'linga', 'nadir',
      'railing', 'ranid', 'ring', 'arid', 'dang', 'darn', 'dial', 'ding', 'drag', 'gadi',
      'gain', 'gild', 'gird', 'girl', 'glad', 'glid', 'gnar', 'grad', 'gran', 'grid', 'grin',
      'laid', 'lain', 'lair', 'land', 'lang', 'lard', 'liar', 'ling', 'lira', 'nail', 'nard',
      'raid', 'rail', 'rain', 'rand', 'rang', 'rani', 'rial', 'rind', 'ring', 'aid', 'ail',
      'ain', 'air', 'and', 'ani', 'dag', 'dal', 'dan', 'dig', 'din', 'gad', 'gal', 'gan', 'gar',
      'gid', 'gin', 'lad', 'lag', 'lar', 'lid', 'lin', 'nag', 'nil', 'rad', 'rag', 'rai', 'ran',
      'ria', 'rid', 'rig', 'rin',
    ],
  },
  {
    id: 'lantern',
    baseWord: 'LANTERN',
    jumbled: ['T', 'N', 'E', 'L', 'R', 'A', 'N'],
    theme: 'Evening',
    validWords: [
      'lantern', 'antler', 'learnt', 'rental', 'tanner', 'alert', 'alter', 'artel', 'later',
      'learn', 'ratel', 'renal', 'taler', 'ante', 'earn', 'elan', 'etna', 'lane', 'late',
      'lean', 'lent', 'near', 'neat', 'rant', 'rate', 'real', 'rent', 'tale', 'tare', 'tarn',
      'teal', 'tear', 'tern', 'ale', 'alt', 'ane', 'ant', 'are', 'art', 'ate', 'ear', 'eat',
      'era', 'ern', 'eta', 'lar', 'lat', 'lea', 'let', 'nae', 'nan', 'net', 'ran', 'rat', 'ret',
      'tae', 'tan', 'tar', 'tea', 'tel', 'ten',
    ],
  },
  {
    id: 'promise',
    baseWord: 'PROMISE',
    jumbled: ['S', 'P', 'O', 'M', 'I', 'R', 'E'],
    theme: 'Forever',
    validWords: [
      'promise', 'impose', 'imposer', 'mopers', 'primes', 'prisms', 'proems', 'ripost', 'simper',
      'mopes', 'mores', 'mires', 'miser', 'omers', 'osier', 'perms', 'piers', 'poems', 'poise',
      'pores', 'poser', 'prime', 'prism', 'proem', 'proms', 'prose', 'ripes', 'ropes', 'sire',
      'spire', 'spore', 'emir', 'epos', 'ires', 'mire', 'miso', 'mope', 'mops', 'more', 'mors',
      'omer', 'opes', 'ores', 'peri', 'perm', 'peso', 'pier', 'pies', 'piso', 'poem', 'pome',
      'poms', 'pore', 'pose', 'prim', 'pro', 'prom', 'pros', 'rems', 'repo', 'reps', 'rime',
      'rims', 'ripe', 'rips', 'rise', 'roes', 'rome', 'roms', 'rope', 'rose', 'semi', 'simp',
      'sipe', 'sire', 'some', 'sore', 'sori', 'ems', 'ers', 'imp', 'ire', 'ism', 'mir', 'mis',
      'mop', 'mor', 'mos', 'oes', 'oms', 'ope', 'ops', 'ore', 'ors', 'ose', 'per', 'pes', 'pie',
      'pis', 'poi', 'pom', 'pro', 'psi', 'rei', 'rem', 'rep', 'res', 'rim', 'rip', 'roe', 'rom',
      'sei', 'ser', 'sim', 'sip', 'sir', 'som', 'sop', 'sri',
    ],
  },
  {
    id: 'pastel',
    baseWord: 'PASTEL',
    jumbled: ['L', 'E', 'S', 'P', 'A', 'T'],
    theme: 'Soft Vibes',
    validWords: [
      'pastel', 'palest', 'petals', 'plates', 'pleats', 'staple', 'leaps', 'leapt', 'least',
      'pales', 'pates', 'peals', 'peats', 'pelts', 'petal', 'plate', 'pleat', 'pleas', 'salep',
      'sepal', 'slept', 'spale', 'spate', 'spelt', 'stale', 'steal', 'tales', 'tapes', 'teals',
      'tepas', 'ales', 'alps', 'alts', 'apes', 'apse', 'ates', 'east', 'eats', 'laps', 'lase',
      'last', 'late', 'lats', 'leap', 'lest', 'lets', 'pale', 'pals', 'pase', 'past', 'pate',
      'pats', 'peal', 'peas', 'peat', 'pelt', 'pest', 'pets', 'plat', 'plea', 'sale', 'salp',
      'salt', 'sate', 'seal', 'seat', 'sept', 'seta', 'slap', 'slat', 'spae', 'spat', 'step',
      'tael', 'tale', 'tape', 'taps', 'teal', 'teas', 'tela', 'tels', 'tepa', 'ale', 'alp',
      'als', 'alt', 'ape', 'apt', 'asp', 'ate', 'eat', 'els', 'eta', 'lap', 'las', 'lat', 'lea',
      'let', 'pal', 'pas', 'pat', 'pea', 'pes', 'pet', 'pst', 'sae', 'sal', 'sap', 'sat', 'sea',
      'sel', 'set', 'spa', 'tae', 'tap', 'tas', 'tea', 'tel',
    ],
  },
  {
    id: 'sunset',
    baseWord: 'SUNSET',
    jumbled: ['T', 'S', 'U', 'N', 'E', 'S'],
    theme: 'Golden Hour',
    validWords: [
      'sunset', 'nests', 'stuns', 'suets', 'tunes', 'tuns', 'nest', 'nets', 'nuns', 'nuts',
      'sent', 'sets', 'stun', 'suet', 'sues', 'suns', 'tens', 'tune', 'tuns', 'uses', 'utes',
      'ens', 'ess', 'net', 'nus', 'nut', 'sen', 'set', 'sue', 'sun', 'ten', 'tun', 'use', 'ute',
      'uts',
    ],
  },
];

export function pickRandomRack(excludeId?: string): JinxRack {
  const pool = JINX_RACKS.filter((r) => r.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)] || JINX_RACKS[0];
}

export function pickRackByLength(length: number, excludeId?: string): { rack: JinxRack; isCustom: boolean } {
  const safeLen = Math.max(5, Math.min(10, Math.round(length || 7)));
  const exactMatches = JINX_RACKS.filter(
    (r) => r.jumbled.length === safeLen && r.id !== excludeId
  );
  if (exactMatches.length > 0) {
    return {
      rack: exactMatches[Math.floor(Math.random() * exactMatches.length)],
      isCustom: false,
    };
  }
  const anyExact = JINX_RACKS.filter((r) => r.jumbled.length === safeLen);
  if (anyExact.length > 0) {
    return {
      rack: anyExact[Math.floor(Math.random() * anyExact.length)],
      isCustom: false,
    };
  }

  // Generate a balanced vowel + consonant rack of the exact requested length (e.g. 5, 8, 9, 10)
  const vowels = ['A', 'E', 'I', 'O', 'U'];
  const commonConsonants = ['R', 'S', 'T', 'L', 'N', 'D', 'C', 'M', 'P', 'H', 'G', 'B', 'F', 'W', 'K'];
  const vowelCount = Math.max(2, Math.round(safeLen * 0.38));
  const letters: string[] = [];
  for (let i = 0; i < vowelCount; i++) {
    letters.push(vowels[Math.floor(Math.random() * vowels.length)]);
  }
  while (letters.length < safeLen) {
    letters.push(commonConsonants[Math.floor(Math.random() * commonConsonants.length)]);
  }
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return {
    rack: {
      id: `len-${safeLen}-${Date.now()}`,
      baseWord: letters.join(''),
      jumbled: letters,
      theme: `${safeLen}-Letter Mix`,
      validWords: [],
    },
    isCustom: true,
  };
}

export function canFormFromLetters(word: string, letters: string[]): boolean {
  const counts: Record<string, number> = {};
  for (const ch of letters) {
    const u = ch.toUpperCase();
    counts[u] = (counts[u] || 0) + 1;
  }
  for (const ch of word.toUpperCase()) {
    if (!counts[ch]) return false;
    counts[ch] -= 1;
  }
  return true;
}

export function scoreJinxWord(word: string): number {
  const len = word.length;
  if (len <= 3) return 1;
  if (len === 4) return 2;
  if (len === 5) return 4;
  if (len === 6) return 6;
  return 10;
}
