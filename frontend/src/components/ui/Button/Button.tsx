import type { ComponentPropsWithoutRef } from 'react';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import styles from './Button.module.css';

type ButtonDirection = 'row' | 'row-reverse' | 'column';

export interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  isLoading?: boolean;
  direction?: ButtonDirection;
}

const directionClassMap: Record<ButtonDirection, string> = {
  row: styles.row,
  'row-reverse': styles.rowReverse,
  column: styles.column,
};

export default function Button({
  className = '',
  type = 'button',
  isLoading = false,
  disabled = false,
  direction = 'row',
  children,
  ...props
}: ButtonProps) {
  const combinedClassName = `${styles.button} ${className}`.trim();
  const slotClassName = `${styles.contentSlot} ${directionClassMap[direction]}`;

  return (
    <button
      {...props}
      className={combinedClassName}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
    >
      {isLoading && (
        <span className={styles.spinnerSlot} aria-hidden="true">
          <LoadingSpinner size="1em" />
        </span>
      )}

      <span
        className={slotClassName}
        style={{ visibility: isLoading ? 'hidden' : 'visible' }}
      >
        {children}
      </span>
    </button>
  );
}
