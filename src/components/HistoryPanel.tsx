import React, { useMemo } from 'react';
import { LottoSet } from '../types';
import { LottoBall } from './LottoBall';
import { getBallCategory, soundFx } from '../utils/lottoUtils';
import { History, Star, BarChart3, Download, Trash2, Copy, Check } from 'lucide-react';

interface HistoryPanelProps {
  historySets: LottoSet[];
  onToggleFavorite: (id: string) => void;
  onClearHistory: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  historySets,
  onToggleFavorite,
  onClearHistory,
}) => {
  const [filterFavoriteOnly, setFilterFavoriteOnly] = React.useState(false);
  const [copiedAll, setCopiedAll] = React.useState(false);

  const displayedSets = useMemo(() => {
    if (filterFavoriteOnly) {
      return historySets.filter((s) => s.isFavorite);
    }
    return historySets;
  }, [historySets, filterFavoriteOnly]);

  // Calculate stats
  const stats = useMemo(() => {
    if (historySets.length === 0) return null;

    const freqMap: Record<number, number> = {};
    const colorCounts = { yellow: 0, blue: 0, red: 0, gray: 0, green: 0 };
    let totalOdd = 0;
    let totalEven = 0;
    let sumTotal = 0;

    historySets.forEach((set) => {
      set.numbers.forEach((num) => {
        freqMap[num] = (freqMap[num] || 0) + 1;
        const category = getBallCategory(num);
        colorCounts[category]++;

        if (num % 2 === 0) totalEven++;
        else totalOdd++;

        sumTotal += num;
      });
    });

    // Top 5 most frequent
    const topNumbers = Object.entries(freqMap)
      .map(([num, count]) => ({ num: Number(num), count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const avgSum = Math.round(sumTotal / historySets.length);

    return {
      topNumbers,
      colorCounts,
      totalOdd,
      totalEven,
      avgSum,
      totalSetsCount: historySets.length,
    };
  }, [historySets]);

  const handleCopyAll = () => {
    const text = displayedSets
      .map((s) => `[${s.label}] ${s.numbers.join(', ')}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    soundFx.playClick();
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(historySets, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `lotto_history_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  if (historySets.length === 0) {
    return (
      <div className="backdrop-blur-3xl bg-white/5 border border-white/10 rounded-[32px] p-8 text-center text-slate-400">
        <History className="w-8 h-8 mx-auto text-slate-500 mb-2" />
        <p className="text-sm font-bold text-slate-200">추첨 히스토리가 비어 있습니다.</p>
        <p className="text-xs text-slate-400 mt-1">번호를 추출하면 이곳에 통계와 함께 기록됩니다.</p>
      </div>
    );
  }

  return (
    <div className="backdrop-blur-3xl bg-white/5 border border-white/10 rounded-[32px] p-6 shadow-2xl space-y-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-orange-400 flex items-center gap-2">
            <History className="w-5 h-5 text-orange-400" /> 히스토리 및 분석 통계
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            총 {historySets.length}개 발행 조합 통계 및 보관함
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterFavoriteOnly(!filterFavoriteOnly)}
            className={`text-xs px-3 py-1.5 rounded-xl border font-bold transition flex items-center gap-1 backdrop-blur-md ${
              filterFavoriteOnly
                ? 'bg-gradient-to-r from-orange-500 to-pink-600 text-white border-white/20 shadow'
                : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${filterFavoriteOnly ? 'fill-current text-white' : ''}`} />
            즐겨찾기만 보기
          </button>

          <button
            onClick={handleExportJson}
            className="text-xs px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl border border-white/15 transition flex items-center gap-1 backdrop-blur-md"
            title="JSON 다운로드"
          >
            <Download className="w-3.5 h-3.5" /> 내보내기
          </button>

          <button
            onClick={onClearHistory}
            className="text-xs p-2 text-rose-400 hover:bg-rose-500/20 rounded-xl transition border border-white/5"
            title="기록 전체 삭제"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Analytics Summary */}
      {stats && (
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4">
          <h3 className="text-xs font-bold text-orange-400 flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-orange-400" /> 통계 인사이트
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Top Numbers */}
            <div className="bg-white/5 p-3 rounded-xl border border-white/10">
              <span className="text-[11px] font-bold text-slate-400 block mb-2">자주 나온 번호 TOP 5</span>
              <div className="flex items-center gap-1 flex-wrap">
                {stats.topNumbers.map((item) => (
                  <LottoBall key={`top-${item.num}`} number={item.num} size="sm" />
                ))}
              </div>
            </div>

            {/* Odd/Even Ratio */}
            <div className="bg-white/5 p-3 rounded-xl border border-white/10 flex flex-col justify-between">
              <span className="text-[11px] font-bold text-slate-400 block">홀수 : 짝수 비율</span>
              <div className="text-sm font-extrabold text-white mt-1">
                홀수 {stats.totalOdd}개 ({Math.round((stats.totalOdd / (stats.totalOdd + stats.totalEven)) * 100)}%) : 짝수 {stats.totalEven}개
              </div>
            </div>

            {/* Average Sum */}
            <div className="bg-white/5 p-3 rounded-xl border border-white/10 flex flex-col justify-between">
              <span className="text-[11px] font-bold text-slate-400 block">조합 평균 총합</span>
              <div className="text-sm font-extrabold text-white mt-1">
                평균합: {stats.avgSum} <span className="text-xs text-slate-400 font-normal">(권장: 100~175)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History List Table */}
      <div className="space-y-2 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
        {displayedSets.map((set, idx) => (
          <div
            key={set.id}
            className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition backdrop-blur-md"
          >
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 w-6">#{idx + 1}</span>
              <div className="flex items-center gap-1">
                {set.numbers.map((num) => (
                  <LottoBall key={`${set.id}-hist-${num}`} number={num} size="sm" />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onToggleFavorite(set.id)}
                className={`p-1.5 rounded-lg transition ${
                  set.isFavorite ? 'text-orange-400 bg-orange-500/20' : 'text-slate-500 hover:text-orange-400 hover:bg-white/10'
                }`}
              >
                <Star className={`w-4 h-4 ${set.isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
