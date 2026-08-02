import React from 'react';
import { getBallColorClasses } from '../utils/lottoUtils';

interface LottoBallProps {
  number: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isBonus?: boolean;
  animated?: boolean;
  onClick?: () => void;
  className?: string;
}

export const LottoBall: React.FC<LottoBallProps> = ({
  number,
  size = 'md',
  isBonus = false,
  animated = false,
  onClick,
  className = '',
}) => {
  const style = getBallColorClasses(number);

  const sizeClasses = {
    sm: 'w-7 h-7 text-xs border',
    md: 'w-10 h-10 text-sm border-2',
    lg: 'w-12 h-12 text-base border-2',
    xl: 'w-16 h-16 text-xl border-2 shadow-lg',
  }[size];

  return (
    <div className="relative inline-flex items-center justify-center group select-none">
      <div
        onClick={onClick}
        className={`
          relative flex items-center justify-center rounded-full
          bg-gradient-to-br ${style.gradient} ${style.text} ${style.border} ${style.glow}
          ${sizeClasses}
          shadow-md transform transition-all duration-300
          ${animated ? 'animate-bounce' : ''}
          ${onClick ? 'cursor-pointer hover:scale-110 active:scale-95' : ''}
          ${className}
        `}
        style={{
          boxShadow: 'inset -2px -3px 6px rgba(0,0,0,0.3), inset 2px 2px 5px rgba(255,255,255,0.7)',
        }}
      >
        {/* Top reflection highlight for 3D sphere look */}
        <span className="absolute top-1/6 left-1/4 w-1/3 h-1/4 bg-white/40 rounded-full blur-[1px] pointer-events-none" />

        {/* Ball Number */}
        <span className="relative z-10 drop-shadow-sm font-black tracking-tighter">
          {number < 10 ? `0${number}` : number}
        </span>
      </div>

      {isBonus && (
        <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 font-black text-[9px] px-1 py-0.5 rounded-full border border-white shadow-sm">
          +보너스
        </span>
      )}
    </div>
  );
};
