'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useI18n } from '@/lib/i18n';

interface Gallery {
    images: string[];
    title: string;
}

interface CertificateContextValue {
    open: (images: string[], title: string) => void;
}

const CertificateContext = createContext<CertificateContextValue | null>(null);

export function useCertificates(): CertificateContextValue {
    const context = useContext(CertificateContext);
    if (!context) {
        throw new Error('useCertificates must be used inside CertificateProvider');
    }
    return context;
}

// 修了証・認定証のビューア。Esc で閉じ、← → で前後の証明書へ移る
export function CertificateProvider({ children }: { children: ReactNode }) {
    const { t } = useI18n();
    const [gallery, setGallery] = useState<Gallery | null>(null);
    const [index, setIndex] = useState(0);
    const closeRef = useRef<HTMLButtonElement>(null);
    const openerRef = useRef<HTMLElement | null>(null);

    const open = useCallback((images: string[], title: string) => {
        openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setIndex(0);
        setGallery({ images, title });
    }, []);

    const close = useCallback(() => {
        setGallery(null);
        // 閉じたら開いたボタンへフォーカスを戻す
        openerRef.current?.focus();
    }, []);

    const step = useCallback((delta: number) => {
        setIndex(current => (gallery ? (current + delta + gallery.images.length) % gallery.images.length : 0));
    }, [gallery]);

    useEffect(() => {
        if (!gallery) {
            return;
        }
        closeRef.current?.focus();
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                close();
            } else if (event.key === 'ArrowRight') {
                step(1);
            } else if (event.key === 'ArrowLeft') {
                step(-1);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [gallery, close, step]);

    const value = useMemo(() => ({ open }), [open]);
    const multiple = (gallery?.images.length ?? 0) > 1;

    return (
        <CertificateContext.Provider value={value}>
            {children}
            <AnimatePresence>
                {gallery && (
                    <motion.div
                        key="certificate-viewer"
                        role="dialog"
                        aria-modal="true"
                        aria-label={gallery.title}
                        className="fixed inset-0 z-[200] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={close}
                    >
                        <motion.figure
                            className="relative flex max-h-full max-w-4xl flex-col items-center gap-3"
                            initial={{ scale: 0.92, y: 16 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 8 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                            onClick={event => event.stopPropagation()}
                        >
                            <AnimatePresence mode="wait">
                                <motion.img
                                    key={gallery.images[index]}
                                    src={`/images/${gallery.images[index]}`}
                                    alt={gallery.title}
                                    className="max-h-[78vh] w-auto rounded-lg shadow-[0_0_40px_rgba(167,139,250,0.6)]"
                                    initial={{ opacity: 0, x: 24 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -24 }}
                                    transition={{ duration: 0.25 }}
                                />
                            </AnimatePresence>
                            <figcaption className="flex items-center gap-3 font-mono text-xs text-violet-200">
                                <span>{gallery.title}</span>
                                {multiple && <span className="text-cyan-300">{index + 1} / {gallery.images.length}</span>}
                            </figcaption>
                            <button
                                ref={closeRef}
                                type="button"
                                onClick={close}
                                aria-label={t('certClose')}
                                className="absolute -top-3 -right-3 flex h-9 w-9 items-center justify-center rounded-full border border-violet-400/50 bg-gray-900/90 text-violet-200 hover:bg-violet-500/30"
                            >
                                ✕
                            </button>
                            {multiple && (
                                <>
                                    <button type="button" onClick={() => step(-1)} aria-label={t('certPrev')} className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-violet-400/40 bg-gray-900/70 text-2xl text-violet-300 hover:bg-violet-500/25">‹</button>
                                    <button type="button" onClick={() => step(1)} aria-label={t('certNext')} className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-violet-400/40 bg-gray-900/70 text-2xl text-violet-300 hover:bg-violet-500/25">›</button>
                                </>
                            )}
                        </motion.figure>
                    </motion.div>
                )}
            </AnimatePresence>
        </CertificateContext.Provider>
    );
}
