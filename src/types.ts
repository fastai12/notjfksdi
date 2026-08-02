export type BallColorCategory = 'yellow' | 'blue' | 'red' | 'gray' | 'green';

export interface LottoBallData {
  number: number;
  colorCategory: BallColorCategory;
}

export type DrawMethod = 'auto' | 'semi' | 'custom' | 'dream' | 'physics' | 'ai';

export interface LottoSet {
  id: string;
  label: string; // e.g. "A", "B", "C", "D", "E" or custom name
  numbers: number[]; // 6 sorted numbers
  bonusNumber?: number;
  timestamp: number;
  method: DrawMethod;
  isFavorite?: boolean;
}

export interface TicketGroup {
  id: string;
  roundName?: string;
  timestamp: number;
  sets: LottoSet[];
}

export interface DreamAiResult {
  summary: string;
  luckyColor: string;
  luckyElements: string[];
  sets: {
    label: string;
    numbers: number[];
    reason: string;
  }[];
}

export interface SimulationResult {
  totalTickets: number;
  totalSpent: number;
  totalPrize: number;
  rankCounts: {
    rank1: number; // 6 match
    rank2: number; // 5 match + bonus
    rank3: number; // 5 match
    rank4: number; // 4 match
    rank5: number; // 3 match
    none: number;  // < 3 match
  };
  roi: number; // Return on Investment %
}
