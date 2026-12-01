'use client';

import { socialLinks } from '@/data/site';
import { useI18n } from '@/lib/i18n';

export function Footer() {
    const { t } = useI18n();

    return (
        <footer className="border-t border-violet-700/30 bg-gray-950/70 backdrop-blur">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-gray-500 sm:flex-row">
                <p>
                    © {new Date().getFullYear()} {t('name')} · {t('footerBuilt')}
                </p>
                <div className="flex items-center gap-4">
                    {socialLinks.map(link => (
                        <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="hover:text-violet-300">
                            {link.label}
                        </a>
                    ))}
                    <a href="#top" className="text-violet-400 hover:text-violet-300">
                        {t('backToTop')} ↑
                    </a>
                </div>
            </div>
        </footer>
    );
}
