'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { messages, type Lang, type MessageKey } from './messages';

interface LanguageContextValue {
    lang: Lang;
    setLang: (lang: Lang) => void;
    t: (key: MessageKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

// 選んだ言語はブラウザに保存する。保存できない環境でも切り替えられるよう、メモリにも持っておく
const listeners = new Set<() => void>();
let memoryLang: Lang | null = null;

function readLang(): Lang {
    if (memoryLang) {
        return memoryLang;
    }
    try {
        return localStorage.getItem('lang') === 'en' ? 'en' : 'ja';
    } catch {
        return 'ja';
    }
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

function writeLang(next: Lang) {
    memoryLang = next;
    try {
        localStorage.setItem('lang', next);
    } catch {
        // 保存できなくても表示の切り替えは行う
    }
    listeners.forEach(listener => listener());
}

// 静的書き出しの HTML は日本語で生成し（サーバー側は常に ja）、ブラウザで英語が選ばれていれば読み込み後に切り替える
export function LanguageProvider({ children }: { children: ReactNode }) {
    const lang = useSyncExternalStore(subscribe, readLang, () => 'ja' as Lang);

    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    const setLang = useCallback((next: Lang) => writeLang(next), []);
    const t = useCallback((key: MessageKey) => messages[key][lang], [lang]);
    const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n(): LanguageContextValue {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useI18n must be used inside LanguageProvider');
    }
    return context;
}
