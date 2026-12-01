'use client';

import { useEffect, useRef } from 'react';
import { hasFinePointer, prefersReducedMotion } from '@/lib/env';
import { pointer, trackPointer } from '@/lib/pointer';
import { setupNeuralField } from '@/lib/visuals/neuralField';

// 画面全体の背景に敷くニューラルネットワーク
export function NeuralBackground() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!ref.current) {
            return;
        }
        trackPointer();
        return setupNeuralField(ref.current, { reduceMotion: prefersReducedMotion(), finePointer: hasFinePointer() });
    }, []);

    return <canvas ref={ref} className="neural-canvas" aria-hidden="true" />;
}

// カーソルの周りに付いてくる紫のグロー（マウス操作の端末のみ）
export function CursorGlow() {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const glow = ref.current;
        if (!glow || !hasFinePointer() || prefersReducedMotion()) {
            return;
        }
        trackPointer();
        let ticking = false;
        const onMove = () => {
            if (ticking) {
                return;
            }
            ticking = true;
            requestAnimationFrame(() => {
                ticking = false;
                glow.style.setProperty('--glow-x', `${pointer.x}px`);
                glow.style.setProperty('--glow-y', `${pointer.y}px`);
                glow.classList.add('is-active');
            });
        };
        const onLeave = () => glow.classList.remove('is-active');
        window.addEventListener('pointermove', onMove, { passive: true });
        document.documentElement.addEventListener('mouseleave', onLeave);
        return () => {
            window.removeEventListener('pointermove', onMove);
            document.documentElement.removeEventListener('mouseleave', onLeave);
        };
    }, []);

    return <div ref={ref} className="cursor-glow" aria-hidden="true" />;
}

// クリックした位置から 0 と 1 が弾ける
export function ClickBurst() {
    useEffect(() => {
        if (prefersReducedMotion()) {
            return;
        }
        const bitCount = 10;
        const onClick = (event: MouseEvent) => {
            // キーボード操作による click（座標を持たない）では出さない
            if (event.detail === 0) {
                return;
            }
            for (let index = 0; index < bitCount; index++) {
                const bit = document.createElement('span');
                bit.className = 'burst-bit';
                bit.setAttribute('aria-hidden', 'true');
                bit.textContent = Math.random() < 0.5 ? '0' : '1';
                const angle = (Math.PI * 2 * index) / bitCount + Math.random() * 0.5;
                const distance = 30 + Math.random() * 40;
                bit.style.setProperty('--sx', `${event.clientX}px`);
                bit.style.setProperty('--sy', `${event.clientY}px`);
                bit.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
                bit.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
                bit.addEventListener('animationend', () => bit.remove());
                document.body.appendChild(bit);
            }
        };
        window.addEventListener('click', onClick);
        return () => window.removeEventListener('click', onClick);
    }, []);

    return null;
}
