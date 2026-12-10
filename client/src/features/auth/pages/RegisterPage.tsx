import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { getApiError, getFieldErrors } from '../../../shared/api/errors';
import { useTranslation } from '../../../shared/i18n/useTranslation';
import { Button } from '../../../shared/ui/Button';
import { Input } from '../../../shared/ui/Input';
import { AuthLayout } from '../components/AuthLayout';
import { useRegister } from '../hooks/useAuthMutations';
import { createRegisterSchema, type RegisterFormValues } from '../schemas';

export function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const registerUser = useRegister();

  const schema = useMemo(() => createRegisterSchema(t), [t]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(schema) });

  const onSubmit = (values: RegisterFormValues) => {
    registerUser.mutate(values, {
      onSuccess: () => navigate('/'),
      onError: (error) => {
        // Show server validation errors under each field
        const fieldErrors = getFieldErrors(error);
        for (const [field, message] of Object.entries(fieldErrors)) {
          setError(field as keyof RegisterFormValues, { message });
        }
      },
    });
  };

  const serverError = registerUser.isError
    ? (getApiError(registerUser.error)?.message ?? t.auth.genericError)
    : undefined;

  return (
    <AuthLayout
      title={t.auth.createAccount}
      subtitle={t.auth.registerSubtitle}
      error={serverError}
      footer={
        <>
          {t.auth.hasAccount}{' '}
          <Link
            to="/login"
            className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            {t.auth.signIn}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          id="name"
          autoComplete="name"
          label={t.auth.nameLabel}
          placeholder={t.auth.namePlaceholder}
          error={errors.name?.message}
          {...register('name')}
        />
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
          autoComplete="new-password"
          label={t.auth.passwordLabel}
          placeholder={t.auth.passwordPlaceholder}
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" className="w-full" size="lg" isLoading={registerUser.isPending}>
          {registerUser.isPending ? t.auth.signingUp : t.auth.signUp}
        </Button>
      </form>
    </AuthLayout>
  );
}
