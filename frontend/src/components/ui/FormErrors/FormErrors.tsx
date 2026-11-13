import styles from './FormErrors.module.css';

interface FormErrorsProps {
  errors: string[];
  className?: string;
}

export const FormErrors = ({ errors, className = '' }: FormErrorsProps) => {
  // Extract all non-empty message strings dynamically
  if (errors.length === 0) return null;

  return (
    <div className={className}>
      <ul className={`${styles.errorList} flex-column`}>
        {errors.map((message) => (
          <li key={message} className="error-box">
            {message}
          </li>
        ))}
      </ul>
    </div>
  );
};
