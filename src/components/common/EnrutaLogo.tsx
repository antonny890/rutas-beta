import React from 'react';

interface EnrutaLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  variant?: 'full' | 'icon-only' | 'horizontal';
  className?: string;
}

export const EnrutaLogo: React.FC<EnrutaLogoProps> = ({
  size = 'md',
  showTagline = true,
  variant = 'horizontal',
  className = '',
}) => {
  const iconDimensions = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  }[size];

  const titleSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl',
  }[size];

  const taglineSizes = {
    sm: 'text-[10px]',
    md: 'text-[11px]',
    lg: 'text-xs',
    xl: 'text-sm',
  }[size];

  return (
    <div
      className={`inline-flex items-center shrink-0 ${
        variant === 'full' ? 'flex-col text-center' : 'flex-row text-left'
      } gap-2 select-none ${className}`}
    >
      <div className={`relative ${iconDimensions} shrink-0`}>
        <img
          src="/logo.svg"
          alt="ENRUTA Logo"
          className="w-full h-full object-contain transition-transform duration-200 hover:scale-105"
        />
      </div>

      {variant !== 'icon-only' && (
        <div className="flex flex-col leading-none min-w-0">
          <span
            className={`font-extrabold tracking-tight text-slate-900 whitespace-nowrap ${titleSizes}`}
            style={{ letterSpacing: '-0.03em' }}
          >
            en<span className="text-emerald-600">ruta</span>
          </span>
          {showTagline && (
            <span
              className={`font-medium text-slate-500 tracking-normal mt-1 whitespace-nowrap ${taglineSizes}`}
            >
              Tu Ruta, Tu Costo Justo
            </span>
          )}
        </div>
      )}
    </div>
  );
};
