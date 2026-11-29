'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Eye,
  Globe,
  Check,
  ChevronDown,
  Sun,
  Moon,
  Volume2,
  X,
} from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
] as const;

type LangCode = (typeof LANGUAGES)[number]['code'];

type FontSize = 'normal' | 'small' | 'large' | 'xl';

const FONT_SIZES: FontSize[] = ['normal', 'small', 'large', 'xl'];

export default function AccessibilityBar({ hideThemeToggle = false }: { hideThemeToggle?: boolean }) {
  const [fontSize, setFontSize] = useState<FontSize>('normal');
  const [contrast, setContrast] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState<LangCode>('en');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [screenReaderOpen, setScreenReaderOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  // Apply font size
  const applyFont = (size: FontSize) => {
    const sizes: Record<FontSize, string> = {
      small: '14px',
      normal: '16px',
      large: '18px',
      xl: '20px',
    };

    document.documentElement.style.fontSize = sizes[size];
  };

  // Initialize saved accessibility preferences & Google Translate script
  useEffect(() => {
    const savedContrast = localStorage.getItem('md_contrast') === 'high';
    const savedTheme = localStorage.getItem('md_theme');
    const savedDark =
      savedTheme === 'dark' ||
      (!savedTheme &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);

    const savedFont = localStorage.getItem('md_font');
    const validFont: FontSize = FONT_SIZES.includes(savedFont as FontSize)
      ? (savedFont as FontSize)
      : 'normal';

    const savedLang = (localStorage.getItem('md_lang') as LangCode) || 'en';

    setContrast(savedContrast);
    setDarkMode(savedDark);
    setFontSize(validFont);
    setLang(
      LANGUAGES.some((item) => item.code === savedLang)
        ? savedLang
        : 'en'
    );

    document.documentElement.classList.toggle('high-contrast', savedContrast);
    document.documentElement.classList.toggle('dark', hideThemeToggle ? false : savedDark);
    applyFont(validFont);

    const activeLang = LANGUAGES.some((item) => item.code === savedLang)
      ? savedLang
      : 'en';
    document.documentElement.lang = activeLang;
    document.documentElement.dir = 'ltr';

    // Inject Google Translate script if not already present
    if (!document.getElementById('google-translate-script')) {
      (window as any).googleTranslateElementInit = () => {
        new (window as any).google.translate.TranslateElement(
          {
            pageLanguage: 'en',
            includedLanguages: 'en,hi,pa',
            autoDisplay: false,
          },
          'google_translate_element'
        );
      };

      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.src =
        'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  // Close language dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: PointerEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handleClickOutside);

    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
    };
  }, []);

  // Close modal and dropdown using Escape
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setScreenReaderOpen(false);
        setLangMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Font size handler
  const handleFontChange = (size: FontSize) => {
    setFontSize(size);
    localStorage.setItem('md_font', size);
    applyFont(size);
  };

  // High contrast handler
  const toggleContrast = () => {
    const next = !contrast;
    setContrast(next);
    localStorage.setItem('md_contrast', next ? 'high' : 'normal');
    document.documentElement.classList.toggle('high-contrast', next);
  };

  // Dark / light mode handler
  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('md_theme', next ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', next);
  };

  // Language selection handler (Integrated with Google Translate)
  const selectLanguage = (code: LangCode) => {
    setLang(code);
    setLangMenuOpen(false);

    localStorage.setItem('md_lang', code);
    document.documentElement.lang = code;
    document.documentElement.dir = 'ltr';

    // Set Google Translate cookie
    document.cookie =
      code === 'en'
        ? 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
        : `googtrans=/en/${code}; path=/`;

    // Trigger translation via Google Translate combo if available, else reload
    const combo = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
    if (combo) {
      combo.value = code;
      combo.dispatchEvent(new Event('change'));
    } else {
      window.location.reload();
    }
  };

  // Screen reader audio test
  const speakTest = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported by your browser.');
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(
      'Screen reader audio verification successful. Welcome to MargDrishti.'
    );

    utterance.rate = 0.95;
    utterance.pitch = 1;

    window.speechSynthesis.speak(utterance);
  };

  const currentLang =
    LANGUAGES.find((item) => item.code === lang) || LANGUAGES[0];

  const fontButtonClass = (size: FontSize) =>
    `px-1.5 py-0.5 rounded text-[11px] transition-colors ${
      fontSize === size
        ? 'font-bold text-[#ea580c] bg-white/10'
        : 'text-slate-300 hover:text-white'
    }`;

  return (
    <div className="relative z-50 border-b border-[#12355b] bg-[#0b2545] text-xs text-slate-200">

      {/* Skip to main content */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[100] focus:rounded focus:bg-[#ea580c] focus:px-3 focus:py-2 focus:text-white focus:outline-none"
      >
        Skip to main content / मुख्य सामग्री पर जाएं
      </a>

      <div className="container-x flex flex-wrap items-center justify-between gap-2 py-1.5">

        {/* Government Identity */}
        <div className="flex items-center gap-3 text-[11px] sm:text-xs">
          <span className="font-semibold tracking-wide text-white">
            भारत सरकार <span className="opacity-60">|</span> Government of India
          </span>
        </div>

        {/* Accessibility Controls */}
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2 sm:gap-3">

          {/* Font Size Controls */}
          <div
            className="flex items-center rounded bg-[#12355b] px-1.5 py-0.5"
            role="group"
            aria-label="Text size controls"
          >
            <button
              type="button"
              onClick={() => handleFontChange('small')}
              className={fontButtonClass('small')}
              aria-label="Smaller text"
              aria-pressed={fontSize === 'small'}
            >
              A-
            </button>

            <button
              type="button"
              onClick={() => handleFontChange('normal')}
              className={fontButtonClass('normal')}
              aria-label="Normal text size"
              aria-pressed={fontSize === 'normal'}
            >
              A
            </button>

            <button
              type="button"
              onClick={() => handleFontChange('large')}
              className={fontButtonClass('large')}
              aria-label="Larger text"
              aria-pressed={fontSize === 'large'}
            >
              A+
            </button>

            <button
              type="button"
              onClick={() => handleFontChange('xl')}
              className={fontButtonClass('xl')}
              aria-label="Extra large text"
              aria-pressed={fontSize === 'xl'}
              title="Extra Large Font Size (A++)"
            >
              A++
            </button>
          </div>

          {/* Dark / Light Mode */}
          {!hideThemeToggle && (
            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex items-center gap-1.5 rounded bg-[#12355b] px-2 py-0.5 text-[11px] text-slate-300 transition-colors hover:bg-[#1a4474] hover:text-white"
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={darkMode}
            >
              {darkMode ? (
                <Sun size={12} className="text-amber-400" />
              ) : (
                <Moon size={12} className="text-blue-200" />
              )}

              <span className="hidden sm:inline">
                {darkMode ? 'Light' : 'Dark'}
              </span>
            </button>
          )}

          {/* High Contrast */}
          <button
            type="button"
            onClick={toggleContrast}
            className={`flex items-center gap-1.5 rounded px-2 py-0.5 text-[11px] transition-colors hover:text-white ${
              contrast
                ? 'bg-[#ea580c] font-bold text-white'
                : 'bg-[#12355b] text-slate-300'
            }`}
            title="Toggle High Contrast Display"
            aria-label="Toggle high contrast"
            aria-pressed={contrast}
          >
            <Eye size={12} />
            <span>Contrast</span>
          </button>

          {/* Screen Reader */}
          <button
            type="button"
            onClick={() => setScreenReaderOpen(true)}
            className="flex items-center gap-1 rounded px-1 py-0.5 font-medium text-slate-300 transition-colors hover:text-white focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
            title="Screen Reader Access Information"
            aria-haspopup="dialog"
            aria-expanded={screenReaderOpen}
          >
            <Volume2 size={13} className="text-[#ea580c]" />
            <span className="hidden sm:inline">Screen Reader</span>
          </button>

          {/* Language Selector */}
          <div className="relative notranslate" ref={menuRef}>
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              className="flex items-center gap-1.5 rounded bg-[#12355b] px-2 py-0.5 text-[11px] text-slate-300 transition-colors hover:bg-[#1a4474] hover:text-white"
              aria-label="Select language"
              aria-expanded={langMenuOpen}
              aria-haspopup="listbox"
            >
              <Globe size={12} />
              <span>{currentLang.native}</span>
              <ChevronDown
                size={12}
                className={`transition-transform ${
                  langMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langMenuOpen && (
              <div
                className="absolute right-0 top-full z-[60] mt-2 w-40 overflow-hidden rounded-lg border border-[#12355b] bg-[#0b2545] py-1 shadow-xl"
                role="listbox"
                aria-label="Available languages"
              >
                {LANGUAGES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    role="option"
                    aria-selected={lang === item.code}
                    onClick={() => selectLanguage(item.code as LangCode)}
                    className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors hover:bg-[#12355b] ${
                      lang === item.code
                        ? 'font-semibold text-[#ea580c]'
                        : 'text-slate-200'
                    }`}
                  >
                    <span>
                      {item.native}
                      <span className="ml-2 text-[10px] text-slate-400">
                        {item.label}
                      </span>
                    </span>

                    {lang === item.code && <Check size={13} />}
                  </button>
                ))}
              </div>
            )}

            {/* Hidden Google Translate Mount */}
            <div
              id="google_translate_element"
              className="pointer-events-none fixed -left-[9999px] top-0 h-0 w-0 overflow-hidden opacity-0"
              aria-hidden="true"
            />
          </div>

        </div>
      </div>

      {/* Screen Reader Information Modal */}
      {screenReaderOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setScreenReaderOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="screen-reader-title"
            aria-describedby="screen-reader-description"
            className="w-full max-w-lg rounded-xl border border-line bg-surface p-6 shadow-xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-xl bg-orange-100 text-[#ea580c] dark:bg-orange-950 dark:text-orange-400">
                  <Volume2 size={20} />
                </span>

                <div>
                  <h3
                    id="screen-reader-title"
                    className="text-base font-bold text-ink"
                  >
                    Screen Reader Access Information
                  </h3>

                  <p className="text-xs text-muted">
                    Accessibility Support - MargDrishti
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setScreenReaderOpen(false)}
                className="rounded-lg p-1.5 text-muted transition-colors hover:bg-paper hover:text-ink"
                aria-label="Close dialog"
                autoFocus
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div
              id="screen-reader-description"
              className="mt-4 space-y-4 text-xs leading-relaxed text-ink/90"
            >
              <p>
                MargDrishti provides accessibility features to help
                users navigate and interact with the platform.
                The website is designed with reference to the
                Guidelines for Indian Government Websites (GIGW)
                and WCAG accessibility principles.
              </p>

              {/* Supported Screen Readers */}
              <div className="space-y-2 rounded-xl border border-line bg-paper p-3">
                <p className="font-bold text-ink">
                  Supported Screen Readers:
                </p>

                <ul className="grid grid-cols-1 gap-2 text-muted sm:grid-cols-2">
                  {[
                    'NonVisual Desktop Access (NVDA)',
                    'JAWS for Windows',
                    'Windows Narrator (Win + Ctrl + Enter)',
                    'Apple VoiceOver (Cmd + F5)',
                  ].map((reader) => (
                    <li key={reader} className="flex items-center gap-1.5">
                      <Check
                        size={14}
                        className="shrink-0 text-emerald-600"
                      />
                      <span>{reader}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Audio Test */}
              <div className="space-y-1 rounded-xl border border-line bg-paper p-3">
                <p className="font-bold text-ink">
                  Speech Synthesis & Audio Verification:
                </p>

                <p className="text-muted">
                  Test your browser's speech synthesis functionality
                  to verify that audio announcements can be played.
                </p>

                <button
                  type="button"
                  onClick={speakTest}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-civic px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-civic-dark"
                >
                  <Volume2 size={14} />
                  Test Audio Announcement
                </button>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="mt-5 flex justify-end border-t border-line pt-3">
              <button
                type="button"
                onClick={() => setScreenReaderOpen(false)}
                className="rounded-xl bg-[#0b2545] px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#132e59]"
              >
                Close & Return
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}