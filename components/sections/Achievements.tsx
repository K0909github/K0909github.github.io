'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useCertificates } from '@/components/certificates/CertificateViewer';
import { ARTICLES_FILTER_EVENT } from '@/components/layout/NavBar';
import { ContentSection, ExternalIcon } from '@/components/sections/ContentSection';
import { achievements, type AchievementCategory } from '@/data/site';
import { useI18n } from '@/lib/i18n';
import type { MessageKey } from '@/lib/messages';

type Filter = 'all' | AchievementCategory;

const FILTERS: { id: Filter; label: MessageKey }[] = [
    { id: 'all', label: 'achFilterAll' },
    { id: 'research', label: 'achFilterResearch' },
    { id: 'award', label: 'achFilterAward' },
    { id: 'course', label: 'achFilterCourse' },
];

const CATEGORY_STYLE: Record<AchievementCategory, { label: MessageKey; className: string }> = {
    research: { label: 'achFilterResearch', className: 'border-cyan-300/40 bg-cyan-400/10 text-cyan-200' },
    award: { label: 'achFilterAward', className: 'border-amber-300/50 bg-amber-400/10 text-amber-200' },
    course: { label: 'achFilterCourse', className: 'border-violet-400/40 bg-violet-500/10 text-violet-200' },
};

// 実績は種類で絞り込める。切り替えるとカードが並び替わるアニメーションで出入りする
export function Achievements() {
    const { t } = useI18n();
    const { open } = useCertificates();
    const [filter, setFilter] = useState<Filter>('all');

    // ナビの「記事」から来たときは発表・記事に絞り込む
    useEffect(() => {
        const onFilter = (event: Event) => {
            const next = (event as CustomEvent<Filter>).detail;
            if (FILTERS.some(item => item.id === next)) {
                setFilter(next);
            }
        };
        window.addEventListener(ARTICLES_FILTER_EVENT, onFilter);
        return () => window.removeEventListener(ARTICLES_FILTER_EVENT, onFilter);
    }, []);

    const visible = filter === 'all' ? achievements : achievements.filter(item => item.category === filter);

    return (
        <ContentSection id="achievements" title={t('achievementsTitle')}>
            <div role="group" aria-label={t('achievementsTitle')} className="mb-6 inline-flex flex-wrap gap-1 rounded-full border border-violet-500/30 bg-gray-900/70 p-1">
                {FILTERS.map(item => {
                    const count = item.id === 'all' ? achievements.length : achievements.filter(entry => entry.category === item.id).length;
                    return (
                        <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)} className="filter-tab">
                            {filter === item.id && (
                                <motion.span
                                    layoutId="achievement-filter"
                                    className="absolute inset-0 rounded-full bg-violet-600/35 ring-1 ring-violet-400/50"
                                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                />
                            )}
                            <span className="relative">
                                {t(item.label)}
                                <span className="filter-count">{count}</span>
                            </span>
                        </button>
                    );
                })}
            </div>

            <motion.div layout className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AnimatePresence mode="popLayout" initial={false}>
                    {visible.map(item => (
                        <motion.article
                            key={item.title}
                            layout
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            transition={{ duration: 0.25 }}
                            className="flex flex-col rounded-xl border border-gray-700 bg-gray-800/80 p-4"
                        >
                            <span className={`mb-2 w-max rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-wider ${CATEGORY_STYLE[item.category].className}`}>
                                {t(CATEGORY_STYLE[item.category].label)}
                            </span>
                            <h3 className="font-semibold text-violet-300">{t(item.title)}</h3>
                            <p className="text-sm text-gray-500">{t(item.org)}</p>
                            <p className="mt-2 flex-1 text-sm text-gray-400">{t(item.desc)}</p>
                            {item.link && (
                                <a href={item.link.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center text-sm font-medium text-violet-400 hover:text-violet-300">
                                    {t(item.link.label)}
                                    <ExternalIcon />
                                </a>
                            )}
                            {item.certificates && (
                                <button
                                    type="button"
                                    onClick={() => open(item.certificates ?? [], t(item.title))}
                                    className="mt-3 inline-flex w-max items-center gap-1.5 text-sm font-medium text-violet-400 hover:text-violet-300"
                                >
                                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                                    </svg>
                                    {t('showCertificate')}
                                </button>
                            )}
                        </motion.article>
                    ))}
                </AnimatePresence>
            </motion.div>
        </ContentSection>
    );
}
