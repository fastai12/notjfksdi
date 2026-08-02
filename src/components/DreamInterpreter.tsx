import React, { useState } from 'react';
import { LottoSet, DreamAiResult } from '../types';
import { LottoBall } from './LottoBall';
import { soundFx } from '../utils/lottoUtils';
import { Sparkles, Moon, Wand2, Loader2, RefreshCw, BookmarkCheck } from 'lucide-react';

interface DreamInterpreterProps {
  onGenerateSets: (sets: LottoSet[]) => void;
}

const DREAM_PRESETS = [
  '🐷 뚱뚱한 분홍 돼지가 집안으로 들어왔어요',
  '👵 조상님이 미소를 지으며 번호를 적어주셨어요',
  '🔥 집 전체가 붉은 불길로 화활 타올랐어요',
  '🌊 깨끗하고 넓은 바다에서 시원하게 수영했어요',
  '🐉 하늘에서 커다란 황금 용이 내려왔어요',
  '💰 하늘에서 수많은 금화와 돈다발이 쏟아졌어요',
];

export const DreamInterpreter: React.FC<DreamInterpreterProps> = ({ onGenerateSets }) => {
  const [dreamText, setDreamText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DreamAiResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAnalyze = async (textToUse?: string) => {
    const query = textToUse || dreamText;
    if (!query.trim()) {
      setErrorMsg('꿈 내용이나 키워드를 작성해 주세요.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    soundFx.playClick();

    try {
      const res = await fetch('/api/ai/dream-lotto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dreamText: query }),
      });

      if (!res.ok) {
        throw new Error('꿈해몽 번호 추출에 실패했습니다.');
      }

      const data: DreamAiResult = await res.json();
      setResult(data);
      soundFx.playFanfare();
    } catch (err: unknown) {
      setErrorMsg('분석 도중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyToTicket = () => {
    if (!result) return;
    const now = Date.now();
    const newSets: LottoSet[] = result.sets.map((item, idx) => ({
      id: `dream-${now}-${idx}`,
      label: item.label.split(' ')[0] || `꿈${idx + 1}`,
      numbers: item.numbers.sort((a, b) => a - b),
      timestamp: now,
      method: 'dream',
    }));

    onGenerateSets(newSets);
    soundFx.playPop();
  };

  return (
    <div className="backdrop-blur-3xl bg-white/5 border border-white/10 rounded-[32px] p-6 shadow-2xl relative overflow-hidden text-white">
      {/* Decorative top badge */}
      <div className="flex items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-extrabold text-orange-400 flex items-center gap-2">
            <Moon className="w-5 h-5 text-orange-400" /> AI 꿈 해몽 로또 추천
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            어젯밤 꾼 꿈의 상징과 재물운 기운을 분석하여 맞춤형 행운 번호를 추출합니다.
          </p>
        </div>

        <span className="px-3 py-1 bg-white/10 text-orange-400 border border-white/15 rounded-full text-xs font-bold flex items-center gap-1 backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5" /> AI Gemini 연동
        </span>
      </div>

      {/* Input Form */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-200 mb-1.5">
            어떤 꿈을 꾸셨나요? (꿈 내용 또는 인상적인 사물)
          </label>
          <textarea
            value={dreamText}
            onChange={(e) => setDreamText(e.target.value)}
            placeholder="예: 돼지가 안기는 꿈을 꿨어요. 할머니가 밝게 웃으셨어요."
            className="w-full h-24 p-3.5 bg-white/5 border border-white/10 rounded-2xl text-sm text-white placeholder-slate-500 focus:bg-white/10 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition outline-none resize-none backdrop-blur-md"
          />
        </div>

        {/* Preset Quick Chips */}
        <div>
          <span className="text-[11px] font-bold text-slate-400 block mb-2">자주 꾸는 길몽 추천 클릭:</span>
          <div className="flex flex-wrap gap-2">
            {DREAM_PRESETS.map((preset, i) => (
              <button
                key={i}
                onClick={() => {
                  setDreamText(preset);
                  handleAnalyze(preset);
                }}
                className="text-xs px-3 py-1.5 bg-white/5 hover:bg-white/15 hover:text-white border border-white/10 rounded-xl text-slate-300 transition backdrop-blur-md"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && <p className="text-xs text-rose-400 font-bold">{errorMsg}</p>}

        <button
          onClick={() => handleAnalyze()}
          disabled={loading}
          className="w-full py-3.5 bg-gradient-to-r from-orange-500 via-pink-500 to-purple-600 text-white font-black text-sm rounded-2xl shadow-lg hover:shadow-[0_0_25px_rgba(249,115,22,0.4)] transition flex items-center justify-center gap-2 disabled:opacity-50 border border-white/20"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> 꿈의 기운을 분석하는 중...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" /> 꿈 해몽 및 5개 조합 추출하기
            </>
          )}
        </button>
      </div>

      {/* AI Analysis Result Display */}
      {result && (
        <div className="mt-8 border-t border-white/10 pt-6 space-y-6">
          {/* Summary Box */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/15 rounded-2xl p-4 space-y-2">
            <h3 className="text-sm font-bold text-orange-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-orange-400" /> 꿈 해몽 요약
            </h3>
            <p className="text-xs text-slate-200 leading-relaxed font-medium">{result.summary}</p>

            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
              <span className="px-2.5 py-1 bg-white/10 text-orange-300 font-bold rounded-lg border border-white/15">
                🎨 행운의 색상: {result.luckyColor}
              </span>

              {result.luckyElements?.map((elem, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 bg-white/5 text-slate-300 text-[11px] font-semibold rounded-md border border-white/10"
                >
                  #{elem}
                </span>
              ))}
            </div>
          </div>

          {/* AI Recommended 5 Sets */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-200">추천된 5개 로또 조합</h4>
              <button
                onClick={handleApplyToTicket}
                className="text-xs px-3.5 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-bold rounded-xl shadow transition flex items-center gap-1.5"
              >
                <BookmarkCheck className="w-3.5 h-3.5" /> 용지에 전체 반영
              </button>
            </div>

            <div className="space-y-2.5">
              {result.sets.map((item, idx) => (
                <div
                  key={idx}
                  className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <span className="text-xs font-black text-orange-400 block">{item.label}</span>
                    <span className="text-[11px] text-slate-400">{item.reason}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {item.numbers.map((num) => (
                      <LottoBall key={`${idx}-${num}`} number={num} size="sm" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
