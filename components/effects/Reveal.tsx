'use client';

import type { ReactNode } from 'react';
import { motion, type Variants } from 'motion/react';

const EASE = [0.2, 0.8, 0.2, 1] as const;

// 子要素を少しずつずらして下から浮かび上がらせる
const groupVariants: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.06 } },
};

export const revealItemVariants: Variants = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

export function RevealGroup({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'ul' | 'ol' }) {
    const Component = as === 'ul' ? motion.ul : as === 'ol' ? motion.ol : motion.div;
    return (
        <Component className={className} variants={groupVariants} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.05 }}>
            {children}
        </Component>
    );
}

// セクション全体を、画面に入ったときにふわっと表示する
export function RevealSection({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
    return (
        <motion.section
            id={id}
            className={className}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.8, ease: EASE }}
        >
            {children}
        </motion.section>
    );
}
