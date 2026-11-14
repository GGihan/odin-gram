import type { ComponentPropsWithoutRef } from 'react';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import styles from './Button.module.css';

export interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  isLoading?: boolean;
}

export default function Button({
  className = '',
  type = 'button',
  isLoading = false,
  disabled = false,
  children,
  ...props
}: ButtonProps) {
  const combinedClassName = `${styles.button} ${className}`.trim();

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
        className={styles.contentSlot}
        style={{ visibility: isLoading ? 'hidden' : 'visible' }}
      >
        {children}
      </span>
    </button>
  );
}
