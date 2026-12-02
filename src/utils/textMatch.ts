export function normalizeEnglish(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,!?;:'"()-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function scoreSpeechAccuracy(
  transcripts: string[],
  targetEnglish: string
): {
  percent: number;
  bestTranscript: string;
  wordMatches: Array<{ word: string; matched: boolean }>;
} {
  const normalizedTarget = normalizeEnglish(targetEnglish);
  const targetWords = normalizedTarget ? normalizedTarget.split(' ') : [];

  if (!transcripts.length || !normalizedTarget) {
    return {
      percent: 0,
      bestTranscript: transcripts[0] ?? '',
      wordMatches: targetWords.map((word) => ({ word, matched: false })),
    };
  }

  let bestScore = -1;
  let bestTranscript = transcripts[0];

  for (const raw of transcripts) {
    const ns = normalizeEnglish(raw);
    if (!ns) continue;
    const maxLen = Math.max(ns.length, normalizedTarget.length);
    const charSim = maxLen > 0 ? 1 - levenshtein(ns, normalizedTarget) / maxLen : 0;

    const spokenWords = ns.split(' ');
    const matchedWordsCount = targetWords.filter((tw) =>
      spokenWords.some((sw) => sw === tw || (tw.length >= 4 && levenshtein(sw, tw) <= 1))
    ).length;
    const wordSim = targetWords.length > 0 ? matchedWordsCount / targetWords.length : 0;

    const combined = Math.round((charSim * 0.45 + wordSim * 0.55) * 100);
    if (combined > bestScore) {
      bestScore = combined;
      bestTranscript = raw;
    }
  }

  const bestSpokenWords = normalizeEnglish(bestTranscript).split(' ');
  const wordMatches = targetWords.map((tw) => ({
    word: tw,
    matched: bestSpokenWords.some(
      (sw) => sw === tw || (tw.length >= 4 && levenshtein(sw, tw) <= 1)
    ),
  }));

  return {
    percent: Math.max(0, Math.min(100, bestScore < 0 ? 0 : bestScore)),
    bestTranscript,
    wordMatches,
  };
}

export function isSpeechMatch(transcripts: string[], targetEnglish: string): boolean {
  return scoreSpeechAccuracy(transcripts, targetEnglish).percent >= 78;
}

export function isWritingMatch(userInput: string, targetEnglish: string): boolean {
  return normalizeEnglish(userInput) === normalizeEnglish(targetEnglish);
}

export interface LetterTile {
  id: string;
  char: string;
}

export interface WordTile {
  id: string;
  word: string;
}

export function buildScrambleData(targetEnglish: string): {
  words: string[];
  tiles: LetterTile[];
  targetLetters: string;
} {
  const cleanedWords = targetEnglish
    .replace(/[.,!?;:'"()-]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const targetLetters = cleanedWords.join('').toLowerCase();
  const baseTiles: LetterTile[] = targetLetters.split('').map((char, index) => ({
    id: `${char}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    char,
  }));

  const shuffled = [...baseTiles];
  for (let attempt = 0; attempt < 6; attempt++) {
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const candidate = shuffled.map((t) => t.char).join('');
    if (candidate !== targetLetters || targetLetters.length <= 1) {
      break;
    }
  }

  return {
    words: cleanedWords,
    tiles: shuffled,
    targetLetters,
  };
}

export function buildSentenceWordTiles(sentence: string): {
  orderedWords: string[];
  tiles: WordTile[];
} {
  const orderedWords = sentence
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const baseTiles: WordTile[] = orderedWords.map((word, idx) => ({
    id: `wt-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    word,
  }));

  const shuffled = [...baseTiles];
  for (let attempt = 0; attempt < 6; attempt++) {
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (shuffled.map((t) => t.word).join(' ') !== orderedWords.join(' ') || orderedWords.length <= 1) {
      break;
    }
  }

  return { orderedWords, tiles: shuffled };
}

/**
 * Picks a meaningful word from a sentence to blank out for Listening Fill-in-the-Blank.
 */
export function buildBlankExercise(sentence: string, fallbackWord: string): {
  before: string;
  answer: string;
  after: string;
} {
  const tokens = sentence.trim().split(/\s+/);
  let targetIdx = tokens.findIndex((t) => {
    const clean = t.replace(/[.,!?;:'"()-]/g, '');
    return clean.length >= 4 && /^[A-Za-z]+$/.test(clean);
  });

  if (targetIdx === -1) {
    targetIdx = Math.max(0, Math.min(tokens.length - 1, Math.floor(tokens.length / 2)));
  }

  const rawToken = tokens[targetIdx] ?? fallbackWord;
  const match = rawToken.match(/^([^A-Za-z]*)([A-Za-z']+)([^A-Za-z]*)$/);
  const leading = match ? match[1] : '';
  const answer = match ? match[2] : rawToken.replace(/[.,!?;:'"()-]/g, '') || fallbackWord;
  const trailing = match ? match[3] : '';

  const beforeTokens = tokens.slice(0, targetIdx);
  const afterTokens = tokens.slice(targetIdx + 1);

  return {
    before: (beforeTokens.length ? beforeTokens.join(' ') + ' ' : '') + leading,
    answer,
    after: trailing + (afterTokens.length ? ' ' + afterTokens.join(' ') : ''),
  };
}

export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
