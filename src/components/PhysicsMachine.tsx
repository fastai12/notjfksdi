import React, { useEffect, useRef, useState, useCallback } from 'react';
import { LottoBall } from './LottoBall';
import { generateLottoNumbers, soundFx, getBallCategory } from '../utils/lottoUtils';
import { LottoSet } from '../types';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Volume2, VolumeX, Sparkles, FastForward } from 'lucide-react';

interface PhysicsMachineProps {
  fixedNumbers: number[];
  excludedNumbers: number[];
  onDrawComplete: (sets: LottoSet[]) => void;
}

interface Ball2D {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
}

const BALL_COLORS: Record<string, string> = {
  yellow: '#fbc02d',
  blue: '#1e88e5',
  red: '#e53935',
  gray: '#757575',
  green: '#43a047',
};

export const PhysicsMachine: React.FC<PhysicsMachineProps> = ({
  fixedNumbers,
  excludedNumbers,
  onDrawComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [extractedMain, setExtractedMain] = useState<number[]>([]);
  const [extractedBonus, setExtractedBonus] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [drawSpeed, setDrawSpeed] = useState<'normal' | 'fast' | 'instant'>('normal');
  const [drawLinesCount, setDrawLinesCount] = useState<number>(5);

  const ballsRef = useRef<Ball2D[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const isBouncingFastRef = useRef(false);

  // Initialize 45 bouncing balls inside drum canvas
  const initBalls = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const drumRadius = width * 0.42;

    const newBalls: Ball2D[] = [];
    for (let i = 1; i <= 45; i++) {
      const category = getBallCategory(i);
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * (drumRadius - 20);
      newBalls.push({
        id: i,
        x: centerX + Math.cos(angle) * r,
        y: centerY + Math.sin(angle) * r,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        radius: 11,
        color: BALL_COLORS[category],
      });
    }
    ballsRef.current = newBalls;
  }, []);

  // Canvas animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let running = true;

    const render = () => {
      if (!running) return;

      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;
      const drumRadius = width * 0.42;

      ctx.clearRect(0, 0, width, height);

      // Draw Glass Drum Body
      const gradient = ctx.createRadialGradient(
        centerX - drumRadius * 0.3,
        centerY - drumRadius * 0.3,
        drumRadius * 0.1,
        centerX,
        centerY,
        drumRadius
      );
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
      gradient.addColorStop(0.7, 'rgba(200, 230, 255, 0.08)');
      gradient.addColorStop(1, 'rgba(100, 150, 255, 0.22)');

      ctx.beginPath();
      ctx.arc(centerX, centerY, drumRadius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.stroke();

      // Inner glowing ring
      ctx.beginPath();
      ctx.arc(centerX, centerY, drumRadius - 2, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.4)';
      ctx.stroke();

      // Update and draw balls inside drum
      const speedMultiplier = isBouncingFastRef.current ? 2.5 : 1.0;

      ballsRef.current.forEach((ball) => {
        // Apply wind/turbulence when extracting
        if (isBouncingFastRef.current) {
          ball.vx += (Math.random() - 0.5) * 2;
          ball.vy += (Math.random() - 0.5) * 2;
        }

        ball.x += ball.vx * speedMultiplier;
        ball.y += ball.vy * speedMultiplier;

        // Keep ball inside circle
        const dx = ball.x - centerX;
        const dy = ball.y - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = drumRadius - ball.radius - 2;

        if (dist > maxDist) {
          const angle = Math.atan2(dy, dx);
          ball.x = centerX + Math.cos(angle) * maxDist;
          ball.y = centerY + Math.sin(angle) * maxDist;

          // Reflect velocity
          const nx = dx / dist;
          const ny = dy / dist;
          const dot = ball.vx * nx + ball.vy * ny;
          ball.vx = (ball.vx - 2 * dot * nx) * 0.88;
          ball.vy = (ball.vy - 2 * dot * ny) * 0.88;
        }

        // Draw ball
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fillStyle = ball.color;
        ctx.fill();

        // Ball shine
        ctx.beginPath();
        ctx.arc(ball.x - ball.radius * 0.3, ball.y - ball.radius * 0.3, ball.radius * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fill();

        // Ball number
        ctx.fillStyle = ball.color === '#fbc02d' ? '#3e2723' : '#ffffff';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ball.id.toString(), ball.x, ball.y);
      });

      animFrameRef.current = requestAnimationFrame(render);
    };

    initBalls();
    render();

    return () => {
      running = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [initBalls]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundFx.setEnabled(next);
  };

  // Start animated draw
  const handleStartDraw = async () => {
    if (isDrawing) return;

    setIsDrawing(true);
    setExtractedMain([]);
    setExtractedBonus(null);
    isBouncingFastRef.current = true;

    // Generate sets to draw
    const generatedSets: LottoSet[] = [];
    const labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
    const now = Date.now();

    for (let i = 0; i < drawLinesCount; i++) {
      const { mainNumbers, bonusNumber } = generateLottoNumbers(fixedNumbers, excludedNumbers);
      generatedSets.push({
        id: `physics-${now}-${i}`,
        label: labels[i] || `${i + 1}`,
        numbers: mainNumbers,
        bonusNumber,
        timestamp: now,
        method: 'physics',
      });
    }

    const firstSet = generatedSets[0];

    if (drawSpeed === 'instant') {
      setExtractedMain(firstSet.numbers);
      setExtractedBonus(firstSet.bonusNumber!);
      isBouncingFastRef.current = false;
      setIsDrawing(false);
      soundFx.playFanfare();
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      onDrawComplete(generatedSets);
      return;
    }

    const delay = drawSpeed === 'fast' ? 350 : 800;

    // Extract main 6 numbers one by one for line A display
    const currentExtracted: number[] = [];
    for (let i = 0; i < 6; i++) {
      await new Promise((res) => setTimeout(res, delay));
      const targetNum = firstSet.numbers[i];
      currentExtracted.push(targetNum);
      setExtractedMain([...currentExtracted]);
      soundFx.playPop();

      // Temporarily remove extracted ball from canvas view to mimic physical extraction
      ballsRef.current = ballsRef.current.filter((b) => b.id !== targetNum);
    }

    // Extract bonus ball
    await new Promise((res) => setTimeout(res, delay));
    setExtractedBonus(firstSet.bonusNumber!);
    soundFx.playPop();
    ballsRef.current = ballsRef.current.filter((b) => b.id !== firstSet.bonusNumber);

    await new Promise((res) => setTimeout(res, 400));
    isBouncingFastRef.current = false;
    setIsDrawing(false);
    soundFx.playFanfare();

    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.6 },
    });

    onDrawComplete(generatedSets);
  };

  const handleReset = () => {
    setIsDrawing(false);
    setExtractedMain([]);
    setExtractedBonus(null);
    isBouncingFastRef.current = false;
    initBalls();
    soundFx.playClick();
  };

  return (
    <div className="backdrop-blur-3xl bg-white/5 border border-white/10 rounded-[32px] p-6 shadow-2xl text-white relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute -top-24 -left-24 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-orange-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 relative z-10">
        <div>
          <h2 className="text-xl font-extrabold flex items-center gap-2 text-orange-400">
            <Sparkles className="w-5 h-5 text-orange-400" /> 3D 라이브 추첨 머신
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">실시간 구슬 물리학 시뮬레이션 및 연출</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className={`p-2 rounded-xl border backdrop-blur-md transition ${
              soundEnabled
                ? 'bg-white/10 border-white/20 text-orange-400'
                : 'bg-white/5 border-white/10 text-slate-500'
            }`}
            title="음향 효과"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Speed selector */}
          <div className="bg-slate-950/60 border border-white/10 rounded-xl p-1 flex items-center text-xs backdrop-blur-md">
            <button
              onClick={() => setDrawSpeed('normal')}
              className={`px-2.5 py-1 rounded-lg font-bold transition ${
                drawSpeed === 'normal' ? 'bg-gradient-to-r from-orange-500 to-pink-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              리얼 1x
            </button>
            <button
              onClick={() => setDrawSpeed('fast')}
              className={`px-2.5 py-1 rounded-lg font-bold transition ${
                drawSpeed === 'fast' ? 'bg-gradient-to-r from-orange-500 to-pink-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              빠름 2x
            </button>
            <button
              onClick={() => setDrawSpeed('instant')}
              className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                drawSpeed === 'instant' ? 'bg-gradient-to-r from-orange-500 to-pink-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <FastForward className="w-3 h-3" /> 즉시
            </button>
          </div>
        </div>
      </div>

      {/* Main Drum Stage */}
      <div className="flex flex-col md:flex-row items-center justify-center gap-8 my-4 relative z-10">
        {/* Canvas Sphere Machine */}
        <div className="relative flex flex-col items-center">
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
            {/* Outer Machine Ring Glow */}
            <div className="absolute inset-0 rounded-full border-4 border-white/20 shadow-[0_0_30px_rgba(249,115,22,0.25)] pointer-events-none" />

            <canvas ref={canvasRef} width={280} height={280} className="w-full h-full rounded-full" />

            {/* Stand/Chute Graphic */}
            <div className="absolute -bottom-6 w-32 h-8 bg-slate-900/90 rounded-b-2xl border border-white/10 shadow-inner flex items-center justify-center backdrop-blur-md">
              <span className="text-[10px] font-black tracking-widest text-orange-400 uppercase">
                LOTTO 6/45
              </span>
            </div>
          </div>
        </div>

        {/* Live Extraction Results Chute Display */}
        <div className="flex-1 w-full max-w-md backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-5 shadow-xl">
          <div className="text-xs font-semibold text-slate-300 mb-3 flex items-center justify-between">
            <span>실시간 추출 번호</span>
            <span className="text-orange-400 font-mono text-[11px] font-bold">
              {isDrawing ? '추첨 진행 중...' : extractedMain.length === 6 ? '추첨 완료!' : '대기 중'}
            </span>
          </div>

          <div className="min-h-[72px] flex items-center justify-center gap-2 sm:gap-3 flex-wrap bg-slate-950/40 p-4 rounded-xl border border-white/5">
            {extractedMain.length === 0 && !extractedBonus ? (
              <p className="text-xs text-slate-400 text-center py-2">
                [추첨 시작] 버튼을 눌러 번호를 뽑으세요.
              </p>
            ) : (
              <>
                {extractedMain.map((num, i) => (
                  <LottoBall key={`main-${num}-${i}`} number={num} size="lg" animated={i === extractedMain.length - 1 && isDrawing} />
                ))}

                {extractedBonus && (
                  <>
                    <span className="text-slate-400 font-bold text-lg px-1">+</span>
                    <LottoBall number={extractedBonus} size="lg" isBonus />
                  </>
                )}
              </>
            )}
          </div>

          {/* Quick Line Count Selection */}
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="text-slate-400">발급 조합 수:</span>
            <div className="flex gap-1">
              {[1, 3, 5, 10].map((count) => (
                <button
                  key={count}
                  disabled={isDrawing}
                  onClick={() => setDrawLinesCount(count)}
                  className={`px-2.5 py-1 rounded-lg font-bold transition ${
                    drawLinesCount === count
                      ? 'bg-gradient-to-r from-orange-500 to-pink-600 text-white shadow'
                      : 'bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {count}게임
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center justify-center gap-4 mt-6 relative z-10">
        <button
          onClick={handleStartDraw}
          disabled={isDrawing}
          className={`
            px-8 py-3.5 rounded-2xl font-black text-base shadow-lg flex items-center gap-2.5 transition transform active:scale-95
            ${
              isDrawing
                ? 'bg-white/10 text-slate-500 cursor-not-allowed border border-white/5'
                : 'bg-gradient-to-r from-orange-500 via-pink-500 to-purple-600 text-white hover:shadow-[0_0_25px_rgba(249,115,22,0.4)] border border-white/20'
            }
          `}
        >
          <Play className="w-5 h-5 fill-current" />
          {isDrawing ? '구슬 추출 중...' : `${drawLinesCount}게임 추첨 시작`}
        </button>

        <button
          onClick={handleReset}
          disabled={isDrawing}
          className="p-3.5 bg-white/5 hover:bg-white/10 text-slate-200 rounded-2xl border border-white/10 transition active:scale-95 disabled:opacity-50"
          title="재설정"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
