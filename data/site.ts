// サイトに載せる項目の構成。文言そのものは lib/messages.ts のキーで参照する
import type { MessageKey } from '@/lib/messages';
import type { TileKind } from '@/lib/visuals/tiles';

export const SITE_URL = 'https://k0909github.github.io/';

export const socialLinks = [
    { label: 'GitHub', href: 'https://github.com/K0909github' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kazuyuki-yoshikawa-35a3ab33a/' },
] as const;

export const navLinks: { href: string; label: MessageKey }[] = [
    { href: '#vision', label: 'navVision' },
    { href: '#activities', label: 'navActivities' },
    { href: '#projects', label: 'navProjects' },
    { href: '#achievements', label: 'navAchievements' },
    { href: '#achievements', label: 'navArticles' },
    { href: '#qualifications', label: 'qualificationsTitle' },
    { href: '#skills', label: 'skillsTitle' },
    { href: '#materials', label: 'materialsTitle' },
];

export const themeTiles: { kind: TileKind; href: string; index: string; title: MessageKey; desc: MessageKey }[] = [
    { kind: 'brain', href: '#projects', index: '01 / BRAIN', title: 'tileBrainTitle', desc: 'tileBrainDesc' },
    { kind: 'world', href: '#skills', index: '02 / WORLD MODEL', title: 'tileWorldTitle', desc: 'tileWorldDesc' },
    { kind: 'quantum', href: '#materials', index: '03 / QUANTUM', title: 'tileQuantumTitle', desc: 'tileQuantumDesc' },
    { kind: 'agent', href: '#skills', index: '04 / AI AGENT', title: 'tileAgentTitle', desc: 'tileAgentDesc' },
    { kind: 'dive', href: '#vision', index: '05 / FULL-DIVE', title: 'tileDiveTitle', desc: 'tileDiveDesc' },
];

export const visionSteps: { step: string; title: MessageKey; desc: MessageKey }[] = [
    { step: '01 / BRAIN', title: 'visionStep1Title', desc: 'visionStep1Desc' },
    { step: '02 / INTELLIGENCE', title: 'visionStep2Title', desc: 'visionStep2Desc' },
    { step: '03 / COEXISTENCE', title: 'visionStep3Title', desc: 'visionStep3Desc' },
];

export interface TimelineItem {
    logo: string;
    // 黒背景が正式なロゴは黒いタイルに載せる
    darkLogo?: boolean;
    org: MessageKey;
    period: MessageKey;
    role: MessageKey;
    // 担当した業務。役割の下に箇条書きで補足する
    works?: MessageKey[];
    // 現在も続いている所属は点が脈打つ
    current?: boolean;
}

// 経歴・学歴・活動をそれぞれ新しい順に並べる
export const timelineGroups: { title: MessageKey; items: TimelineItem[] }[] = [
    {
        title: 'expGroupWork',
        items: [
            { logo: 'unseed.png', org: 'affUnseed', period: 'periodUnseed', role: 'roleUnseed', works: ['workUnseedRag', 'workUnseedTable', 'workUnseedDebug'] },
            { logo: 'epicai.png', org: 'affEpicAi', period: 'periodEpicAi', role: 'roleEpicAi', works: ['workEpicAiAgent', 'workEpicAiJudge'], current: true },
            { logo: 'rakuten-mobile.png', org: 'affRakutenMobile', period: 'periodRakuten', role: 'roleRakutenIntern', works: ['workRakutenVlm'] },
            { logo: 'fastneura.png', darkLogo: true, org: 'affFastNeura', period: 'periodFastNeura', role: 'roleFastNeura', works: ['workFastNeuraRobot', 'workFastNeuraBio', 'workFastNeuraEeg', 'workFastNeuraBmi'], current: true },
        ],
    },
    {
        title: 'expGroupEducation',
        items: [
            { logo: 'u-hyogo.svg', org: 'affHyogoGradLab', period: 'periodHyogoGrad', role: 'eegResearch', current: true },
            { logo: 'u-hyogo.svg', org: 'affHyogoDept', period: 'periodHyogoDept', role: 'quantumResearch' },
        ],
    },
    {
        title: 'expGroupActivities',
        items: [
            { logo: 'docomo.png', org: 'affDocomo', period: 'periodDocomo', role: 'roleDocomoIntern' },
            { logo: 'ntt-east.svg', org: 'affNttEast', period: 'periodNttEast', role: 'roleNttEastIntern' },
            { logo: 'm3.png', org: 'affM3', period: 'periodM3', role: 'roleM3Intern' },
            { logo: 'matsuo-lab.png', org: 'affMatsuoComp2025', period: 'periodLlmComp', role: 'llmCompWinnerDev' },
            { logo: 'matsuo-lab.png', org: 'affMatsuoLlmatch', period: 'periodLlmatch', role: 'worldModelResearcher' },
            { logo: 'osaka-u.png', org: 'affOsakaUniv', period: 'periodOsakaQuantum', role: 'quantumWorkshopGraduate' },
            { logo: 'naist.png', org: 'affNaist', period: 'periodNaist', role: 'compBehaviorNeuroSeminarGraduate' },
            { logo: 'matsuo-lab.png', org: 'affMatsuoLectures', period: 'periodMatsuoLectures', role: 'roleMatsuoLectures' },
        ],
    },
];

export const projects: { title: MessageKey; desc: MessageKey; href: string; link: MessageKey; tags: string[] }[] = [
    { title: 'projectMegTitle', desc: 'projectMegDesc', href: 'https://github.com/K0909github/dl_lecture_competition_pub/tree/MEG-competition', link: 'viewOnGitHub', tags: ['MEG', 'CLIP'] },
    { title: 'projectSlackBotTitle', desc: 'projectSlackBotDesc', href: 'https://github.com/K0909github/cdk-slack-analyzer', link: 'viewOnGitHub', tags: ['AWS Bedrock', 'EventBridge', 'Slack API'] },
    { title: 'projectFashionTitle', desc: 'projectFashionDesc', href: 'https://github.com/K0909github/fashion_item_clssifier', link: 'viewOnGitHub', tags: ['Streamlit', 'Image Classification'] },
    { title: 'projectJapaneseLlmTitle', desc: 'projectJapaneseLlmDesc', href: 'https://huggingface.co/K0909/llm-jp-3-13b-it_lora', link: 'viewOnHuggingFace', tags: ['llm-jp-13b', 'LoRA'] },
    { title: 'projectVoiceRobotTitle', desc: 'projectVoiceRobotDesc', href: 'https://github.com/K0909github/pai-final-project', link: 'viewOnGitHub', tags: ['Whisper', 'ROS2'] },
    { title: 'projectPortfolioTitle', desc: 'projectPortfolioDesc', href: SITE_URL, link: 'viewSite', tags: ['Next.js', 'TypeScript', 'Canvas'] },
    { title: 'projectRagTitle', desc: 'projectRagDesc', href: 'https://github.com/K0909github/my-rag-project', link: 'viewOnGitHub', tags: ['RAG', 'Vector DB', 'Docker'] },
];

export const qualifications: { label: MessageKey; href?: string; accent?: 'atcoder' | 'kaggle' }[] = [
    { label: 'basicInfoExam' },
    { label: 'gTest' },
    { label: 'eQualification' },
    { label: 'statTest2' },
    { label: 'atcoderLabel', href: 'https://atcoder.jp/users/K0909', accent: 'atcoder' },
    { label: 'kaggleContributor', href: 'https://www.kaggle.com/k0909kaggle', accent: 'kaggle' },
];

// title は翻訳キー、titleText は言語によらず同じ表記の見出し
export type Skill = { desc: MessageKey } & ({ title: MessageKey } | { titleText: string });

export const skills: Skill[] = [
    { titleText: 'Python', desc: 'skillPythonDesc' },
    { title: 'skillCDebugTitle', desc: 'skillCDebugDesc' },
    { title: 'skillMLTitle', desc: 'skillMLDesc' },
    { title: 'skillDeepLearningTitle', desc: 'skillDeepLearningDesc' },
    { title: 'skillEEGTitle', desc: 'skillEEGDesc' },
    { titleText: 'LLM', desc: 'skillLLMDesc' },
    { title: 'skillAIAgentTitle', desc: 'skillAIAgentDesc' },
    { titleText: 'RAG', desc: 'skillRAGDesc' },
    { title: 'skillPhysicalAiTitle', desc: 'skillPhysicalAiDesc' },
    { title: 'skillBMIIntrusiveTitle', desc: 'skillBMIIntrusiveDesc' },
    { title: 'skillWorldModelTitle', desc: 'skillWorldModelDesc' },
    { title: 'skillVibeCodingTitle', desc: 'skillVibeCodingDesc' },
];

export type AchievementCategory = 'research' | 'award' | 'course';

export interface Achievement {
    title: MessageKey;
    org: MessageKey;
    desc: MessageKey;
    category: AchievementCategory;
    link?: { href: string; label: MessageKey };
    certificates?: string[];
}

export const achievements: Achievement[] = [
    { title: 'achJsai2026Title', org: 'achJsai2026Org', desc: 'achJsai2026Desc', category: 'research', link: { href: 'https://pub.confit.atlas.jp/ja/event/jsai2026/presentation/2Yin-A-27', label: 'viewPresentation' } },
    { title: 'achBlaArticleTitle', org: 'achBlaArticleOrg', desc: 'achBlaArticleDesc', category: 'research', link: { href: 'https://note.com/major_fastneura/n/n70f1c7763878', label: 'readArticle' } },
    { title: 'achInterviewTitle', org: 'achInterviewOrg', desc: 'achInterviewDesc', category: 'research', link: { href: 'https://note.com/matsuolab/n/nd6189409d4a0', label: 'readArticle' } },
    { title: 'achLlmCompTitle', org: 'achLlmCompOrg', desc: 'achLlmCompDesc', category: 'award', certificates: ['LLMcomp.jpg', 'developer_LLM.jpg'] },
    { title: 'achWorldModelTitle', org: 'achWorldModelOrg', desc: 'achWorldModelDesc', category: 'course', certificates: ['worldmodel.png'] },
    { title: 'achLlmTitle', org: 'achLlmOrg', desc: 'achLlmDesc', category: 'course', certificates: ['llm.png'] },
    { title: 'achRLTitle', org: 'achRLOrg', desc: 'achRLDesc', category: 'course', certificates: ['RL.png'] },
    { title: 'achGenModelTitle', org: 'achGenModelOrg', desc: 'achGenModelDesc', category: 'course', certificates: ['generate.png'] },
    { title: 'achFinanceTitle', org: 'achFinanceOrg', desc: 'achFinanceDesc', category: 'course', certificates: ['money.png'] },
    { title: 'achDLBasicTitle', org: 'achDLBasicOrg', desc: 'achDLBasicDesc', category: 'course', certificates: ['dl.png'] },
    { title: 'achGciTitle', org: 'achGciOrg', desc: 'achGciDesc', category: 'course', certificates: ['gci.png'] },
    { title: 'achAiEngTitle', org: 'achAiEngOrg', desc: 'achAiEngDesc', category: 'course', certificates: ['engineer.png'] },
    { title: 'achPhysicalAiTitle', org: 'achPhysicalAiOrg', desc: 'achPhysicalAiDesc', category: 'course', certificates: ['physicalai.png'] },
    { title: 'achAiSemiconductorTitle', org: 'achAiSemiconductorOrg', desc: 'achAiSemiconductorDesc', category: 'course', certificates: ['semiconductor.png'] },
    { title: 'achQuantumStudyTitle', org: 'achQuantumStudyOrg', desc: 'achQuantumStudyDesc', category: 'course', certificates: ['quantum.png'] },
    { title: 'achCompBehaviorSeminarTitle', org: 'achCompBehaviorSeminarOrg', desc: 'achCompBehaviorSeminarDesc', category: 'course' },
];

export const materials: { title: MessageKey; desc: MessageKey; href: string }[] = [
    { title: 'matPaperHacksTitle', desc: 'matPaperHacksDesc', href: 'https://github.com/K0909github/paper-hacks' },
    { title: 'matAtrPlanTitle', desc: 'matAtrPlanDesc', href: 'https://github.com/K0909github/ATR-research-plan' },
    { title: 'matQuantumDiamondTitle', desc: 'matQuantumDiamondDesc', href: 'https://github.com/K0909github/Quantum-diamond' },
    { title: 'matEegPlanTitle', desc: 'matEegPlanDesc', href: 'https://github.com/K0909github/electroencephalogram-analysis' },
    { title: 'matDlhacksTitle', desc: 'matDlhacksDesc', href: 'https://github.com/K0909github/graphmae2-Docker' },
    { title: 'matDlhacksConsciousTitle', desc: 'matDlhacksConsciousDesc', href: 'https://github.com/K0909github/consciousnessai-attention-schema-theory-' },
    { title: 'matThousandBrainsTitle', desc: 'matThousandBrainsDesc', href: 'https://github.com/K0909github/ThousandBrains' },
    { title: 'matBrainInspiredTitle', desc: 'matBrainInspiredDesc', href: 'https://github.com/K0909github/From-Brain-Inspired-Intelligence-to-Artificial-General-Intelligence' },
];
