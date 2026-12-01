'use client';

import type { ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { LanguageProvider } from '@/lib/i18n';
import { CertificateProvider } from '@/components/certificates/CertificateViewer';

// 端末の「視差効果を減らす」設定に合わせて、motion のアニメーションも自動で控えめにする
export function Providers({ children }: { children: ReactNode }) {
    return (
        <MotionConfig reducedMotion="user">
            <LanguageProvider>
                <CertificateProvider>{children}</CertificateProvider>
            </LanguageProvider>
        </MotionConfig>
    );
}
