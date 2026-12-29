import { useEffect, useState } from 'react';
import type { Lang } from './i18n';

export function useLang(): Lang {
  const [lang, setLang] = useState<Lang>('en');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('vm-lang');
      if (saved === 'hi' || saved === 'en') setLang(saved);
    } catch {
      // ignore storage errors
    }

    const onChange = (ev: Event) => {
      const detail = (ev as CustomEvent<Lang>).detail;
      if (detail === 'hi' || detail === 'en') setLang(detail);
    };
    window.addEventListener('vm:lang-change', onChange);
    return () => window.removeEventListener('vm:lang-change', onChange);
  }, []);

  return lang;
}
