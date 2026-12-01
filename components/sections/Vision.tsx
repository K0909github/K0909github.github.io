'use client';

import { motion } from 'motion/react';
import { RevealGroup, revealItemVariants } from '@/components/effects/Reveal';
import { ScrambleText } from '@/components/effects/ScrambleText';
import { visionSteps } from '@/data/site';
import { useI18n } from '@/lib/i18n';

// ビジョン：脳を知る → 知能を問う → 人と AI の共生。量子コンピュータは計算基盤と量子脳理論の両面から
export function Vision() {
    const { t } = useI18n();

    return (
        <section id="vision" className="px-4 pt-16 pb-20 sm:px-6">
            <div className="mx-auto max-w-6xl">
                <p className="text-center font-mono text-xs font-semibold tracking-[0.35em] text-cyan-300" aria-hidden="true">{'// VISION'}</p>
                <ScrambleText
                    as="h2"
                    text={t('visionTitle')}
                    className="mt-4 text-center text-[clamp(1.6rem,4vw,2.6rem)] leading-snug font-extrabold text-violet-50 [text-shadow:0_0_30px_rgba(139,92,246,0.6)]"
                />
                <RevealGroup as="ol" className="mt-12 grid gap-10 lg:grid-cols-3 lg:gap-12">
                    {visionSteps.map((step, index) => (
                        <motion.li
                            key={step.step}
                            variants={revealItemVariants}
                            className="hud-panel relative rounded-2xl border border-violet-500/30 bg-gray-900/80 p-6 backdrop-blur-sm"
                        >
                            <span className="mb-3 block font-mono text-[11px] font-semibold tracking-[0.25em] text-cyan-300" aria-hidden="true">{step.step}</span>
                            <h3 className="text-xl font-bold text-violet-50">{t(step.title)}</h3>
                            <p className="mt-2 text-sm leading-7 text-gray-400">{t(step.desc)}</p>
                            {index < visionSteps.length - 1 && <span className="vision-link" aria-hidden="true" />}
                        </motion.li>
                    ))}
                </RevealGroup>
                <motion.div
                    className="mt-10 flex flex-col gap-1.5 rounded-2xl border border-dashed border-cyan-300/45 bg-gradient-to-r from-cyan-400/[0.07] to-violet-500/[0.09] px-6 py-5 md:flex-row md:items-baseline md:gap-5"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                >
                    <span className="font-mono text-[11px] font-semibold tracking-[0.25em] text-cyan-300" aria-hidden="true">FOUNDATION / QUANTUM</span>
                    <h3 className="font-bold whitespace-nowrap text-violet-50">{t('visionFoundationTitle')}</h3>
                    <p className="text-sm text-gray-400">{t('visionFoundationDesc')}</p>
                </motion.div>
            </div>
        </section>
    );
}
