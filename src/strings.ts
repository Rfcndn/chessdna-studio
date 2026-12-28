import type { Lang, StyleKey } from "./lib/types.ts";

type Strings = {
  styles: Record<StyleKey, string>;
  features: Record<string, string>;
  whiteToMove: string;
  blackToMove: string;
  findBest: string;
  mateIn: (n: number) => string;
  rated: (n: number) => string;
  scale: string;
  /** End card of a video about a move, next to the app's review screen. */
  reviewLine: string;
  /** Below the app's comparison of two players. */
  compareLine: string;
  /** Below the answer of a guessing video. */
  guessLine: string;
  /** End card of a video about the app. */
  featureLine: string;
};

/** Wording follows the app, so a viewer meets the same names after installing. */
export const strings: Record<Lang, Strings> = {
  en: {
    styles: {
      aggressive: "Aggressive Tactician",
      positional: "Positional Strategist",
      defensive: "Defensive Master",
      universal: "Universal Player",
      endgame: "Endgame Virtuoso",
    },
    features: {
      sharpness: "Sharpness",
      complexity: "Complexity",
      prophylaxis: "Prophylaxis",
      center_character: "Closed centre",
      flank_bias: "Flank play",
      bishop_bias: "Bishops over knights",
      queen_usage: "Queen activity",
      knight_outposts: "Knight outposts",
      bishop_style: "Bishop activity",
      rook_style: "Rook activity",
      opening_flexibility: "Opening variety",
      endgame_transition: "Early endgames",
    },
    whiteToMove: "White to move",
    blackToMove: "Black to move",
    findBest: "Find the best move",
    mateIn: (n) => `Mate in ${n}`,
    rated: (n) => `Rated ${n}`,
    scale: "Percentile among 125 grandmasters",
    reviewLine: "Find the blunders in your own games",
    compareLine: "Now compare your pieces with a friend's",
    guessLine: "Which grandmaster would you be?",
    featureLine: "Get to know your own chess",
  },
  tr: {
    styles: {
      aggressive: "Agresif Taktikçi",
      positional: "Pozisyonel Stratejist",
      defensive: "Savunma Ustası",
      universal: "Evrensel Oyuncu",
      endgame: "Oyun Sonu Virtüözü",
    },
    features: {
      sharpness: "Keskinlik",
      complexity: "Karmaşıklık",
      prophylaxis: "Profilaksi",
      center_character: "Kapalı merkez",
      flank_bias: "Kanat oyunu",
      bishop_bias: "Fil mi at mı",
      queen_usage: "Vezir aktivitesi",
      knight_outposts: "At karakolları",
      bishop_style: "Fil aktivitesi",
      rook_style: "Kale aktivitesi",
      opening_flexibility: "Açılış çeşitliliği",
      endgame_transition: "Erken oyun sonu",
    },
    whiteToMove: "Hamle beyazda",
    blackToMove: "Hamle siyahta",
    findBest: "En iyi hamleyi bul",
    mateIn: (n) => `${n} hamlede mat`,
    rated: (n) => `Zorluk ${n}`,
    scale: "125 büyükusta arasındaki yüzdelik dilim",
    reviewLine: "Kendi oyunlarındaki hataları bul",
    compareLine: "Şimdi taşlarını bir arkadaşınınkiyle kıyasla",
    guessLine: "Sen hangi büyükusta olurdun?",
    featureLine: "Kendi satrancını tanı",
  },
};
