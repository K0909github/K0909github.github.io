'use client';

import { useEffect, type RefObject } from 'react';
import { hasFinePointer, prefersReducedMotion } from './env';

// カードがカーソルの方向へ傾き、カーソル位置にスポットライトが当たる（マウス操作の端末のみ）
export function useTilt(ref: RefObject<HTMLElement | null>): void {
    useEffect(() => {
        const card = ref.current;
        if (!card || !hasFinePointer() || prefersReducedMotion()) {
            return;
        }
        card.classList.add('interactive-card');
        let frameId: number | null = null;

        const onMove = (event: PointerEvent) => {
            const rect = card.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            if (frameId !== null) {
                cancelAnimationFrame(frameId);
            }
            frameId = requestAnimationFrame(() => {
                frameId = null;
                // 横長のカードは大きく傾けると不自然なので、幅に応じて角度を抑える
                const maxTilt = rect.width > 500 ? 2.5 : 7;
                const rotateY = (x / rect.width - 0.5) * maxTilt * 2;
                const rotateX = (0.5 - y / rect.height) * maxTilt * 2;
                card.style.setProperty('--card-x', `${x}px`);
                card.style.setProperty('--card-y', `${y}px`);
                card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
            });
        };

        const onLeave = () => {
            if (frameId !== null) {
                cancelAnimationFrame(frameId);
                frameId = null;
            }
            card.style.transform = '';
        };

        card.addEventListener('pointermove', onMove);
        card.addEventListener('pointerleave', onLeave);
        return () => {
            card.removeEventListener('pointermove', onMove);
            card.removeEventListener('pointerleave', onLeave);
            onLeave();
        };
    }, [ref]);
}
