import { BallColorCategory, LottoSet, DrawMethod } from '../types';

export function getBallCategory(num: number): BallColorCategory {
  if (num <= 10) return 'yellow';
  if (num <= 20) return 'blue';
  if (num <= 30) return 'red';
  if (num <= 40) return 'gray';
  return 'green';
}

export function getBallColorClasses(num: number) {
  const category = getBallCategory(num);
  switch (category) {
    case 'yellow':
      return {
        bg: 'bg-amber-400',
        gradient: 'from-amber-300 via-amber-400 to-amber-500',
        border: 'border-amber-500/30',
        text: 'text-amber-950 font-extrabold',
        glow: 'shadow-amber-400/50',
      };
    case 'blue':
      return {
        bg: 'bg-blue-500',
        gradient: 'from-blue-400 via-blue-500 to-blue-600',
        border: 'border-blue-600/30',
        text: 'text-white font-extrabold',
        glow: 'shadow-blue-500/50',
      };
    case 'red':
      return {
        bg: 'bg-rose-500',
        gradient: 'from-rose-400 via-rose-500 to-rose-600',
        border: 'border-rose-600/30',
        text: 'text-white font-extrabold',
        glow: 'shadow-rose-500/50',
      };
    case 'gray':
      return {
        bg: 'bg-slate-600',
        gradient: 'from-slate-500 via-slate-600 to-slate-700',
        border: 'border-slate-700/30',
        text: 'text-white font-extrabold',
        glow: 'shadow-slate-600/50',
      };
    case 'green':
      return {
        bg: 'bg-emerald-500',
        gradient: 'from-emerald-400 via-emerald-500 to-emerald-600',
        border: 'border-emerald-600/30',
        text: 'text-white font-extrabold',
        glow: 'shadow-emerald-500/50',
      };
  }
}

export function generateLottoNumbers(
  fixed: number[] = [],
  excluded: number[] = [],
  options?: { minSum?: number; maxSum?: number; balanceOddEven?: boolean }
): { mainNumbers: number[]; bonusNumber: number } {
  const excludedSet = new Set(excluded);
  const fixedFiltered = fixed.filter(n => n >= 1 && n <= 45 && !excludedSet.has(n));

  let attempts = 0;
  let mainNumbers: number[] = [];

  while (attempts < 200) {
    attempts++;
    const numSet = new Set<number>(fixedFiltered);

    while (numSet.size < 6) {
      const rand = Math.floor(Math.random() * 45) + 1;
      if (!excludedSet.has(rand)) {
        numSet.add(rand);
      }
    }

    const candidate = Array.from(numSet).sort((a, b) => a - b);
    const sum = candidate.reduce((acc, n) => acc + n, 0);

    // Apply optional sum filtering if specified
    if (options?.minSum && sum < options.minSum) continue;
    if (options?.maxSum && sum > options.maxSum) continue;

    // Apply optional odd/even balance
    if (options?.balanceOddEven) {
      const oddCount = candidate.filter(n => n % 2 !== 0).length;
      if (oddCount < 2 || oddCount > 4) continue; // prefer 2:4, 3:3, 4:2
    }

    mainNumbers = candidate;
    break;
  }

  // Fallback if filters were too tight
  if (mainNumbers.length !== 6) {
    const numSet = new Set<number>(fixedFiltered);
    while (numSet.size < 6) {
      const rand = Math.floor(Math.random() * 45) + 1;
      if (!excludedSet.has(rand)) {
        numSet.add(rand);
      }
    }
    mainNumbers = Array.from(numSet).sort((a, b) => a - b);
  }

  // Select bonus number (distinct from mainNumbers and excluded)
  let bonusNumber = 0;
  while (!bonusNumber) {
    const rand = Math.floor(Math.random() * 45) + 1;
    if (!mainNumbers.includes(rand) && !excludedSet.has(rand)) {
      bonusNumber = rand;
    }
  }

  return { mainNumbers, bonusNumber };
}

export function generateMultipleSets(
  count: number,
  method: DrawMethod = 'auto',
  fixed: number[] = [],
  excluded: number[] = []
): LottoSet[] {
  const labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  const now = Date.now();

  return Array.from({ length: count }, (_, i) => {
    const { mainNumbers, bonusNumber } = generateLottoNumbers(fixed, excluded);
    return {
      id: `lotto-${now}-${i}-${Math.random().toString(36).substring(2, 7)}`,
      label: labels[i % labels.length] || `${i + 1}`,
      numbers: mainNumbers,
      bonusNumber,
      timestamp: now,
      method,
      isFavorite: false,
    };
  });
}

// Check matching rank
export function checkMatchingRank(
  myNumbers: number[],
  winningNumbers: number[],
  winningBonus: number
): { rank: 1 | 2 | 3 | 4 | 5 | 0; matchCount: number; matchedBonus: boolean; prizeName: string } {
  const mySet = new Set(myNumbers);
  const matchedNumbers = winningNumbers.filter(n => mySet.has(n));
  const matchCount = matchedNumbers.length;
  const matchedBonus = mySet.has(winningBonus);

  if (matchCount === 6) {
    return { rank: 1, matchCount, matchedBonus, prizeName: '1등 (6개 일치)' };
  }
  if (matchCount === 5 && matchedBonus) {
    return { rank: 2, matchCount, matchedBonus, prizeName: '2등 (5개 + 보너스 일치)' };
  }
  if (matchCount === 5) {
    return { rank: 3, matchCount, matchedBonus, prizeName: '3등 (5개 일치)' };
  }
  if (matchCount === 4) {
    return { rank: 4, matchCount, matchedBonus, prizeName: '4등 (4개 일치)' };
  }
  if (matchCount === 3) {
    return { rank: 5, matchCount, matchedBonus, prizeName: '5등 (3개 일치)' };
  }
  return { rank: 0, matchCount, matchedBonus, prizeName: '낙첨' };
}

// Web Audio API Synthesizer for sound effects
class SoundEffects {
  private ctx: AudioContext | null = null;
  private soundEnabled = true;

  public setEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
  }

  public isEnabled(): boolean {
    return this.soundEnabled;
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public playPop() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const startTime = this.ctx.currentTime;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, startTime);
      osc.frequency.exponentialRampToValueAtTime(800, startTime + 0.08);

      gain.gain.setValueAtTime(0.3, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.08);
    } catch {
      // Audio context might be restricted before user gesture
    }
  }

  public playClick() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const startTime = this.ctx.currentTime;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, startTime);

      gain.gain.setValueAtTime(0.15, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.04);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.04);
    } catch {
      // ignore audio error
    }
  }

  public playFanfare() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      const startTime = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        const noteStart = startTime + idx * 0.12;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, noteStart);

        gain.gain.setValueAtTime(0.2, noteStart);
        gain.gain.exponentialRampToValueAtTime(0.001, noteStart + 0.3);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(noteStart);
        osc.stop(noteStart + 0.3);
      });
    } catch {
      // ignore
    }
  }
}

export const soundFx = new SoundEffects();
