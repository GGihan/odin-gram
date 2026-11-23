import styles from './FormActions.module.css';
import Button from '../Button/Button';

interface FormActionsProps {
  submitText: string;
  isSubmitting: boolean;
  disabled?: boolean;
}

export const FormActions = ({
  submitText,
  isSubmitting,
  disabled = false,
}: FormActionsProps) => {
  return (
    <div className={`${styles.formActions} flex-row`}>
      <Button
        className={styles.submitButton}
        type="submit"
        isLoading={isSubmitting}
        disabled={disabled}
      >
        {submitText}
      </Button>
    </div>
  );
};
