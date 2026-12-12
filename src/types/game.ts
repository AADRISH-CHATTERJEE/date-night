export type GameId =
  | 'poison-cake'
  | 'scribble'
  | 'jinx'
  | 'this-or-that'
  | 'guess-the-pin'
  | 'trivia'
  | 'me-or-you';

export interface Player {
  id: string;
  name: string;
  isHost: boolean;
  avatarColor: string;
}

export interface RoomState {
  code: string;
  players: Player[];
  activeGame: GameId | null;
}

export interface PoisonCakeState {
  phase: 'picking' | 'playing' | 'finished';
  totalSlices: number;
  pickedPoison: Record<string, number>; // hidden on client except own until finished
  poisonPickedPlayerIds: string[]; // public list of who locked in
  eatenSlices: Record<number, string>; // sliceIndex -> playerId who ate it
  turnPlayerId: string | null;
  loserId: string | null;
  winnerId: string | null;
  poisonedSliceHit: number | null;
  scores: Record<string, number>;
  round: number;
}

export interface ScribbleStroke {
  points: { x: number; y: number }[];
  color: string;
  size: number;
  isEraser: boolean;
}

export interface ScribbleMessage {
  id: string;
  playerId: string;
  playerName: string;
  text: string;
  isCorrect?: boolean;
  isSystem?: boolean;
  timestamp: number;
}

export interface ScribbleState {
  phase: 'choosing' | 'drawing' | 'round-end';
  drawerId: string;
  wordChoices: string[]; // only sent to drawer during choosing
  wordLength: number;
  wordHint: string;
  secretWord: string | null; // only sent to drawer or at round-end
  strokes: ScribbleStroke[];
  messages: ScribbleMessage[];
  timeLeft: number;
  scores: Record<string, number>;
  round: number;
  lastWinnerId: string | null;
}

export interface JinxState {
  phase: 'waiting' | 'playing' | 'round-end';
  round: number;
  rackId: string;
  letters: string[];
  theme: string;
  baseWord: string | null; // revealed at round-end
  timeLeft: number;
  duration: number;
  isCustom: boolean;
  wordsByPlayer: Record<string, string[]>; // during playing only own words; at round-end all words
  wordCounts: Record<string, number>; // public count of words found by each player
  sharedWords: string[]; // JINXED words found by both players (revealed at round-end)
  scores: Record<string, number>;
  totalPossible: number;
}

export interface ThisOrThatState {
  category: string;
  questionIndex: number;
  order: number[]; // shuffled or sequential indices into THIS_OR_THAT_QUESTIONS
  answers: Record<string, 'A' | 'B'>; // revealed only once both answer
  answeredPlayerIds: string[];
  revealed: boolean;
  matches: number;
  totalAnswered: number;
}

export interface PinGuessEntry {
  pairIndex: number;
  guess: string;
  result: 'correct' | 'higher' | 'lower';
}

export interface GuessPinState {
  phase: 'setup' | 'playing' | 'finished';
  pinLength: 4 | 6;
  readyPlayerIds: string[];
  mySecretPin: string | null; // only own secret sent to each player
  revealedSecrets: Record<string, string>; // sent only when finished
  turnPlayerId: string | null;
  // crackedPairs[guesserId] = array of pair strings or null for each pair slot of their partner's PIN
  crackedPairs: Record<string, (string | null)[]>;
  // guessHistory[guesserId] = recent guesses with Higher/Lower/Correct feedback
  guessHistory: Record<string, PinGuessEntry[]>;
  winnerId: string | null;
  scores: Record<string, number>;
  round: number;
}

export interface TriviaState {
  category: string;
  questionIndex: number;
  order: number[];
  answers: Record<string, 0 | 1 | 2 | 3>;
  answeredPlayerIds: string[];
  revealed: boolean;
  scores: Record<string, number>; // personal match points (shared celebration)
  matches: number;
  totalAnswered: number;
}

export interface MeOrYouState {
  category: string;
  questionIndex: number;
  order: number[];
  answers: Record<string, 'me' | 'you'>;
  answeredPlayerIds: string[];
  revealed: boolean;
  /** When both answered: which playerId they collectively pointed to, or null if they disagreed */
  agreedOnPlayerId: string | null;
  matches: number;
  totalAnswered: number;
}
