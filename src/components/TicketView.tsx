import React from 'react';
import { LottoSet } from '../types';
import { LottoBall } from './LottoBall';
import { Copy, Check, Printer, Star, Trash2 } from 'lucide-react';

interface TicketViewProps {
  sets: LottoSet[];
  roundName?: string;
  onToggleFavorite?: (id: string) => void;
  onDeleteSet?: (id: string) => void;
  onClearAll?: () => void;
}

export const TicketView: React.FC<TicketViewProps> = ({
  sets,
  roundName = '제 1150회',
  onToggleFavorite,
  onDeleteSet,
  onClearAll,
}) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [copiedAll, setCopiedAll] = React.useState(false);

  const formatNumbers = (numbers: number[]) => {
    return numbers.map((n) => (n < 10 ? `0${n}` : `${n}`)).join(', ');
  };

  const handleCopySet = (set: LottoSet) => {
    const text = `[로또 6/45 ${set.label}행] ${formatNumbers(set.numbers)}`;
    navigator.clipboard.writeText(text);
    setCopiedId(set.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyAll = () => {
    const text = sets
      .map((s) => `[${s.label} - ${getMethodLabel(s.method)}] ${formatNumbers(s.numbers)}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const getMethodLabel = (method: string) => {
    switch (method) {
      case 'auto':
        return '자동';
      case 'semi':
        return '반자동';
      case 'custom':
        return '수동';
      case 'dream':
        return '꿈해몽';
      case 'physics':
        return '추첨기';
      default:
        return '추천';
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (sets.length === 0) {
    return (
      <div className="backdrop-blur-xl bg-white/5 border border-dashed border-white/15 rounded-3xl p-8 text-center text-slate-400 my-4">
        <p className="text-sm font-medium">아직 번호 조합이 생성되지 않았습니다.</p>
        <p className="text-xs text-slate-500 mt-1">상단에서 추첨 모드를 선택하여 번호를 발행해보세요!</p>
      </div>
    );
  }

  return (
    <div className="backdrop-blur-3xl bg-white/5 border border-white/10 rounded-[32px] p-6 shadow-2xl relative max-w-xl mx-auto print:shadow-none print:border-none print:p-0">
      {/* Korean Lotto Ticket Paper Container */}
      <div className="bg-slate-900/90 border border-white/15 rounded-2xl p-6 shadow-lg relative font-sans overflow-hidden backdrop-blur-md">
        {/* Ticket Header Graphic */}
        <div className="text-center border-b-2 border-dashed border-white/15 pb-4 mb-4">
          <div className="inline-block bg-gradient-to-r from-orange-500 to-pink-600 text-white font-extrabold text-xs px-3 py-0.5 rounded-full tracking-widest mb-1 shadow-sm">
            동행복권 6/45
          </div>
          <h3 className="text-xl font-black text-white tracking-tight">나의 발행 로또 용지</h3>
          <div className="flex items-center justify-center gap-3 text-[11px] text-slate-400 mt-1 font-mono">
            <span>{roundName}</span>
            <span>|</span>
            <span>발행일: {new Date().toLocaleDateString('ko-KR')}</span>
          </div>
        </div>

        {/* Ticket Rows */}
        <div className="space-y-3 my-4">
          {sets.map((set, idx) => (
            <div
              key={set.id}
              className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition group"
            >
              {/* Row Label & Method Tag */}
              <div className="flex items-center gap-2 min-w-[64px]">
                <span className="w-6 h-6 rounded-md bg-orange-500 text-white text-xs font-black flex items-center justify-center shadow-sm">
                  {set.label || String.fromCharCode(65 + idx)}
                </span>
                <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-slate-300">
                  {getMethodLabel(set.method)}
                </span>
              </div>

              {/* 6 Lotto Balls */}
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-center flex-1">
                {set.numbers.map((num) => (
                  <LottoBall key={`${set.id}-${num}`} number={num} size="sm" />
                ))}
              </div>

              {/* Individual Row Actions */}
              <div className="flex items-center gap-1 print:hidden">
                {onToggleFavorite && (
                  <button
                    onClick={() => onToggleFavorite(set.id)}
                    className={`p-1.5 rounded-lg transition ${
                      set.isFavorite
                        ? 'text-orange-400 bg-orange-500/20'
                        : 'text-slate-500 hover:text-orange-400 hover:bg-white/10'
                    }`}
                    title="즐겨찾기"
                  >
                    <Star className={`w-3.5 h-3.5 ${set.isFavorite ? 'fill-current' : ''}`} />
                  </button>
                )}

                <button
                  onClick={() => handleCopySet(set)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                  title="조합 복사"
                >
                  {copiedId === set.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>

                {onDeleteSet && (
                  <button
                    onClick={() => onDeleteSet(set.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                    title="삭제"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Fake Ticket Barcode */}
        <div className="border-t-2 border-dashed border-white/15 pt-4 mt-4 text-center">
          <div className="h-10 bg-slate-950/80 border border-white/10 rounded my-1 flex items-center justify-around px-4 opacity-80">
            {Array.from({ length: 48 }).map((_, i) => (
              <div
                key={i}
                className="bg-white h-full"
                style={{
                  width: `${(i % 3) + 1}px`,
                  opacity: i % 2 === 0 ? 0.9 : 0.3,
                }}
              />
            ))}
          </div>
          <p className="text-[10px] text-slate-500 font-mono tracking-widest mt-1">
            NO. 84920 - 48291029 - 58201923
          </p>
        </div>
      </div>

      {/* Ticket Action Bar */}
      <div className="flex items-center justify-between gap-3 mt-4 print:hidden">
        {onClearAll && (
          <button
            onClick={onClearAll}
            className="text-xs text-slate-400 hover:text-rose-400 font-medium transition"
          >
            전체 초기화
          </button>
        )}

        <div className="flex items-center gap-2 ml-auto">
          <button
            onClick={handleCopyAll}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/15 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition"
          >
            {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedAll ? '전체 복사완료!' : '전체 복사'}
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-gradient-to-r from-orange-500 to-pink-600 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] transition"
          >
            <Printer className="w-3.5 h-3.5" />
            인쇄 / 저장
          </button>
        </div>
      </div>
    </div>
  );
};
