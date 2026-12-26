import React, { useState } from 'react';
import { Language, ScreenId } from '../types/app';
import { UI_COPY } from '../data/i18n';
import { MaterialIcon } from './MaterialIcon';
import { ResilientImage } from './ResilientImage';

interface LandingPageProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onNavigate: (screen: ScreenId) => void;
  isAuthenticated: boolean;
}

const HERO_IMG =
  'https://lh3.googleusercontent.com/aida/ALJJyrDQgg8Rv0L8isL8jPNLgn5jWorAdvwcQ3V6i0D6kCdRdJOC9R1o86f6g0RxtHT0ITnzLqQB7oQE1Y4vZjUyQ0MF8PDP1CVHr3QbgcKK_JqwrQXDeSYwwrtcJxDq0UwUD9zLL6yokue_ZW2DmmC2EdRi1lPxppRjhMBOGo8Ydtn_jBh-fwW0ltjJPIYY_wbAy7lL3DmqTwCwaaUniBB-LIGncF6gEFKCg9H8h1w_6KY2';
const MASONRY_IMG =
  'https://lh3.googleusercontent.com/aida/ALJJyrBHVQh6c95_NIEr5AwF4w7_4iWGgRfsgsXBGf3o1wq_kKTOa5WybxvY6uN9nBue6Q90smulXGI4fR0fZnFkw8KiC9Siu0_WXD1x6bUl2ODDNN6Qrk_Ki3GLrDrSCssXciZBYq_uXYbXkBd0wSJxs4aFUxk7P3v1p37L0IGzoTnHBaVCDgztdG95bzT-EexbbevvdUCHssMtva54jeriLUI50EZ-SHOUTYO1s5rI8HgI';
const SECOND_SCREEN_IMG =
  'https://lh3.googleusercontent.com/aida/ALJJyrA7ERGng1ZGBQuFn05hcrihTlyH68SEeB3uqpLW6VBLWbqHBgg538ozdE0ChCprxssBz1J5U3r1UZEBeeemTr9On1MEZAfBgoSqVuBXalwKI3xFG8wcfjeID-0K4c1xMgxq3zdUA08O653uOMAS4lqdy0Fz9GphLAKjlmEg1McZkm72de1fiUrjT98feyqzof5yEx4Z-EamIdXa3q_3NGtVBKFO2ePrzLsWlGUwtIWF';

