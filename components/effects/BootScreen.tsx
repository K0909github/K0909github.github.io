'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { prefersReducedMotion } from '@/lib/env';
import { markSplashDone } from '@/lib/splash';

const subscribeNothing = () => () => {};

// 同じセッションの 2 回目以降（layout の先読みスクリプトが html に data-booted を付ける）と、動きを減らす設定では出さない
function shouldSkipBoot(): boolean {
    return document.documentElement.dataset.booted === '1' || prefersReducedMotion();
}

const BOOT_LINES = [
    '> NEURAL INTERFACE :: boot',
    '> EEG 64ch calibration ............ OK',
    '> cortical signal decoder ......... OK',
    '> world model :: latent dynamics .. LOADED',
    '> quantum co-processor ............ ONLINE',
    '> sensory sync .................... 100%',
    '> LINK ESTABLISHED :: human <-> AI',
];

const DURATION = 2400;

// 起動演出：脳との同期ログを流し、100% で中心へ吸い込まれるようにページを表示する
export function BootScreen() {
    const skip = useSyncExternalStore(subscribeNothing, shouldSkipBoot, () => false);
    const [phase, setPhase] = useState<'running' | 'entering' | 'done'>('running');
    const [percent, setPercent] = useState(0);
    const [lines, setLines] = useState<string[]>([]);
    const finishedRef = useRef(false);

    useEffect(() => {
        if (skip) {
            finishedRef.current = true;
            markSplashDone();
            return;
        }
        try {
            sessionStorage.setItem('neural-booted', '1');
        } catch {
            // ストレージが使えない環境では毎回演出を出す
        }

        const start = performance.now();
        const timers = BOOT_LINES.map((line, index) => window.setTimeout(() => {
            setLines(current => [...current, line]);
        }, (index * DURATION) / BOOT_LINES.length));
        let frameId = 0;
        let exitTimer = 0;

        const enterSite = () => {
            if (finishedRef.current) {
                return;
            }
            finishedRef.current = true;
            timers.forEach(window.clearTimeout);
            cancelAnimationFrame(frameId);
            setPercent(100);
            setPhase('entering');
            document.body.classList.add('is-arriving');
            markSplashDone();
            exitTimer = window.setTimeout(() => {
                setPhase('done');
                document.body.classList.remove('is-arriving');
            }, 900);
        };

        const tick = (now: number) => {
            const progress = Math.min((now - start) / DURATION, 1);
            setPercent(Math.round(progress * 100));
            if (progress < 1) {
                frameId = requestAnimationFrame(tick);
            } else {
                enterSite();
            }
        };
        frameId = requestAnimationFrame(tick);
        window.addEventListener('keydown', enterSite, { once: true });
        window.addEventListener('boot:skip', enterSite);

        return () => {
            timers.forEach(window.clearTimeout);
            cancelAnimationFrame(frameId);
            window.clearTimeout(exitTimer);
            window.removeEventListener('keydown', enterSite);
            window.removeEventListener('boot:skip', enterSite);
        };
    }, [skip]);

    if (skip || phase === 'done') {
        return null;
    }

    return (
        <div
            className={`boot-screen${phase === 'entering' ? ' is-entering' : ''}`}
            aria-hidden="true"
            onClick={() => window.dispatchEvent(new Event('boot:skip'))}
        >
            <div className="boot-backdrop" />
            <div className="boot-core">
                <div className="boot-rings">
                    <span />
                    <span />
                    <span />
                </div>
                <p className="boot-percent">
                    {percent}
                    <small>%</small>
                </p>
                <p className="boot-caption">NEURAL SYNC</p>
            </div>
            <pre className="boot-log">{lines.join('\n')}</pre>
            <p className="boot-skip">CLICK / TAP TO SKIP</p>
        </div>
    );
}
