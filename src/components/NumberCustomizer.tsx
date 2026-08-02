import React from 'react';
import { LottoSet } from '../types';
import { generateMultipleSets, getBallCategory, soundFx } from '../utils/lottoUtils';
import { Sliders, CheckCircle2, XCircle, RotateCcw, Wand2 } from 'lucide-react';

interface NumberCustomizerProps {
  fixedNumbers: number[];
  excludedNumbers: number[];
  onChangeFixed: (fixed: number[]) => void;
  onChangeExcluded: (excluded: number[]) => void;
  onGenerateSets: (sets: LottoSet[]) => void;
}

export const NumberCustomizer: React.FC<NumberCustomizerProps> = ({
  fixedNumbers,
  excludedNumbers,
  onChangeFixed,
  onChangeExcluded,
  onGenerateSets,
}) => {
  const [lineCount, setLineCount] = React.useState<number>(5);
  const [balanceOddEven, setBalanceOddEven] = React.useState(true);
  const [applySumFilter, setApplySumFilter] = React.useState(true);

  const toggleNumberState = (num: number) => {
    soundFx.playClick();
    const isFixed = fixedNumbers.includes(num);
    const isExcluded = excludedNumbers.includes(num);

    if (!isFixed && !isExcluded) {
      // Transition from Normal -> Fixed (Max 5)
      if (fixedNumbers.length >= 5) {
        // If max 5 reached, transition to Excluded instead
        onChangeExcluded([...excludedNumbers, num]);
      } else {
        onChangeFixed([...fixedNumbers, num]);
      }
    } else if (isFixed) {
      // Transition from Fixed -> Excluded
      onChangeFixed(fixedNumbers.filter((n) => n !== num));
      onChangeExcluded([...excludedNumbers, num]);
    } else {
      // Transition from Excluded -> Normal
      onChangeExcluded(excludedNumbers.filter((n) => n !== num));
    }
  };

  const handleClearFixed = () => {
    onChangeFixed([]);
    soundFx.playClick();
  };

  const handleClearExcluded = () => {
    onChangeExcluded([]);
    soundFx.playClick();
  };

  const handleGenerate = () => {
    soundFx.playPop();
    const options = {
      balanceOddEven,
      minSum: applySumFilter ? 100 : undefined,
      maxSum: applySumFilter ? 175 : undefined,
    };

    const method = fixedNumbers.length > 0 ? 'semi' : 'auto';
    const newSets = generateMultipleSets(lineCount, method, fixedNumbers, excludedNumbers);
    onGenerateSets(newSets);
  };

  return (
    <div className="backdrop-blur-3xl bg-white/5 border border-white/10 rounded-[32px] p-6 shadow-2xl text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-extrabold text-orange-400 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-orange-400" /> 반자동 / 고정수 & 제외수 커스텀
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            번호를 클릭하여 <span className="text-orange-400 font-bold">고정수(최대 5개)</span> 또는{' '}
            <span className="text-rose-400 font-bold">제외수</span>를 직접 지정하세요.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {fixedNumbers.length > 0 && (
            <button
              onClick={handleClearFixed}
              className="text-xs px-2.5 py-1 bg-orange-500/20 text-orange-300 border border-orange-500/30 rounded-lg hover:bg-orange-500/30 transition flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> 고정수 해제 ({fixedNumbers.length})
            </button>
          )}

          {excludedNumbers.length > 0 && (
            <button
              onClick={handleClearExcluded}
              className="text-xs px-2.5 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-lg hover:bg-rose-500/30 transition flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> 제외수 해제 ({excludedNumbers.length})
            </button>
          )}
        </div>
      </div>

      {/* 1 ~ 45 Number Matrix Grid */}
      <div className="grid grid-cols-5 sm:grid-cols-9 gap-2 my-4">
        {Array.from({ length: 45 }, (_, i) => i + 1).map((num) => {
          const isFixed = fixedNumbers.includes(num);
          const isExcluded = excludedNumbers.includes(num);

          return (
            <button
              key={num}
              onClick={() => toggleNumberState(num)}
              className={`
                relative h-11 rounded-xl font-extrabold text-sm transition-all duration-200 flex flex-col items-center justify-center select-none shadow-sm
                ${
                  isFixed
                    ? 'bg-gradient-to-tr from-orange-500 to-pink-500 text-white ring-2 ring-orange-400 ring-offset-2 ring-offset-slate-900 scale-105 shadow-lg shadow-orange-500/30'
                    : isExcluded
                    ? 'bg-white/5 text-slate-500 line-through opacity-50 border border-white/5'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/10'
                }
              `}
            >
              <span>{num < 10 ? `0${num}` : num}</span>

              {isFixed && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-600 text-white rounded-full text-[9px] font-bold flex items-center justify-center shadow">
                  고
                </span>
              )}
              {isExcluded && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center shadow">
                  ✕
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend & Smart Filter Controls */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 my-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-bold">
              <span className="w-3.5 h-3.5 rounded bg-orange-500 border border-orange-400" /> 고정수 (반드시 포함)
            </span>
            <span className="flex items-center gap-1.5 font-bold">
              <span className="w-3.5 h-3.5 rounded bg-white/10 border border-white/20" /> 제외수 (뽑기 제외)
            </span>
          </div>

          <span className="text-slate-400">클릭 1회: 고정수 / 클릭 2회: 제외수 / 클릭 3회: 일반</span>
        </div>

        <div className="border-t border-white/10 pt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-200">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={balanceOddEven}
                onChange={(e) => setBalanceOddEven(e.target.checked)}
                className="rounded accent-orange-500"
              />
              <span>홀짝 균형 필터 (2:4 ~ 4:2 추천)</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={applySumFilter}
                onChange={(e) => setApplySumFilter(e.target.checked)}
                className="rounded accent-orange-500"
              />
              <span>총합 필터 (100 ~ 175 구간)</span>
            </label>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-bold">발급 수:</span>
            {[1, 3, 5, 10].map((cnt) => (
              <button
                key={cnt}
                onClick={() => setLineCount(cnt)}
                className={`px-2.5 py-1 rounded-lg font-bold transition ${
                  lineCount === cnt
                    ? 'bg-gradient-to-r from-orange-500 to-pink-600 text-white shadow'
                    : 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                {cnt}게임
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Generate Action Button */}
      <button
        onClick={handleGenerate}
        className="w-full py-4 bg-gradient-to-r from-orange-500 via-pink-500 to-purple-600 text-white font-black text-base rounded-2xl shadow-lg hover:shadow-[0_0_25px_rgba(249,115,22,0.4)] transition transform active:scale-98 flex items-center justify-center gap-2 border border-white/20"
      >
        <Wand2 className="w-5 h-5" />
        설정한 조건으로 {lineCount}게임 추출하기
      </button>
    </div>
  );
};
