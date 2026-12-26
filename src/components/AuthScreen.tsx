import React, { useState } from 'react';
import { Language, ScreenId } from '../types/app';
import { MaterialIcon } from './MaterialIcon';

interface AuthScreenProps {
  mode: 'login' | 'register';
  language: Language;
  onSwitchMode: (mode: 'login' | 'register') => void;
  onNavigate: (screen: ScreenId) => void;
  onAuthSuccess: (name?: string, email?: string) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  mode,
  language,
  onSwitchMode,
  onNavigate,
  onAuthSuccess,
}) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);

  const isLogin = mode === 'login';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg(
        language === 'pt'
          ? 'Informe um e-mail válido para continuar.'
          : 'Please enter a valid email address.'
      );
      return;
    }
    if (password.length < 6) {
      setErrorMsg(
        language === 'pt'
          ? 'A senha precisa ter pelo menos 6 caracteres.'
          : 'Password must be at least 6 characters.'
      );
      return;
    }
    if (!isLogin && !username.trim()) {
      setErrorMsg(
        language === 'pt'
          ? 'Escolha um nome de usuário.'
          : 'Please choose a username.'
      );
      return;
    }
    onAuthSuccess(username.trim() || undefined, email.trim());
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center relative overflow-hidden p-6">
      {/* Organic Pastel Background Blobs */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 w-96 h-96 bg-primary-fixed/60 rounded-full blur-3xl" />
        <div className="absolute top-1/4 -right-28 w-[28rem] h-[28rem] bg-secondary-fixed/50 rounded-full blur-3xl" />
        <div className="absolute -bottom-36 left-1/3 w-[30rem] h-[30rem] bg-tertiary-fixed/40 rounded-full blur-3xl" />
      </div>

      {/* Back to Landing */}
      <button
        type="button"
        onClick={() => onNavigate('landing')}
        className="fixed top-6 left-6 z-20 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-lowest/90 text-on-surface-variant hover:text-primary text-sm font-semibold ambient-shadow ghost-border transition-colors cursor-pointer"
      >
        <MaterialIcon name="arrow_back" size={18} />
        <span>{language === 'pt' ? 'Início' : 'Home'}</span>
      </button>

      <main className="relative z-10 w-full max-w-[460px]">
        <div className="bg-surface-container-lowest rounded-[2rem] p-8 sm:p-10 ambient-shadow border border-primary/10">
          {/* Brand Logo */}
          <div className="flex flex-col items-center text-center mb-7">
            <div className="w-14 h-14 rounded-2xl bg-primary-fixed flex items-center justify-center mb-4 shadow-sm text-primary">
              <MaterialIcon name="view_in_ar" filled size={30} />
            </div>
            <span className="font-display text-sm font-extrabold text-primary tracking-tight">
              Star Building Assistant
            </span>
          </div>

          {/* Heading */}
          <div className="text-center mb-7">
            <h1 className="font-display text-3xl font-bold text-on-surface mb-2">
              {isLogin
                ? language === 'pt'
                  ? 'Bem-vindo de volta'
                  : 'Welcome back'
                : language === 'pt'
                  ? 'Comece a construir hoje'
                  : 'Start building today'}
            </h1>
            <p className="text-sm text-on-surface-variant">
              {isLogin
                ? language === 'pt'
                  ? 'Entre para continuar seus projetos em 3D passo a passo.'
                  : 'Sign in to continue your step-by-step 3D builds.'
                : language === 'pt'
                  ? 'Crie sua conta gratuita para salvar projetos e explorar esquemas 3D.'
                  : 'Create your free account to save projects and explore 3D blueprints.'}
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 rounded-2xl bg-error-container text-on-error-container text-xs font-semibold flex items-center gap-2"
            >
              <MaterialIcon name="error" size={18} />
              <span>{errorMsg}</span>
            </div>
          )}

          {forgotNotice && (
            <div className="mb-5 px-4 py-3 rounded-2xl bg-primary-fixed/60 text-on-primary-fixed text-xs font-semibold flex items-center gap-2">
              <MaterialIcon name="mark_email_read" size={18} />
              <span>
                {language === 'pt'
                  ? 'Link de redefinição enviado se o e-mail estiver cadastrado.'
                  : 'Password reset instructions sent if this email is registered.'}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {!isLogin && (
              <div>
                <label
                  htmlFor="auth-username"
                  className="block text-sm font-semibold text-on-surface mb-1.5 ml-1"
                >
                  {language === 'pt' ? 'Nome de usuário' : 'Username'}
                </label>
                <div className="relative flex items-center">
                  <MaterialIcon
                    name="person"
                    size={20}
                    className="absolute left-4 text-on-surface-variant pointer-events-none"
                  />
                  <input
                    id="auth-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={language === 'pt' ? 'ex: construtor_voxel' : 'e.g. voxel_builder'}
                    className="w-full rounded-full bg-surface-container-lowest border border-outline-variant pl-11 pr-5 py-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-sm font-semibold text-on-surface mb-1.5 ml-1"
              >
                {language === 'pt' ? 'E-mail' : 'Email'}
              </label>
              <div className="relative flex items-center">
                <MaterialIcon
                  name="mail"
                  size={20}
                  className="absolute left-4 text-outline pointer-events-none"
                />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full rounded-full bg-surface-container-lowest border border-outline-variant pl-11 pr-5 py-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5 px-1">
                <label htmlFor="auth-password" className="text-sm font-semibold text-on-surface">
                  {language === 'pt' ? 'Senha' : 'Password'}
                </label>
                {isLogin && (
                  <button
                    type="button"
                    onClick={() => setForgotNotice(true)}
                    className="text-xs font-semibold text-primary hover:text-primary-container transition-colors cursor-pointer"
                  >
                    {language === 'pt' ? 'Esqueci minha senha' : 'Forgot password'}
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <MaterialIcon
                  name="lock"
                  size={20}
                  className="absolute left-4 text-outline pointer-events-none"
                />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    isLogin
                      ? '••••••••'
                      : language === 'pt'
                        ? 'Mínimo de 6 caracteres'
                        : 'Minimum 6 characters'
                  }
                  className="w-full rounded-full bg-surface-container-lowest border border-outline-variant pl-11 pr-12 py-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Mostrar ou ocultar senha"
                  className="absolute right-2.5 w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-colors cursor-pointer"
                >
                  <MaterialIcon name={showPassword ? 'visibility_off' : 'visibility'} size={20} />
                </button>
              </div>
            </div>

            <div className="pt-2 space-y-2.5">
              <button
                type="submit"
                className="w-full rounded-full bg-primary hover:bg-primary-container text-on-primary font-semibold text-sm py-3.5 px-6 flex items-center justify-center gap-2 shadow-sm hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer"
              >
                <span>
                  {isLogin
                    ? language === 'pt'
                      ? 'Entrar'
                      : 'Sign In'
                    : language === 'pt'
                      ? 'Criar minha conta'
                      : 'Create my account'}
                </span>
                <MaterialIcon name="arrow_forward" size={18} />
              </button>

              <button
                type="button"
                onClick={() => onAuthSuccess('Lucas Construtor', 'lucas@starbuilding.app')}
                className="w-full rounded-full bg-primary-fixed/65 hover:bg-primary-fixed text-on-primary-fixed font-semibold text-xs py-2.5 px-5 transition-colors cursor-pointer"
              >
                {language === 'pt'
                  ? 'Entrar como Construtor Demo (Lucas)'
                  : 'Continue as Demo Builder (Lucas)'}
              </button>
            </div>
          </form>

          <div className="mt-7 pt-5 border-t border-outline-variant/30 text-center">
            {isLogin ? (
              <p className="text-sm text-on-surface-variant">
                {language === 'pt' ? 'Ainda não tem uma conta?' : "Don't have an account?"}
                <button
                  type="button"
                  onClick={() => onSwitchMode('register')}
                  className="font-semibold text-primary hover:text-primary-container ml-1.5 cursor-pointer"
                >
                  {language === 'pt' ? 'Criar conta' : 'Sign up'}
                </button>
              </p>
            ) : (
              <button
                type="button"
                onClick={() => onSwitchMode('login')}
                className="inline-flex items-center gap-1.5 text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
              >
                <span>
                  {language === 'pt' ? 'Já tenho uma conta —' : 'Already have an account —'}
                </span>
                <span className="font-semibold text-primary underline decoration-primary/30 underline-offset-4">
                  {language === 'pt' ? 'Entrar' : 'Sign In'}
                </span>
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
