import styles from './FormActions.module.css';
import Button from '../Button/Button';

interface FormActionsProps {
  submitClassName?: string;
  submitText: string;
  isSubmitting: boolean;
  disabled?: boolean;
}

export const FormActions = ({
  submitClassName,
  submitText,
  isSubmitting,
  disabled = false,
}: FormActionsProps) => {
  return (
    <div className={`${styles.formActions} flex-row`}>
      <Button
        className={`${styles.submitButton}  ${submitClassName ?? ''} `}
        type="submit"
        isLoading={isSubmitting}
        disabled={disabled}
      >
        {submitText}
      </Button>
    </div>
  );
};
