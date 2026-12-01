'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { ScrambleText } from '@/components/effects/ScrambleText';
import { socialLinks, themeTiles } from '@/data/site';
import { prefersReducedMotion } from '@/lib/env';
import { useI18n } from '@/lib/i18n';
import type { Lang } from '@/lib/messages';
import { setupBrain } from '@/lib/visuals/brain';
import { setupTile, type TileKind } from '@/lib/visuals/tiles';

// GitHub のアイコンだけ穴抜きの塗り（evenodd）で描く
const EVENODD_ICONS = new Set(['GitHub']);

const SOCIAL_ICONS: Record<string, string> = {
    GitHub: 'M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.168 6.839 9.492.5.092.682-.217.682-.482 0-.237-.009-.868-.014-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.031-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.378.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.338 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.001 10.001 0 0022 12c0-5.523-4.477-10-10-10z',
    LinkedIn: 'M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z',
};

function BrainStage() {
    const { t, lang } = useI18n();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const langRef = useRef<Lang>(lang);
    const redrawRef = useRef<() => void>(() => {});

    useEffect(() => {
        if (!canvasRef.current) {
            return;
        }
        const brain = setupBrain(canvasRef.current, { reduceMotion: prefersReducedMotion(), getLang: () => langRef.current });
        redrawRef.current = brain.redraw;
        return brain.cleanup;
    }, []);

    // 動きを止めている場合は描き直さないとラベルの言語が変わらない
    useEffect(() => {
        langRef.current = lang;
        redrawRef.current();
    }, [lang]);

    return (
        <motion.div
            className="brain-stage"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }}
        >
            <canvas ref={canvasRef} className="brain-canvas" role="img" aria-label="脳のニューラルネットワークの 3D 可視化" />
            <span className="brain-corner top-[3%] left-[2%]" aria-hidden="true">CORTEX MAP · V/M/C</span>
            <span className="brain-corner right-[2%] bottom-[3%] text-right tracking-[0.06em]" aria-hidden="true">{t('brainHint')}</span>
        </motion.div>
    );
}

function ThemeTile({ kind, href, index, title, desc, order }: { kind: TileKind; href: string; index: string; title: string; desc: string; order: number }) {
    const tileRef = useRef<HTMLAnchorElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!tileRef.current || !canvasRef.current) {
            return;
        }
        return setupTile(tileRef.current, canvasRef.current, kind, { reduceMotion: prefersReducedMotion() });
    }, [kind]);

    return (
        <motion.a
            ref={tileRef}
            className="theme-tile"
            href={href}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 + order * 0.08 }}
        >
            <canvas ref={canvasRef} aria-hidden="true" />
            <span className="absolute top-3 left-3.5 font-mono text-[11px] font-semibold tracking-[0.2em] text-cyan-300/90" aria-hidden="true">{index}</span>
            <span className="absolute right-3.5 bottom-3 left-3.5 flex flex-col gap-1">
                <span className="text-base font-bold text-violet-50">{title}</span>
                <span className="text-xs leading-snug text-violet-300">{desc}</span>
            </span>
        </motion.a>
    );
}

export function Hero() {
    const { t } = useI18n();

    return (
        <section id="top" className="relative flex min-h-screen flex-col justify-center gap-10 pt-24 pb-10">
            <div className="mx-auto grid w-full max-w-6xl items-center gap-6 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
                <motion.header
                    className="hero-profile hud-panel px-6 py-8 sm:p-9"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
                >
                    <p className="hud-status mb-6" aria-hidden="true">
                        <span className="hud-status-dot" />
                        NEURAL LINK · ONLINE
                    </p>
                    <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-start sm:text-left">
                        <div className="avatar-wrap shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element -- 静的書き出しでは画像最適化が使えないため通常の img を使う */}
                            <img src="/images/main.jpg" alt="プロフィール画像" width={128} height={128} className="h-28 w-28 rounded-full border-4 border-gray-700 object-cover shadow-md md:h-32 md:w-32" />
                        </div>
                        <div className="w-full">
                            <ScrambleText as="h1" text={t('name')} revealOn="splash" replayOnHover duration={1200} className="text-4xl font-bold text-violet-300 lg:text-5xl" />
                            <ScrambleText as="p" text={t('role')} revealOn="splash" delay={300} className="mt-2 text-lg font-medium text-cyan-300" />
                        </div>
                    </div>
                    <p className="hero-tagline mt-6">{t('heroTagline')}</p>
                    <p className="mt-4 leading-relaxed text-gray-400">{t('specialtyLine')}</p>
                    <p className="mt-2 text-gray-400">{t('experienceLine')}</p>
                    <div className="mt-6 flex justify-center space-x-4 sm:justify-start">
                        {socialLinks.map(link => (
                            <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={link.label} className="text-gray-500 transition-colors hover:text-violet-400">
                                <svg className="h-7 w-7" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path fillRule={EVENODD_ICONS.has(link.label) ? 'evenodd' : undefined} clipRule={EVENODD_ICONS.has(link.label) ? 'evenodd' : undefined} d={SOCIAL_ICONS[link.label]} />
                                </svg>
                            </a>
                        ))}
                    </div>
                </motion.header>
                <BrainStage />
            </div>

            <nav className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-3 px-4 sm:px-6 lg:grid-cols-5 lg:gap-4" aria-label="Research themes">
                {themeTiles.map((tile, order) => (
                    <ThemeTile key={tile.kind} kind={tile.kind} href={tile.href} index={tile.index} title={t(tile.title)} desc={t(tile.desc)} order={order} />
                ))}
            </nav>

            <a href="#vision" className="scroll-cue flex flex-col items-center gap-2 self-center font-mono text-[10px] font-semibold tracking-[0.3em] text-violet-400/85" aria-label="Scroll to vision">
                SCROLL
            </a>
        </section>
    );
}
