'use client';

import React from 'react';

export interface LoadingButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  isLoading?: boolean;
  isSuccess?: boolean;
  loadingText?: string;
  successText?: string;
  variant?: 'primary' | 'secondary' | 'gold' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  rounded?: 'xl' | 'full';
  fullWidth?: boolean;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<
  NonNullable<LoadingButtonProps['variant']>,
  string
> = {
  primary:
    'border-mmt-green bg-mmt-green text-white shadow-sm hover:border-mmt-gold/75 hover:bg-mmt-forest hover:shadow-md focus-visible:outline-mmt-green',
  secondary:
    'border-mmt-green/40 bg-white text-mmt-green shadow-sm hover:border-mmt-gold hover:bg-mmt-tint/55 hover:shadow-sm focus-visible:outline-mmt-green',
  gold:
    'border-mmt-gold bg-mmt-gold text-mmt-black shadow-sm hover:bg-mmt-gold-soft hover:shadow-md focus-visible:outline-mmt-gold',
  ghost:
    'border-slate-200 bg-slate-50 text-mmt-black hover:border-mmt-green hover:text-mmt-green focus-visible:outline-mmt-green',
};

const SUCCESS_VARIANT_CLASSES: Record<
  NonNullable<LoadingButtonProps['variant']>,
  string
> = {
  primary: 'border-mmt-forest bg-mmt-forest text-white shadow-sm',
  secondary: 'border-mmt-green bg-mmt-tint text-mmt-green shadow-sm',
  gold: 'border-mmt-green bg-mmt-green text-white shadow-sm',
  ghost: 'border-mmt-green/40 bg-mmt-tint text-mmt-green shadow-sm',
};

const SIZE_CLASSES: Record<NonNullable<LoadingButtonProps['size']>, string> = {
  sm: 'min-h-[40px] px-4 py-2 text-xs sm:text-sm',
  md: 'min-h-[46px] px-5 py-2.5 text-sm',
  lg: 'min-h-[48px] px-6 py-3 text-sm sm:text-base',
};

export function LoadingButton({
  isLoading = false,
  isSuccess = false,
  loadingText = 'Processing...',
  successText,
  disabled = false,
  variant = 'primary',
  size = 'md',
  rounded = 'full',
  fullWidth = false,
  type = 'button',
  className = '',
  onClick,
  children,
  ...rest
}: LoadingButtonProps) {
  const isBlocked = Boolean(disabled || isLoading);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isBlocked) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };

  const spinnerArcColor =
    variant === 'primary'
      ? '#E9C46A'
      : variant === 'gold'
        ? '#064B35'
        : '#064B35';

  const spinnerTrackColor =
    variant === 'primary'
      ? 'rgba(255, 255, 255, 0.25)'
      : 'rgba(6, 75, 53, 0.18)';

  return (
    <button
      type={type}
      disabled={isBlocked}
      aria-busy={isLoading || undefined}
      onClick={handleClick}
      className={[
        'group relative inline-flex select-none items-center justify-center gap-2 overflow-hidden border font-semibold transition-all duration-200 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none',
        rounded === 'full' ? 'rounded-full' : 'rounded-xl',
        SIZE_CLASSES[size],
        fullWidth ? 'w-full' : '',
        isSuccess
          ? SUCCESS_VARIANT_CLASSES[variant]
          : VARIANT_CLASSES[variant],
        isLoading
          ? 'cursor-wait opacity-95'
          : isBlocked
            ? 'cursor-not-allowed opacity-55'
            : 'active:scale-[0.98] motion-reduce:active:scale-100',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {isLoading ? (
        <span className="inline-flex items-center justify-center gap-2 whitespace-nowrap">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="mmt-spinner-svg h-4 w-4 shrink-0"
            fill="none"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke={spinnerTrackColor}
              strokeWidth="2.75"
            />
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke={spinnerArcColor}
              strokeWidth="2.75"
              strokeLinecap="round"
              className="mmt-spinner-arc"
            />
          </svg>
          <span>{loadingText}</span>
        </span>
      ) : isSuccess && successText ? (
        <span className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="h-4 w-4 shrink-0"
            fill="none"
          >
            <path
              d="M4.5 10.5L8.2 14.2L15.8 6.5"
              stroke={variant === 'primary' ? '#E9C46A' : '#064B35'}
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mmt-check-path"
            />
          </svg>
          <span>{successText}</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
}
