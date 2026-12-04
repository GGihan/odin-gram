import styles from './Register.module.css';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { apiClient, ApiError } from '@/config/api.js';
import { handleApiFormErrors } from '@/utils/formErrors.js';
import { useState } from 'react';
import AuthLayout from '@/components/layout/AuthLayout/AuthLayout';
import { FormErrors } from '@/components/ui/FormErrors/FormErrors';
import { FormActions } from '@/components/ui/FormActions/FormActions';
import Logo from '@/components/ui/Logo/Logo';
// import Logo from "../ui/Logo/Logo";

interface RegisterFormValues {
  username: string;
  password: string;
  passwordConfirm: string;
}

export default function Register() {
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RegisterFormValues>({
    reValidateMode: 'onSubmit',
  });

  const navigate = useNavigate();

  const onSubmit: SubmitHandler<RegisterFormValues> = async (formData) => {
    try {
      await apiClient('/auth/register', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      await navigate('/login', { replace: true });
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        handleApiFormErrors(error, setServerErrors);
      }
    }
  };

  return (
    <AuthLayout
      title="Create account"
      subtitle="Join the community and get connected!"
    >
      <div className={`${styles.registerContainer} flex-column`}>
        <div className={`${styles.header} flex-row`}>
          <Logo size="l" />
        </div>
        <h1 className={styles.title}>Register</h1>
        <FormErrors errors={serverErrors} />
        <form
          onSubmit={handleSubmit(onSubmit)}
          className={`${styles.form} flex-column`}
        >
          <div className={styles.formGroup}>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              {...register('username')}
              placeholder="Username"
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              {...register('password')}
              placeholder="Choose password"
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="passwordConfirm">Confirm password</label>
            <input
              id="passwordConfirm"
              type="password"
              {...register('passwordConfirm')}
              placeholder="Confirm password"
            />
          </div>

          <FormActions submitText="Register" isSubmitting={isSubmitting} />
        </form>
        <div className={`${styles.authFooter} flex-row`}>
          <p className={styles.prompt}>Already have an account?</p>
          <Link to="/login" className={styles.actionLink}>
            Login here
          </Link>
        </div>
        <hr></hr>
      </div>
    </AuthLayout>
  );
}
