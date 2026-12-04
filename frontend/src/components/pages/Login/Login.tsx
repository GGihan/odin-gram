import styles from './Login.module.css';
import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { FormErrors } from '@/components/ui/FormErrors/FormErrors';
import { FormActions } from '@/components/ui/FormActions/FormActions';
import { apiClient, ApiError } from '@/config/api';
import { handleApiFormErrors } from '@/utils/formErrors';
// import Logo from '../ui/Logo/Logo';
import AuthLayout from '@/components/layout/AuthLayout/AuthLayout';
import type { UserSummaryResponse } from '@backend/api';
import Logo from '@/components/ui/Logo/Logo';

interface LoginFormValues {
  username: string;
  password: string;
}

export default function Login() {
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginFormValues>({
    reValidateMode: 'onSubmit',
  });

  const navigate = useNavigate();
  const { login } = useAuth();

  const onSubmit: SubmitHandler<LoginFormValues> = async (formData) => {
    try {
      const response = await apiClient<UserSummaryResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      await login(response.data);
      await navigate('/', { replace: true });
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        handleApiFormErrors(error, setServerErrors);
      }
    }
  };

  return (
    <AuthLayout>
      <div className={`${styles.loginContainer} flex-column`}>
        <div className={`${styles.header} flex-row`}>
          <Logo size="l" />
        </div>
        <h1 className={styles.title}>Login</h1>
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
              placeholder="Enter password"
            />
          </div>
          <FormActions submitText="Login" isSubmitting={isSubmitting} />
        </form>
        <div className={`${styles.authFooter} flex-row`}>
          <p className={styles.prompt}>Don't have an account?</p>
          <Link to="/register" className={styles.actionLink}>
            Register here
          </Link>
        </div>
        <hr></hr>
      </div>
    </AuthLayout>
  );
}
