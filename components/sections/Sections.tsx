'use client';

import { useRef } from 'react';
import { motion } from 'motion/react';
import { RevealGroup, revealItemVariants } from '@/components/effects/Reveal';
import { ContentSection, ExternalIcon } from '@/components/sections/ContentSection';
import { materials, projects, qualifications, skills, timelineGroups, type Skill } from '@/data/site';
import { useI18n } from '@/lib/i18n';
import { useTilt } from '@/lib/useTilt';

export function Timeline() {
    const { t } = useI18n();

    return (
        <ContentSection id="activities" title={t('activitiesTitle')}>
            {timelineGroups.map((group, groupIndex) => (
                <div key={group.title}>
                    <h3 className={`mb-4 text-lg font-bold text-violet-300 ${groupIndex === 0 ? 'mt-2' : 'mt-10'}`}>{t(group.title)}</h3>
                    <RevealGroup as="ol" className="exp-timeline">
                        {group.items.map(item => (
                            <motion.li key={item.org} variants={revealItemVariants} className={`exp-item${item.current ? ' is-current' : ''}`}>
                                {/* eslint-disable-next-line @next/next/no-img-element -- 静的書き出しでは画像最適化が使えないため通常の img を使う */}
                                <img className={`exp-logo${item.darkLogo ? ' exp-logo--dark' : ''}`} src={`/images/logos/${item.logo}`} alt="" width={40} height={40} loading="lazy" />
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                                        <h4 className="font-semibold text-violet-300">{t(item.org)}</h4>
                                        <span className="exp-period">{t(item.period)}</span>
                                    </div>
                                    <p className="mt-1 text-sm text-gray-400">{t(item.role)}</p>
                                    {item.works && (
                                        <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-sm text-gray-400 marker:text-violet-500">
                                            {item.works.map(work => (
                                                <li key={work}>{t(work)}</li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </motion.li>
                        ))}
                    </RevealGroup>
                </div>
            ))}
        </ContentSection>
    );
}

function ProjectCard({ project }: { project: (typeof projects)[number] }) {
    const { t } = useI18n();
    const ref = useRef<HTMLElement>(null);
    useTilt(ref);

    return (
        <motion.article ref={ref} variants={revealItemVariants} className="flex flex-col rounded-xl border border-gray-700 bg-gray-800/80 p-5 hover:border-violet-600">
            <h3 className="text-lg font-bold text-violet-300">{t(project.title)}</h3>
            <p className="mt-2 flex-1 text-sm text-gray-400">{t(project.desc)}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
                {project.tags.map(tag => (
                    <span key={tag} className="tag-chip">{tag}</span>
                ))}
            </div>
            <a href={project.href} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center text-sm font-medium text-violet-400 hover:text-violet-300">
                {t(project.link)}
                <ExternalIcon />
            </a>
        </motion.article>
    );
}

export function Projects() {
    const { t } = useI18n();

    return (
        <ContentSection id="projects" title={t('projectsTitle')}>
            <RevealGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {projects.map(project => (
                    <ProjectCard key={project.title} project={project} />
                ))}
            </RevealGroup>
        </ContentSection>
    );
}

export function Qualifications() {
    const { t } = useI18n();
    const accentClass = { atcoder: 'text-yellow-300', kaggle: 'text-sky-300' } as const;

    return (
        <ContentSection id="qualifications" title={t('qualificationsTitle')}>
            <RevealGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {qualifications.map(item => (
                    <motion.div key={item.label} variants={revealItemVariants} className="rounded-xl border border-gray-700/70 bg-gray-800/80 text-center transition-colors hover:border-violet-500/60">
                        {item.href ? (
                            <a href={item.href} target="_blank" rel="noopener noreferrer" className={`block px-4 py-5 font-medium ${item.accent ? accentClass[item.accent] : 'text-violet-400'}`}>
                                {t(item.label)}
                            </a>
                        ) : (
                            <span className="block px-4 py-5 font-medium text-violet-400">{t(item.label)}</span>
                        )}
                    </motion.div>
                ))}
            </RevealGroup>
        </ContentSection>
    );
}

function SkillCard({ skill }: { skill: Skill }) {
    const { t } = useI18n();
    const ref = useRef<HTMLDivElement>(null);
    useTilt(ref);

    return (
        <motion.div ref={ref} variants={revealItemVariants} className="rounded-xl border border-gray-700 bg-gray-800/80 p-5">
            <h3 className="text-lg font-bold text-violet-300">{'title' in skill ? t(skill.title) : skill.titleText}</h3>
            <p className="mt-2 text-sm text-gray-400">{t(skill.desc)}</p>
        </motion.div>
    );
}

export function Skills() {
    const { t } = useI18n();

    return (
        <ContentSection id="skills" title={t('skillsTitle')}>
            <RevealGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {skills.map(skill => (
                    <SkillCard key={'title' in skill ? skill.title : skill.titleText} skill={skill} />
                ))}
            </RevealGroup>
        </ContentSection>
    );
}

function MaterialCard({ material }: { material: (typeof materials)[number] }) {
    const { t } = useI18n();
    const ref = useRef<HTMLAnchorElement>(null);
    useTilt(ref);

    return (
        <motion.a
            ref={ref}
            variants={revealItemVariants}
            href={material.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start justify-between gap-4 rounded-xl border border-gray-700 bg-gray-800/80 p-4 hover:border-violet-600"
        >
            <span>
                <span className="block font-semibold text-violet-300">{t(material.title)}</span>
                <span className="mt-1 block text-sm text-gray-500">{t(material.desc)}</span>
            </span>
            <span className="mt-1 text-violet-400 transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
        </motion.a>
    );
}

export function Materials() {
    const { t } = useI18n();

    return (
        <ContentSection id="materials" title={t('materialsTitle')}>
            <RevealGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {materials.map(material => (
                    <MaterialCard key={material.title} material={material} />
                ))}
            </RevealGroup>
        </ContentSection>
    );
}
