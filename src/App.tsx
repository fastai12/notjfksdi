import React, { useState, useEffect } from 'react';
import { LottoSet } from './types';
import { PhysicsMachine } from './components/PhysicsMachine';
import { NumberCustomizer } from './components/NumberCustomizer';
import { DreamInterpreter } from './components/DreamInterpreter';
import { SimulationMode } from './components/SimulationMode';
import { HistoryPanel } from './components/HistoryPanel';
import { TicketView } from './components/TicketView';
import { generateMultipleSets, soundFx } from './utils/lottoUtils';
import {
  Sparkles,
  Dices,
  Sliders,
  Moon,
  Calculator,
  History,
  Ticket,
  Wand2,
  HelpCircle,
  Flame,
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'physics' | 'custom' | 'dream' | 'simulation' | 'history'>('physics');

  const [currentSets, setCurrentSets] = useState<LottoSet[]>([]);
  const [historySets, setHistorySets] = useState<LottoSet[]>(() => {
    try {
      const saved = localStorage.getItem('lotto_history_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [fixedNumbers, setFixedNumbers] = useState<number[]>([]);
  const [excludedNumbers, setExcludedNumbers] = useState<number[]>([]);
  const [showInfoModal, setShowInfoModal] = useState(false);

  // Sync history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('lotto_history_v1', JSON.stringify(historySets));
    } catch {
      // ignore
    }
  }, [historySets]);

  // Initial auto draw on load if empty
  useEffect(() => {
    if (currentSets.length === 0) {
      const initial = generateMultipleSets(5, 'auto');
      setCurrentSets(initial);
      setHistorySets((prev) => [...initial, ...prev]);
    }
  }, []);

  const handleDrawComplete = (sets: LottoSet[]) => {
    setCurrentSets(sets);
    setHistorySets((prev) => [...sets, ...prev]);
  };

  const handleToggleFavorite = (id: string) => {
    soundFx.playClick();
    setHistorySets((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isFavorite: !s.isFavorite } : s))
    );
    setCurrentSets((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isFavorite: !s.isFavorite } : s))
    );
  };

  const handleDeleteSet = (id: string) => {
    soundFx.playClick();
    setCurrentSets((prev) => prev.filter((s) => s.id !== id));
  };

  const handleQuickAutoGenerate = (count: number = 5) => {
    soundFx.playPop();
    const sets = generateMultipleSets(count, 'auto', fixedNumbers, excludedNumbers);
    handleDrawComplete(sets);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-orange-500 selection:text-white relative overflow-x-hidden flex flex-col">
      {/* Background Mesh Gradients */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/25 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="fixed top-[35%] right-[5%] w-[35%] h-[35%] bg-cyan-500/15 rounded-full blur-[120px] pointer-events-none z-0" />

      {/* Top Glass Header */}
      <header className="border-b border-white/10 bg-slate-950/60 backdrop-blur-2xl sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-yellow-400 via-orange-500 to-pink-500 p-0.5 shadow-lg shadow-orange-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-orange-400 font-black text-lg">
                6/45
              </div>
            </div>

            <div>
              <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                로또 6/45 추첨기
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">
                  FROSTED PRO
                </span>
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                3D 물리 연출 • AI 꿈해몽 • 고정수/제외수 • 모의 당첨 계산기
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleQuickAutoGenerate(5)}
              className="px-4 py-2 bg-gradient-to-r from-orange-500 to-pink-600 hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] text-white font-extrabold text-xs rounded-xl transition flex items-center gap-1.5 active:scale-95"
            >
              <Wand2 className="w-3.5 h-3.5" />
              즉시 5게임 자동추첨
            </button>

            <button
              onClick={() => setShowInfoModal(true)}
              className="p-2 text-slate-300 hover:text-white rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
              title="도움말"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main App Container */}
      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8 relative z-10 flex-1 w-full">
        {/* Navigation Tabs */}
        <div className="backdrop-blur-2xl bg-white/5 border border-white/10 p-1.5 rounded-2xl flex items-center gap-1 overflow-x-auto no-scrollbar shadow-lg">
          {[
            { id: 'physics', label: '3D 추첨기', icon: Dices },
            { id: 'custom', label: '반자동 / 고정수', icon: Sliders },
            { id: 'dream', label: 'AI 꿈해몽', icon: Moon },
            { id: 'simulation', label: '당첨 시뮬레이터', icon: Calculator },
            { id: 'history', label: '히스토리 / 통계', icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  soundFx.playClick();
                  setActiveTab(tab.id as typeof activeTab);
                }}
                className={`
                  flex-1 min-w-[110px] py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap
                  ${
                    isActive
                      ? 'bg-gradient-to-r from-orange-500 to-pink-600 text-white shadow-lg shadow-orange-500/25 border border-white/20'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Panel Content */}
        <div className="transition-all duration-300">
          {activeTab === 'physics' && (
            <PhysicsMachine
              fixedNumbers={fixedNumbers}
              excludedNumbers={excludedNumbers}
              onDrawComplete={handleDrawComplete}
            />
          )}

          {activeTab === 'custom' && (
            <NumberCustomizer
              fixedNumbers={fixedNumbers}
              excludedNumbers={excludedNumbers}
              onChangeFixed={setFixedNumbers}
              onChangeExcluded={setExcludedNumbers}
              onGenerateSets={handleDrawComplete}
            />
          )}

          {activeTab === 'dream' && <DreamInterpreter onGenerateSets={handleDrawComplete} />}

          {activeTab === 'simulation' && <SimulationMode currentSets={currentSets} />}

          {activeTab === 'history' && (
            <HistoryPanel
              historySets={historySets}
              onToggleFavorite={handleToggleFavorite}
              onClearHistory={() => setHistorySets([])}
            />
          )}
        </div>

        {/* Generated Lotto Ticket Display */}
        <section className="pt-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2">
              <Ticket className="w-5 h-5 text-orange-400" /> 현재 발급된 로또 용지
            </h2>

            {currentSets.length > 0 && (
              <span className="text-xs text-slate-400 font-mono">총 {currentSets.length}게임 ({currentSets.length * 1000}원)</span>
            )}
          </div>

          <TicketView
            sets={currentSets}
            onToggleFavorite={handleToggleFavorite}
            onDeleteSet={handleDeleteSet}
            onClearAll={() => setCurrentSets([])}
          />
        </section>
      </main>

      {/* Info Modal */}
      {showInfoModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="backdrop-blur-3xl bg-slate-900/90 border border-white/15 rounded-[32px] p-6 max-w-md w-full shadow-2xl text-white space-y-4">
            <h3 className="text-lg font-bold text-orange-400 flex items-center gap-2">
              <HelpCircle className="w-5 h-5" /> 로또 6/45 추첨기 안내
            </h3>

            <div className="text-xs text-slate-300 space-y-2.5 leading-relaxed">
              <p>
                • <strong className="text-orange-400">3D 라이브 추첨기:</strong> 실제 로또 추첨기와 유사한 구슬 회전 물리학 시뮬레이션으로 1~45번을 무작위 추출합니다.
              </p>
              <p>
                • <strong className="text-orange-400">반자동 / 고정수:</strong> 포함하고 싶은 고정수(최대 5개)와 뽑지 않을 제외수를 설정해 정밀 조율합니다.
              </p>
              <p>
                • <strong className="text-orange-400">AI 꿈해몽:</strong> 어젯밤 꾼 꿈 이야기를 입력하면 Gemini AI가 기운을 분석하여 추천 조합 5개를 발행합니다.
              </p>
              <p>
                • <strong className="text-orange-400">당첨 시뮬레이터:</strong> 원하는 수량만큼 가상 구매 후 1~5등 당첨 확률과 기대 수익률(ROI)을 모의 계산합니다.
              </p>
            </div>

            <button
              onClick={() => setShowInfoModal(false)}
              className="w-full py-3 bg-gradient-to-r from-orange-500 to-pink-600 text-white font-bold rounded-xl text-xs hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] transition"
            >
              확인 및 닫기
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/5 py-6 mt-12 text-center text-xs text-slate-500 relative z-10">
        <p>© 2026 로또 6/45 추첨기. 본 서비스는 번호 생성 및 당첨 모의 계산용 엔터테인먼트 도구입니다.</p>
      </footer>
    </div>
  );
}
