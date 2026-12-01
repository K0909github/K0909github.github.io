'use client';

import { useEffect, useRef, type ElementType } from 'react';
import { hasFinePointer, prefersReducedMotion } from '@/lib/env';
import { scrambleText } from '@/lib/scramble';
import { whenSplashDone } from '@/lib/splash';

interface ScrambleTextProps {
    text: string;
    as?: ElementType;
    className?: string;
    // view: 画面に入ったとき / splash: 起動演出が消えたとき に復号を再生する
    revealOn?: 'view' | 'splash';
    // マウス操作の端末では、カーソルを乗せるたびに再生する
    replayOnHover?: boolean;
    duration?: number;
    delay?: number;
    [attribute: `data-${string}`]: string | undefined;
}

// 文字を暗号のように崩してから本来の文字へ戻す見出し。
// 言語が変わると key が変わって要素ごと作り直されるので、新しい言語の文字で再び復号される
export function ScrambleText({ text, as: Tag = 'span', className, revealOn = 'view', replayOnHover = false, duration = 900, delay = 0, ...rest }: ScrambleTextProps) {
    const ref = useRef<HTMLElement>(null);
    const cancelRef = useRef<(() => void) | null>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el || prefersReducedMotion()) {
            return;
        }
        let timer = 0;
        const play = (length: number) => {
            cancelRef.current?.();
            cancelRef.current = scrambleText(el, text, length);
        };

        let stopWaiting = () => {};
        let observer: IntersectionObserver | null = null;
        if (revealOn === 'splash') {
            stopWaiting = whenSplashDone(() => {
                timer = window.setTimeout(() => play(duration), delay);
            });
        } else {
            observer = new IntersectionObserver(entries => {
                if (entries.some(entry => entry.isIntersecting)) {
                    observer?.disconnect();
                    stopWaiting = whenSplashDone(() => play(duration));
                }
            }, { threshold: 0.1 });
            observer.observe(el);
        }

        const onEnter = () => play(600);
        const hoverEnabled = replayOnHover && hasFinePointer();
        if (hoverEnabled) {
            el.addEventListener('pointerenter', onEnter);
        }

        return () => {
            window.clearTimeout(timer);
            stopWaiting();
            observer?.disconnect();
            if (hoverEnabled) {
                el.removeEventListener('pointerenter', onEnter);
            }
            cancelRef.current?.();
            cancelRef.current = null;
        };
    }, [text, revealOn, replayOnHover, duration, delay]);

    return (
        <Tag key={text} ref={ref} className={className} {...rest}>
            {text}
        </Tag>
    );
}
