'use client';

import { useRef, type ReactNode } from 'react';
import { motion, useInView } from 'motion/react';
import { ScrambleText } from '@/components/effects/ScrambleText';

// 本文のセクション。画面に入るとふわっと現れ、見出しの文字が復号されて下線が伸びる
export function ContentSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    const ref = useRef<HTMLElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.05 });

    return (
        <motion.section
            ref={ref}
            id={id}
            className="mt-14 first:mt-0"
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        >
            <ScrambleText
                as="h2"
                text={title}
                replayOnHover
                className="section-title mb-6 border-b-2 border-violet-700 pb-2 text-2xl font-bold text-violet-400"
                data-visible={inView ? 'true' : 'false'}
            />
            {children}
        </motion.section>
    );
}

export function ExternalIcon() {
    return (
        <svg className="ml-1 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
    );
}
