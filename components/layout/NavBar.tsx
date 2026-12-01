'use client';

import { useEffect, useRef, useState } from 'react';
import { navLinks } from '@/data/site';
import { useI18n } from '@/lib/i18n';
import type { Lang } from '@/lib/messages';

// 「記事」は実績セクションを発表・記事に絞り込んで表示する
export const ARTICLES_FILTER_EVENT = 'achievements:filter';

function LanguageToggle({ className = '' }: { className?: string }) {
    const { lang, setLang } = useI18n();
    const options: Lang[] = ['ja', 'en'];
    return (
        <div className={`flex items-center overflow-hidden rounded-full border border-violet-600/40 bg-gray-800/60 text-xs ${className}`}>
            {options.map(option => (
                <button
                    key={option}
                    type="button"
                    aria-pressed={lang === option}
                    onClick={() => setLang(option)}
                    className={`px-3 py-1 font-semibold transition-colors ${lang === option ? 'bg-violet-800/30 text-violet-300' : 'text-gray-300 hover:text-white'}`}
                >
                    {option.toUpperCase()}
                </button>
            ))}
        </div>
    );
}

export function NavBar() {
    const { t, lang } = useI18n();
    const navRef = useRef<HTMLElement>(null);
    const listRef = useRef<HTMLUListElement>(null);
    const indicatorRef = useRef<HTMLSpanElement>(null);
    const progressRef = useRef<HTMLDivElement>(null);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [menuOpen, setMenuOpen] = useState(false);

    // スクロール進捗と、画面上端から 40% のラインを越えた最後のセクション（＝現在地）を求める
    useEffect(() => {
        const ids = [...new Set(navLinks.map(link => link.href.slice(1)))];
        let ticking = false;
        const update = () => {
            ticking = false;
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
            if (progressRef.current) {
                progressRef.current.style.transform = `scaleX(${progress})`;
            }
            const line = window.innerHeight * 0.4;
            const sections = ids
                .map(id => document.getElementById(id))
                .filter((section): section is HTMLElement => section !== null)
                .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
            let current: string | null = null;
            sections.forEach(section => {
                if (section.getBoundingClientRect().top <= line) {
                    current = section.id;
                }
            });
            // 末尾の短いセクションは最下部に着いた時点で現在地にする
            if (sections.length > 0 && maxScroll > 0 && window.scrollY >= maxScroll - 2) {
                current = sections[sections.length - 1].id;
            }
            setActiveId(current);
        };
        const onScroll = () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(update);
            }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        update();
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, []);

    // 現在地のリンクの下へインジケーターを滑らせる。言語切替でリンク幅が変わるので、ナビの大きさの変化でも合わせ直す
    useEffect(() => {
        const move = () => {
            const indicator = indicatorRef.current;
            const nav = navRef.current;
            const list = listRef.current;
            if (!indicator || !nav || !list) {
                return;
            }
            // 同じ行き先のリンクが複数ある（実績・記事）ので先頭のリンクに合わせる
            const link = activeId ? list.querySelector<HTMLAnchorElement>(`a[href="#${activeId}"]`) : null;
            const rect = link?.getBoundingClientRect();
            if (!rect || rect.width === 0) {
                indicator.style.opacity = '0';
                return;
            }
            const navRect = nav.getBoundingClientRect();
            // 非表示から出すときは左上から滑ってこないよう、位置だけ瞬時に合わせる
            const wasHidden = indicator.style.opacity !== '1';
            if (wasHidden) {
                indicator.style.transition = 'none';
            }
            indicator.style.width = `${rect.width}px`;
            indicator.style.transform = `translate(${rect.left - navRect.left}px, ${rect.bottom - navRect.top + 6}px)`;
            if (wasHidden) {
                indicator.getBoundingClientRect();
                indicator.style.transition = '';
            }
            indicator.style.opacity = '1';
        };
        move();
        const observer = new ResizeObserver(move);
        if (listRef.current) {
            observer.observe(listRef.current);
        }
        window.addEventListener('resize', move);
        return () => {
            observer.disconnect();
            window.removeEventListener('resize', move);
        };
    }, [activeId, lang]);

    const onLinkClick = (label: string) => {
        setMenuOpen(false);
        if (label === 'navArticles') {
            window.dispatchEvent(new CustomEvent(ARTICLES_FILTER_EVENT, { detail: 'research' }));
        }
    };

    return (
        <nav ref={navRef} className="fixed top-0 left-0 z-50 w-full border-b border-violet-700/40 bg-gray-900/80 shadow-lg shadow-violet-900/20 backdrop-blur-md">
            <div ref={progressRef} className="scroll-progress" style={{ transform: 'scaleX(0)' }} />
            <span ref={indicatorRef} className="nav-indicator" />
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
                <a href="#top" className="text-sm font-bold tracking-wide text-violet-300 md:text-base">
                    {t('navHome')}
                </a>
                <button
                    type="button"
                    className="text-violet-300 lg:hidden"
                    aria-label="Open Menu"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen(open => !open)}
                >
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
                <ul ref={listRef} className="hidden items-center space-x-5 text-sm font-medium lg:flex">
                    {navLinks.map(link => (
                        <li key={link.label}>
                            <a
                                href={link.href}
                                onClick={() => onLinkClick(link.label)}
                                className={`transition-colors hover:text-violet-300 ${activeId === link.href.slice(1) ? 'text-violet-300' : 'text-gray-300'}`}
                            >
                                {t(link.label)}
                            </a>
                        </li>
                    ))}
                    <li>
                        <LanguageToggle />
                    </li>
                </ul>
            </div>
            {menuOpen && (
                <div className="px-4 pb-4 lg:hidden">
                    <ul className="space-y-2 text-sm font-medium">
                        {navLinks.map(link => (
                            <li key={link.label}>
                                <a
                                    href={link.href}
                                    onClick={() => onLinkClick(link.label)}
                                    className={`block rounded-lg px-3 py-2 ${activeId === link.href.slice(1) ? 'bg-violet-800/45 text-violet-100' : 'bg-gray-800/70 text-gray-200 hover:bg-violet-800/40'}`}
                                >
                                    {t(link.label)}
                                </a>
                            </li>
                        ))}
                        <li className="pt-2">
                            <LanguageToggle className="w-max" />
                        </li>
                    </ul>
                </div>
            )}
        </nav>
    );
}