export const LandingPage: React.FC<LandingPageProps> = ({
  language,
  onChangeLanguage,
  onNavigate,
  isAuthenticated,
}) => {
  const t = UI_COPY[language];
  const [demoStep, setDemoStep] = useState(2);

  const demoSteps = [
    {
      step: 1,
      textPt: 'Etapa 1: Assente 24× Tijolos de Pedra na fundação sul.',
      textEn: 'Step 1: Lay 24× Stone Bricks along the south foundation.',
    },
    {
      step: 2,
      textPt: 'Agora: Posicione 18× Tábuas de Carvalho sobre a fundação de pedra.',
      textEn: 'Now: Place 18× Oak Planks over the stone brick foundation.',
    },
    {
      step: 3,
      textPt: 'Próximo: Encaixe 6× Vidro Tingido de Roxo nos vãos das janelas.',
      textEn: 'Next: Fit 6× Purple Stained Glass into the window frames.',
    },
  ];

  const handlePrimaryStart = () => {
    onNavigate(isAuthenticated ? 'projects' : 'register');
  };

  return (
    <div className="min-h-screen bg-background text-on-surface overflow-x-hidden">
      {/* TopNavBar (3-Zone Contract on Desktop + Clean Mobile Header) */}
      <header className="sticky top-0 z-50 w-full bg-surface/95 border-b border-outline-variant/20">
        <nav className="flex justify-between items-center gap-6 w-full max-w-7xl mx-auto px-4 sm:px-8 py-3.5">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 group whitespace-nowrap shrink-0"
          >
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-on-primary shadow-sm group-hover:scale-95 transition-transform">
              <MaterialIcon name="view_in_ar" filled size={20} />
            </div>
            <span className="font-display text-lg sm:text-xl font-extrabold text-primary tracking-tight whitespace-nowrap shrink-0">
              {t.brand}
            </span>
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-semibold text-on-surface-variant">
            <a
              href="#recursos"
              className="hover:text-primary transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'pt' ? 'Recursos' : 'Features'}
            </a>
            <a
              href="#como-funciona"
              className="hover:text-primary transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'pt' ? 'Como Funciona' : 'How It Works'}
            </a>
            <a
              href="#modos"
              className="hover:text-primary transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'pt' ? 'Modos' : 'Modes'}
            </a>
            <a
              href="#segunda-tela"
              className="hover:text-primary transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'pt' ? 'Segunda Tela' : 'Second Screen'}
            </a>
          </div>

          {/* Zone 3: Language + Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center bg-surface-container-low rounded-full p-1 ghost-border">
              <button
                type="button"
                onClick={() => onChangeLanguage('pt')}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  language === 'pt'
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                PT-BR
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  language === 'en'
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="hidden sm:inline-flex px-4 py-2 rounded-full text-sm font-semibold text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.nav.login}
            </button>
            <button
              type="button"
              onClick={handlePrimaryStart}
              className="px-5 py-2.5 rounded-full text-sm font-semibold bg-primary text-on-primary hover:bg-on-primary-fixed-variant ambient-shadow transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? t.nav.projects : t.nav.register}
            </button>
          </div>
        </nav>
      </header>

      {/* Hero Section (Lavender / Warm Pastel) */}
      <section
        id="top"
        className="relative overflow-hidden bg-primary-fixed/35 lg:bg-background pt-10 pb-16 lg:pt-20 lg:pb-28"
      >
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-96 h-96 bg-primary-fixed/60 rounded-full blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 -left-24 w-80 h-80 bg-secondary-fixed/40 rounded-full blur-3xl pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center relative z-10">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6 lg:space-y-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-tertiary-fixed/80 lg:bg-primary-fixed/70 text-on-tertiary-fixed lg:text-on-primary-fixed-variant text-xs font-semibold ghost-border">
              <MaterialIcon name="auto_awesome" filled size={17} className="text-primary" />
              <span>{t.landing.badge}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-on-surface tracking-tight leading-[1.12] text-balance">
              {t.landing.heroTitle1}
              <br />
              <span className="text-primary">{t.landing.heroTitle2}</span>
            </h1>

            <p className="text-base sm:text-lg text-on-surface-variant max-w-xl mx-auto lg:mx-0 leading-relaxed">
              {t.landing.heroSubtitle}
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('workspace')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-primary text-on-primary font-semibold text-sm ambient-shadow hover:bg-on-primary-fixed-variant hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{t.landing.ctaStart}</span>
                <MaterialIcon name="arrow_forward" size={18} />
              </button>
              <a
                href="#como-funciona"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-secondary-fixed/75 text-on-secondary-fixed font-semibold text-sm hover:bg-secondary-fixed active:scale-95 transition-all whitespace-nowrap shrink-0"
              >
                <MaterialIcon name="play_circle" size={18} />
                <span>{t.landing.ctaHow}</span>
              </a>
            </div>

            {/* Trust Stats */}
            <div className="flex items-center justify-center lg:justify-start gap-6 sm:gap-8 pt-3">
              <div>
                <p className="font-display text-xl font-bold text-on-surface tabular-nums">
                  {t.landing.stat1Val}
                </p>
                <p className="text-xs text-on-surface-variant">{t.landing.stat1Label}</p>
              </div>
              <div className="h-8 w-px bg-outline-variant/50" />
              <div>
                <p className="font-display text-xl font-bold text-on-surface">
                  {t.landing.stat2Val}
                </p>
                <p className="text-xs text-on-surface-variant">{t.landing.stat2Label}</p>
              </div>
              <div className="h-8 w-px bg-outline-variant/50" />
              <div>
                <p className="font-display text-xl font-bold text-on-surface">
                  {t.landing.stat3Val}
                </p>
                <p className="text-xs text-on-surface-variant">{t.landing.stat3Label}</p>
              </div>
            </div>
          </div>

          {/* Right Column: Isometric Showcase */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-[2rem] overflow-hidden bg-primary-fixed/40 p-3 ambient-shadow-lg ghost-border">
              <ResilientImage
                src={HERO_IMG}
                alt={t.landing.heroCardTitle}
                fallbackTitle={t.landing.heroCardTitle}
                className="w-full aspect-[4/3] rounded-[1.5rem] object-cover"
              />
              {/* Floating Layer Status Overlay */}
              <div className="mt-3 sm:mt-0 sm:absolute sm:bottom-6 sm:left-6 sm:right-6 bg-surface-container-lowest/95 rounded-2xl p-3.5 sm:p-4 ambient-shadow ghost-border flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed shrink-0">
                    <MaterialIcon name="layers" filled size={20} />
                  </div>
                  <div className="min-w-0 text-left">
                    <p className="font-semibold text-sm text-on-surface truncate">
                      {t.landing.heroCardTitle}
                    </p>
                    <p className="text-xs text-on-surface-variant truncate">
                      {t.landing.heroCardMeta}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('workspace')}
                  className="px-3.5 py-1.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant text-xs font-bold hover:bg-primary hover:text-on-primary transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.landing.heroCardTag}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wavy Transition: Background -> Blush Pink */}
      <div className="w-full overflow-hidden leading-none bg-primary-fixed/35 lg:bg-background">
        <svg
          className="w-full h-12 md:h-20 block text-secondary-fixed/50 fill-current"
          preserveAspectRatio="none"
          viewBox="0 0 1440 80"
        >
          <path d="M0,32 C320,88 640,0 960,48 C1180,80 1340,40 1440,24 L1440,80 L0,80 Z" />
        </svg>
      </div>

      {/* Section 1: Como funciona (Blush Pink) */}
      <section id="como-funciona" className="bg-secondary-fixed/50 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12 lg:mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-surface-container-lowest text-on-secondary-fixed-variant text-xs font-semibold shadow-sm">
              {t.landing.howKicker}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface text-balance">
              {t.landing.howTitle}
            </h2>
            <p className="text-base text-on-surface-variant">{t.landing.howSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {/* Step 1 */}
            <div className="bg-surface-container-lowest rounded-[1.75rem] p-7 ambient-shadow ghost-border flex flex-col justify-between space-y-6 hover:-translate-y-1 transition-transform duration-200">
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed-variant">
                  <MaterialIcon name="upload_file" size={28} />
                </div>
                <p className="text-xs font-bold text-secondary tracking-wide">01</p>
                <h3 className="font-display text-lg font-bold text-on-surface">
                  {t.landing.step1Title}
                </h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {t.landing.step1Desc}
                </p>
              </div>
              <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-primary">
                <span>{t.landing.step1Foot}</span>
                <MaterialIcon name="check_circle" size={16} />
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-surface-container-lowest rounded-[1.75rem] p-7 ambient-shadow ghost-border flex flex-col justify-between space-y-6 hover:-translate-y-1 transition-transform duration-200">
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant">
                  <MaterialIcon name="inventory_2" size={28} />
                </div>
                <p className="text-xs font-bold text-primary tracking-wide">02</p>
                <h3 className="font-display text-lg font-bold text-on-surface">
                  {t.landing.step2Title}
                </h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {t.landing.step2Desc}
                </p>
              </div>
              <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-primary">
                <span>{t.landing.step2Foot}</span>
                <MaterialIcon name="check_circle" size={16} />
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-surface-container-lowest rounded-[1.75rem] p-7 ambient-shadow ghost-border flex flex-col justify-between space-y-6 hover:-translate-y-1 transition-transform duration-200">
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-full bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed-variant">
                  <MaterialIcon name="view_in_ar" size={28} />
                </div>
                <p className="text-xs font-bold text-tertiary tracking-wide">03</p>
                <h3 className="font-display text-lg font-bold text-on-surface">
                  {t.landing.step3Title}
                </h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {t.landing.step3Desc}
                </p>
              </div>
              <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-primary">
                <span>{t.landing.step3Foot}</span>
                <MaterialIcon name="check_circle" size={16} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wavy Transition: Blush Pink -> Soft Yellow */}
      <div className="w-full overflow-hidden leading-none bg-secondary-fixed/50">
        <svg
          className="w-full h-12 md:h-20 block text-tertiary-fixed/55 fill-current"
          preserveAspectRatio="none"
          viewBox="0 0 1440 80"
        >
          <path d="M0,48 C360,0 720,88 1080,32 C1260,4 1380,32 1440,48 L1440,80 L0,80 Z" />
        </svg>
      </div>

      {/* Section 2: 3D Masonry Demo & Interactive Steps (Soft Yellow) */}
      <section id="recursos" className="bg-tertiary-fixed/55 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="bg-surface-container-lowest rounded-[2rem] p-3 ambient-shadow-lg ghost-border">
                <ResilientImage
                  src={MASONRY_IMG}
                  alt={t.landing.demoTitle}
                  fallbackTitle="3D Voxel Masonry"
                  className="w-full aspect-[16/10] rounded-[1.5rem] object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <span className="inline-block px-4 py-1.5 rounded-full bg-surface-container-lowest text-on-tertiary-fixed-variant text-xs font-semibold shadow-sm">
                {t.landing.demoKicker}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface text-balance">
                {t.landing.demoTitle}
              </h2>
              <p className="text-base text-on-surface-variant">{t.landing.demoDesc}</p>

              {/* Interactive Stepper Card */}
              <div className="bg-surface-container-lowest rounded-[1.5rem] p-5 ambient-shadow ghost-border space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-on-surface">
                    {t.landing.demoWallTitle}
                  </span>
                  <span className="text-xs font-bold text-on-tertiary-fixed">
                    {language === 'pt' ? `Etapa ${demoStep} de 3` : `Step ${demoStep} of 3`}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((stepNum) => (
                    <button
                      key={stepNum}
                      type="button"
                      onClick={() => setDemoStep(stepNum)}
                      aria-label={`Etapa ${stepNum}`}
                      className={`h-3 rounded-full transition-all cursor-pointer ${
                        stepNum <= demoStep ? 'bg-primary' : 'bg-surface-container'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-on-surface-variant">
                  {language === 'pt'
                    ? demoSteps[demoStep - 1].textPt
                    : demoSteps[demoStep - 1].textEn}
                </p>
              </div>

              {/* Clean Material Breakdown */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-on-surface-variant">
                  {t.landing.demoMaterialsLabel}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-surface-container-lowest ghost-border shadow-sm text-xs font-semibold text-on-surface">
                    <span className="w-3.5 h-3.5 rounded-sm bg-tertiary-container inline-block" />
                    <span>{language === 'pt' ? 'Tábuas de Carvalho' : 'Oak Planks'}</span>
                    <span className="text-primary tabular-nums">×18</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-surface-container-lowest ghost-border shadow-sm text-xs font-semibold text-on-surface">
                    <span className="w-3.5 h-3.5 rounded-sm bg-outline inline-block" />
                    <span>{language === 'pt' ? 'Tijolos de Pedra' : 'Stone Bricks'}</span>
                    <span className="text-primary tabular-nums">×24</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-surface-container-lowest ghost-border shadow-sm text-xs font-semibold text-on-surface">
                    <span className="w-3.5 h-3.5 rounded-sm bg-primary-container inline-block" />
                    <span>{language === 'pt' ? 'Vidro Roxo' : 'Purple Glass'}</span>
                    <span className="text-primary tabular-nums">×6</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wavy Transition: Soft Yellow -> Lavender */}
      <div className="w-full overflow-hidden leading-none bg-tertiary-fixed/55">
        <svg
          className="w-full h-12 md:h-20 block text-primary-fixed/55 fill-current"
          preserveAspectRatio="none"
          viewBox="0 0 1440 80"
        >
          <path d="M0,24 C400,80 800,8 1440,56 L1440,80 L0,80 Z" />
        </svg>
      </div>

      {/* Section 3: Creative vs Survival (Lavender & Soft Mint) */}
      <section id="modos" className="bg-primary-fixed/55 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="inline-block px-4 py-1.5 rounded-full bg-surface-container-lowest text-on-primary-fixed-variant text-xs font-semibold shadow-sm">
              {t.landing.modesKicker}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface text-balance">
              {t.landing.modesTitle}
            </h2>
            <p className="text-base text-on-surface-variant">{t.landing.modesSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {/* Creative Card (Lavender tint) */}
            <div className="bg-surface-container-lowest rounded-[1.75rem] p-7 sm:p-8 ambient-shadow ghost-border space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant">
                    <MaterialIcon name="palette" filled size={24} />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-on-surface">
                      {t.landing.creativeTitle}
                    </h3>
                    <p className="text-xs text-on-surface-variant">{t.landing.creativeSub}</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-primary">{t.landing.creativeTag}</span>
              </div>
              <ul className="space-y-3 text-sm text-on-surface-variant">
                <li className="flex items-center gap-3">
                  <MaterialIcon name="check_circle" size={20} className="text-primary shrink-0" />
                  <span>
                    {language === 'pt'
                      ? 'Visualização rápida de fachadas e telhados complexos'
                      : 'Rapid inspection of complex facades and roofs'}
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <MaterialIcon name="check_circle" size={20} className="text-primary shrink-0" />
                  <span>
                    {language === 'pt'
                      ? 'IDs técnicos copiáveis e combinação de texturas em 3D'
                      : 'Copyable technical IDs and 3D texture previews'}
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <MaterialIcon name="check_circle" size={20} className="text-primary shrink-0" />
                  <span>
                    {language === 'pt'
                      ? 'Rotação orbital suave para checar cada ângulo'
                      : 'Smooth orbital rotation to inspect every angle'}
                  </span>
                </li>
              </ul>
            </div>

            {/* Survival Card (Soft Mint tint #e5f3ed) */}
            <div className="bg-mint-soft rounded-[1.75rem] p-7 sm:p-8 ambient-shadow ghost-border space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full bg-surface-container-lowest flex items-center justify-center text-on-mint-soft">
                    <MaterialIcon name="construction" filled size={24} />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-on-surface">
                      {t.landing.survivalTitle}
                    </h3>
                    <p className="text-xs text-on-surface-variant">{t.landing.survivalSub}</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-on-mint-soft">{t.landing.survivalTag}</span>
              </div>
              <ul className="space-y-3 text-sm text-on-surface-variant">
                <li className="flex items-center gap-3">
                  <MaterialIcon name="check_circle" size={20} className="text-on-mint-soft shrink-0" />
                  <span>
                    {language === 'pt'
                      ? 'Lista exata de materiais por stacks de 64 e por camada'
                      : 'Exact 64-stack material counts per layer'}
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <MaterialIcon name="check_circle" size={20} className="text-on-mint-soft shrink-0" />
                  <span>
                    {language === 'pt'
                      ? 'Checklist interativo com botões + e - para marcar blocos'
                      : 'Interactive + / - checklist to track gathered blocks'}
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <MaterialIcon name="check_circle" size={20} className="text-on-mint-soft shrink-0" />
                  <span>
                    {language === 'pt'
                      ? 'Construção de baixo para cima sem precisar voar'
                      : 'Ground-up layer building without creative flight'}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Wavy Transition: Lavender -> Soft Neutral/Mint */}
      <div className="w-full overflow-hidden leading-none bg-primary-fixed/55">
        <svg
          className="w-full h-12 md:h-20 block text-surface-container-low fill-current"
          preserveAspectRatio="none"
          viewBox="0 0 1440 80"
        >
          <path d="M0,56 C320,8 640,80 960,32 C1180,0 1340,32 1440,48 L1440,80 L0,80 Z" />
        </svg>
      </div>

      {/* Section 4: Second Screen */}
      <section id="segunda-tela" className="bg-surface-container-low py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="inline-block px-4 py-1.5 rounded-full bg-surface-container-lowest text-primary text-xs font-semibold shadow-sm">
                {t.landing.secondScreenKicker}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface text-balance">
                {t.landing.secondScreenTitle}
              </h2>
              <p className="text-base text-on-surface-variant leading-relaxed">
                {t.landing.secondScreenDesc}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-lowest ghost-border text-xs font-semibold text-on-surface">
                  <MaterialIcon name="smartphone" size={18} className="text-primary" />
                  <span>iOS &amp; Android</span>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-lowest ghost-border text-xs font-semibold text-on-surface">
                  <MaterialIcon name="fullscreen" size={18} className="text-primary" />
                  <span>{language === 'pt' ? 'Modo Foco na mesa' : 'Desk Focus Mode'}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-surface-container-lowest rounded-[2rem] p-3 ambient-shadow-lg ghost-border">
                <ResilientImage
                  src={SECOND_SCREEN_IMG}
                  alt={t.landing.secondScreenTitle}
                  fallbackTitle="Second Screen Desk Setup"
                  className="w-full aspect-[16/10] rounded-[1.5rem] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wavy Transition: Soft Neutral -> Deep Plum (#572153) */}
      <div className="w-full overflow-hidden leading-none bg-surface-container-low">
        <svg
          className="w-full h-12 md:h-20 block text-plum-deep fill-current"
          preserveAspectRatio="none"
          viewBox="0 0 1440 80"
        >
          <path d="M0,32 C360,80 720,0 1080,48 C1260,72 1380,40 1440,24 L1440,80 L0,80 Z" />
        </svg>
      </div>

      {/* Final CTA + Footer in Deep Plum (#572153) */}
      <div className="bg-plum-deep text-on-primary">
        <section className="max-w-4xl mx-auto px-5 sm:px-8 pt-14 pb-16 text-center space-y-6">
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-on-primary text-balance">
            {t.landing.finalCtaTitle}
          </h2>
          <p className="text-base sm:text-lg text-secondary-fixed max-w-2xl mx-auto">
            {t.landing.finalCtaDesc}
          </p>
          <div className="flex flex-wrap justify-center items-center gap-4 pt-2">
            <button
              type="button"
              onClick={handlePrimaryStart}
              className="px-8 py-4 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-semibold text-sm ambient-shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.landing.finalCtaBtn1}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="px-8 py-4 rounded-full bg-surface-container-lowest/15 text-on-primary font-semibold text-sm hover:bg-surface-container-lowest/25 active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.landing.finalCtaBtn2}
            </button>
          </div>
        </section>

        <footer className="border-t border-surface-container-lowest/15">
          <div className="flex flex-col md:flex-row justify-between items-center w-full max-w-7xl mx-auto px-5 sm:px-8 py-8 gap-4">
            <div className="flex items-center gap-2.5">
              <MaterialIcon name="view_in_ar" filled className="text-tertiary-fixed" />
              <span className="text-sm text-secondary-fixed">{t.landing.footerRights}</span>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-secondary-fixed">
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="hover:text-on-primary transition-colors cursor-pointer"
              >
                {t.nav.projects}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('import')}
                className="hover:text-on-primary transition-colors cursor-pointer"
              >
                {t.nav.import}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('workspace')}
                className="hover:text-on-primary transition-colors cursor-pointer"
              >
                {t.nav.workspace}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('materials')}
                className="hover:text-on-primary transition-colors cursor-pointer"
              >
                {t.nav.materials}
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
