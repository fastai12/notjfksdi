import React, { useState } from 'react';
import { LottoSet, SimulationResult } from '../types';
import { checkMatchingRank, generateLottoNumbers, soundFx } from '../utils/lottoUtils';
import { LottoBall } from './LottoBall';
import { Calculator, Dices, Trophy, TrendingDown, RefreshCw, Zap } from 'lucide-react';

interface SimulationModeProps {
  currentSets: LottoSet[];
}

const TICKET_PRICE = 1000;

export const SimulationMode: React.FC<SimulationModeProps> = ({ currentSets }) => {
  const [winningMain, setWinningMain] = useState<number[]>([7, 12, 19, 23, 31, 42]);
  const [winningBonus, setWinningBonus] = useState<number>(15);
  const [ticketCount, setTicketCount] = useState<number>(1000);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);

  const handleRollWinningNumbers = () => {
    const { mainNumbers, bonusNumber } = generateLottoNumbers();
    setWinningMain(mainNumbers);
    setWinningBonus(bonusNumber);
    soundFx.playClick();
  };

  const handleRunSimulation = async () => {
    setIsSimulating(true);
    soundFx.playClick();

    // Give UI time to update loading state
    await new Promise((res) => setTimeout(res, 300));

    const totalTickets = ticketCount;
    const totalSpent = totalTickets * TICKET_PRICE;

    const rankCounts = {
      rank1: 0,
      rank2: 0,
      rank3: 0,
      rank4: 0,
      rank5: 0,
      none: 0,
    };

    let totalPrize = 0;

    for (let i = 0; i < totalTickets; i++) {
      // Pick numbers from current user sets or random
      let testNumbers: number[];
      if (currentSets.length > 0 && i < currentSets.length) {
        testNumbers = currentSets[i % currentSets.length].numbers;
      } else {
        const { mainNumbers } = generateLottoNumbers();
        testNumbers = mainNumbers;
      }

      const { rank } = checkMatchingRank(testNumbers, winningMain, winningBonus);

      switch (rank) {
        case 1:
          rankCounts.rank1++;
          totalPrize += 2000000000; // ~ 20억
          break;
        case 2:
          rankCounts.rank2++;
          totalPrize += 50000000; // ~ 5천만
          break;
        case 3:
          rankCounts.rank3++;
          totalPrize += 1500000; // ~ 150만
          break;
        case 4:
          rankCounts.rank4++;
          totalPrize += 50000; // 5만원
          break;
        case 5:
          rankCounts.rank5++;
          totalPrize += 5000; // 5천원
          break;
        default:
          rankCounts.none++;
          break;
      }
    }

    const roi = parseFloat((((totalPrize - totalSpent) / totalSpent) * 100).toFixed(2));

    setSimResult({
      totalTickets,
      totalSpent,
      totalPrize,
      rankCounts,
      roi,
    });

    setIsSimulating(false);
    if (rankCounts.rank1 > 0 || rankCounts.rank2 > 0) {
      soundFx.playFanfare();
    } else {
      soundFx.playPop();
    }
  };

  return (
    <div className="backdrop-blur-3xl bg-white/5 border border-white/10 rounded-[32px] p-6 shadow-2xl text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-extrabold text-orange-400 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-orange-400" /> 모의 당첨 시뮬레이터
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            내가 뽑은 번호 또는 무작위 번호로 N만원치 구매 시 당첨 확률과 수입율을 측정합니다.
          </p>
        </div>

        <button
          onClick={handleRollWinningNumbers}
          className="text-xs px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl border border-white/15 transition flex items-center gap-1.5 backdrop-blur-md"
        >
          <RefreshCw className="w-3.5 h-3.5" /> 당첨번호 무작위 추첨
        </button>
      </div>

      {/* Target Winning Numbers Bar */}
      <div className="backdrop-blur-xl bg-white/10 border border-white/15 rounded-2xl p-4 text-white my-4">
        <span className="text-xs font-bold text-orange-400 block mb-2">시뮬레이션 기준 당첨 번호</span>
        <div className="flex items-center gap-2 flex-wrap justify-center">
          {winningMain.map((num) => (
            <LottoBall key={`win-${num}`} number={num} size="md" />
          ))}
          <span className="text-slate-400 font-bold text-lg px-1">+</span>
          <LottoBall number={winningBonus} size="md" isBonus />
        </div>
      </div>

      {/* Ticket Purchase Amount Controls */}
      <div className="my-6 space-y-3">
        <label className="block text-xs font-bold text-slate-200">시뮬레이션 가상 구매 수량:</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[10, 100, 1000, 10000].map((count) => (
            <button
              key={count}
              onClick={() => setTicketCount(count)}
              className={`p-3 rounded-xl border font-bold text-xs transition flex flex-col items-center justify-center backdrop-blur-md ${
                ticketCount === count
                  ? 'bg-gradient-to-r from-orange-500 to-pink-600 text-white border-white/20 shadow-lg shadow-orange-500/25'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <span className="text-sm">{count.toLocaleString()}장</span>
              <span className="text-[10px] opacity-80">({(count * 1000).toLocaleString()}원)</span>
            </button>
          ))}
        </div>

        <button
          onClick={handleRunSimulation}
          disabled={isSimulating}
          className="w-full py-4 mt-2 bg-gradient-to-r from-orange-500 via-pink-500 to-purple-600 text-white font-black text-base rounded-2xl shadow-lg hover:shadow-[0_0_25px_rgba(249,115,22,0.4)] transition transform active:scale-98 flex items-center justify-center gap-2 disabled:opacity-50 border border-white/20"
        >
          <Zap className="w-5 h-5 fill-current" />
          {isSimulating ? '당첨 모의 계산 중...' : `${ticketCount.toLocaleString()}장 (${(ticketCount * 1000).toLocaleString()}원) 시뮬레이션 시작`}
        </button>
      </div>

      {/* Simulation Results Dashboard */}
      {simResult && (
        <div className="mt-8 border-t border-white/10 pt-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4">
              <span className="text-xs font-bold text-slate-400 block">총 구매 금액</span>
              <span className="text-lg font-black text-white">
                {simResult.totalSpent.toLocaleString()}원
              </span>
            </div>

            <div className="backdrop-blur-xl bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4">
              <span className="text-xs font-bold text-emerald-400 block">총 당첨금 수령액</span>
              <span className="text-lg font-black text-emerald-300">
                {simResult.totalPrize.toLocaleString()}원
              </span>
            </div>

            <div className={`backdrop-blur-xl border rounded-2xl p-4 ${simResult.roi >= 0 ? 'bg-orange-500/10 border-orange-500/20 text-orange-300' : 'bg-rose-500/10 border-rose-500/20 text-rose-300'}`}>
              <span className="text-xs font-bold block opacity-80">수익률 (ROI)</span>
              <span className="text-lg font-black flex items-center justify-center gap-1">
                {simResult.roi >= 0 ? '+' : ''}
                {simResult.roi}%
                {simResult.roi < 0 && <TrendingDown className="w-4 h-4 text-rose-400" />}
              </span>
            </div>
          </div>

          {/* Rank Breakdown Table */}
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4">
            <h3 className="text-xs font-bold text-orange-400 mb-3 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-orange-400" /> 등수별 상세 당첨 결과
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/30 font-bold text-amber-200">
                <span>🥇 1등 (6개 일치 / 약 20억원)</span>
                <span>{simResult.rankCounts.rank1}건</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/10 border border-white/15 font-bold text-white">
                <span>🥈 2등 (5개 + 보너스 / 약 5천만원)</span>
                <span>{simResult.rankCounts.rank2}건</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 font-semibold text-slate-200">
                <span>🥉 3등 (5개 일치 / 약 150만원)</span>
                <span>{simResult.rankCounts.rank3}건</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 font-semibold text-slate-200">
                <span>4등 (4개 일치 / 고정 5만원)</span>
                <span>{simResult.rankCounts.rank4}건</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 font-semibold text-slate-200">
                <span>5등 (3개 일치 / 고정 5천원)</span>
                <span>{simResult.rankCounts.rank5}건</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-500">
                <span>낙첨 (2개 이하 일치)</span>
                <span>{simResult.rankCounts.none}건</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
