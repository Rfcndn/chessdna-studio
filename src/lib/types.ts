export type Lang = "en" | "tr";
export type StyleKey = "aggressive" | "positional" | "defensive" | "endgame" | "universal";

export type Puzzle = {
  id: string;
  rating: number;
  themes: string[];
  /** Position before the opponent's last move. */
  fen: string;
  /** The move that allows the combination, UCI. */
  opponentMove: string;
  /** Solver's and opponent's moves in turn, UCI. */
  solution: string[];
};

export type Gm = {
  name: string;
  style: StyleKey;
  /** Percentile (0-100) among the grandmasters, per feature. */
  traits: Record<string, number>;
  /** Difference between the two halves of the career, per feature. */
  spread: Record<string, number>;
};
