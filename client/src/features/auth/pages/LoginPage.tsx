import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { getApiError } from '../../../shared/api/errors';
import { useTranslation } from '../../../shared/i18n/useTranslation';
import { Button } from '../../../shared/ui/Button';
import { Input } from '../../../shared/ui/Input';
import { AuthLayout } from '../components/AuthLayout';
import { useLogin } from '../hooks/useAuthMutations';
import { createLoginSchema, type LoginFormValues } from '../schemas';

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const login = useLogin();

  // Rebuild the schema when the language changes (for translated messages)
  const schema = useMemo(() => createLoginSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(schema) });

  const onSubmit = (values: LoginFormValues) => {
    login.mutate(values, { onSuccess: () => navigate('/') });
  };

  const serverError = login.isError
    ? (getApiError(login.error)?.message ?? t.auth.genericError)
    : undefined;

  return (
    <AuthLayout
      title={t.auth.welcomeBack}
      subtitle={t.auth.loginSubtitle}
      error={serverError}
      footer={
        <>
          {t.auth.noAccount}{' '}
          <Link
            to="/register"
            className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            {t.auth.signUp}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          label={t.auth.emailLabel}
          placeholder={t.auth.emailPlaceholder}
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          label={t.auth.passwordLabel}
          placeholder={t.auth.passwordPlaceholder}
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" className="w-full" size="lg" isLoading={login.isPending}>
          {login.isPending ? t.auth.signingIn : t.auth.signIn}
        </Button>
      </form>
    </AuthLayout>
  );
}
