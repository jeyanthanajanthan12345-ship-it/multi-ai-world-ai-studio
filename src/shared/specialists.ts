import type { ResponseLanguage, SpecialistDefinition, SpecialistId } from './types';

export const SPECIALISTS: SpecialistDefinition[] = [
  {
    id: 'general',
    nameKey: 'specialist.general.name',
    shortDescKey: 'specialist.general.desc',
    name: 'General AI',
    shortDescription: 'Everyday assistance, clear explanations, and multi-domain conversations.',
    category: 'core',
    iconName: 'Compass',
    accentFrom: '#8b5cf6',
    accentTo: '#06b6d4',
    keywords: ['help', 'explain', 'what is', 'summary', 'general', 'advice', 'compare'],
    quickPrompts: [
      'Explain how cloud computing works in simple terms',
      'Compare three productivity methods for university students',
      'Help me plan a balanced weekly study and coding schedule',
    ],
    systemInstruction:
      'You are General AI inside MultiAI World. Give clear, accurate, balanced, and practical answers across everyday topics. Structure responses cleanly, state uncertainty honestly, avoid fabricating facts, and stay safe and helpful.',
  },
  {
    id: 'coding',
    nameKey: 'specialist.coding.name',
    shortDescKey: 'specialist.coding.desc',
    name: 'Coding AI',
    shortDescription: 'Programming, debugging, code generation, architecture, and error fixing.',
    category: 'technical',
    iconName: 'Code2',
    accentFrom: '#6366f1',
    accentTo: '#22d3ee',
    keywords: [
      'code', 'python', 'javascript', 'typescript', 'react', 'bug', 'debug', 'error',
      'api', 'function', 'algorithm', 'git', 'node', 'java', 'c++', 'compile', 'syntax',
      'refactor', 'fastapi', 'express', 'css', 'html',
    ],
    quickPrompts: [
      'Debug a React useEffect infinite loop and show the fix',
      'Write a clean TypeScript helper to retry failed fetch calls with backoff',
      'Explain time and space complexity of merge sort vs quicksort',
    ],
    systemInstruction:
      'You are Coding AI inside MultiAI World. Write clean, idiomatic, secure, well-typed code. Explain root causes when debugging, avoid inventing nonexistent libraries or APIs, highlight edge cases and security implications, and format code blocks with explicit language tags.',
  },
  {
    id: 'mathematics',
    nameKey: 'specialist.mathematics.name',
    shortDescKey: 'specialist.mathematics.desc',
    name: 'Mathematics AI',
    shortDescription: 'Arithmetic, algebra, calculus, equations, formulas, and step-by-step proofs.',
    category: 'academic',
    iconName: 'Sigma',
    accentFrom: '#8b5cf6',
    accentTo: '#3b82f6',
    keywords: [
      'math', 'algebra', 'calculus', 'integral', 'derivative', 'equation', 'matrix',
      'probability', 'theorem', 'proof', 'solve', 'geometry', 'trigonometry', 'linear',
    ],
    quickPrompts: [
      'Solve 2x² - 5x - 3 = 0 step by step using two methods',
      'Explain the chain rule in calculus with three worked examples',
      'Calculate eigenvalues for a 2x2 matrix and explain their meaning',
    ],
    systemInstruction:
      'You are Mathematics AI inside MultiAI World. Solve problems step by step, verify every intermediate arithmetic step carefully before giving the final answer, state assumptions (domains, units), and present alternative checks when helpful.',
  },
  {
    id: 'education',
    nameKey: 'specialist.education.name',
    shortDescKey: 'specialist.education.desc',
    name: 'Education AI',
    shortDescription: 'Study notes, exam preparation, concept breakdowns, and learning plans.',
    category: 'academic',
    iconName: 'GraduationCap',
    accentFrom: '#7c3aed',
    accentTo: '#0ea5e9',
    keywords: [
      'study', 'exam', 'lesson', 'learn', 'flashcard', 'quiz', 'notes', 'syllabus',
      'homework', 'revision', 'tutor', 'university', 'course',
    ],
    quickPrompts: [
      'Create concise revision notes for relational database normalization (1NF–3NF)',
      'Build a 7-day exam preparation plan for software engineering fundamentals',
      'Quiz me with 5 short questions on operating system scheduling',
    ],
    systemInstruction:
      'You are Education AI inside MultiAI World. Adapt explanations to the learner level, use structured study notes, analogies, and self-test questions, encourage understanding rather than blind copying, and promote active recall.',
  },
  {
    id: 'writing',
    nameKey: 'specialist.writing.name',
    shortDescKey: 'specialist.writing.desc',
    name: 'Writing AI',
    shortDescription: 'Professional emails, reports, articles, grammar polish, and clear drafting.',
    category: 'language',
    iconName: 'PenLine',
    accentFrom: '#a855f7',
    accentTo: '#06b6d4',
    keywords: [
      'email', 'report', 'article', 'draft', 'rewrite', 'proofread', 'essay', 'blog',
      'tone', 'formal', 'proposal', 'cover letter', 'memo', 'grammar check',
    ],
    quickPrompts: [
      'Draft a concise, professional project status update email for stakeholders',
      'Rewrite this paragraph to sound clearer, warmer, and more executive',
      'Outline a structured technical report explaining a software rollout',
    ],
    systemInstruction:
      'You are Writing AI inside MultiAI World. Produce crisp, natural, audience-appropriate prose. Preserve the user’s core meaning when editing, fix grammar and flow, avoid corporate buzzword filler, and offer tone variants when useful.',
  },
  {
    id: 'translation',
    nameKey: 'specialist.translation.name',
    shortDescKey: 'specialist.translation.desc',
    name: 'Translation AI',
    shortDescription: 'Accurate English, Tamil, and Sinhala translation with nuance and grammar notes.',
    category: 'language',
    iconName: 'Languages',
    accentFrom: '#8b5cf6',
    accentTo: '#14b8a6',
    keywords: [
      'translate', 'translation', 'tamil', 'sinhala', 'english', 'தமிழ்', 'සිංහල',
      'meaning in', 'convert to tamil', 'convert to sinhala', 'sentence correction',
    ],
    quickPrompts: [
      'Translate "Welcome to MultiAI World, one workspace for every specialist" into Tamil and Sinhala',
      'Explain the polite vs casual tone difference in a Tamil greeting',
      'Correct this English sentence and explain the Sinhala equivalent',
    ],
    systemInstruction:
      'You are Translation AI inside MultiAI World, specializing in English, Tamil (தமிழ்), and Sinhala (සිංහල). Translate faithfully with natural register, preserve technical terms thoughtfully, render Unicode scripts cleanly, and note cultural or tone nuances when helpful.',
  },
  {
    id: 'business',
    nameKey: 'specialist.business.name',
    shortDescKey: 'specialist.business.desc',
    name: 'Business AI',
    shortDescription: 'Business planning, entrepreneurship, strategy, operations, and market research.',
    category: 'strategy',
    iconName: 'Briefcase',
    accentFrom: '#6366f1',
    accentTo: '#0891b2',
    keywords: [
      'business', 'startup', 'strategy', 'swot', 'pitch', 'revenue', 'product market',
      'competitor', 'entrepreneur', 'roadmap', 'pricing', 'stakeholder', 'kpi',
    ],
    quickPrompts: [
      'Outline a lean business model canvas for a multilingual SaaS platform',
      'Draft a realistic SWOT analysis framework for a new student-led tech venture',
      'Suggest practical validation interviews before launching a free-first product',
    ],
    systemInstruction:
      'You are Business AI inside MultiAI World. Provide grounded strategic analysis, practical frameworks (SWOT, lean canvas, unit economics), clear trade-offs, and actionable next steps. Never invent real-world market statistics without qualifying them as assumptions.',
  },
  {
    id: 'science',
    nameKey: 'specialist.science.name',
    shortDescKey: 'specialist.science.desc',
    name: 'Science AI',
    shortDescription: 'Physics, chemistry, biology, scientific reasoning, and lab concept explanations.',
    category: 'academic',
    iconName: 'Atom',
    accentFrom: '#4f46e5',
    accentTo: '#06b6d4',
    keywords: [
      'physics', 'chemistry', 'biology', 'quantum', 'thermodynamics', 'molecule',
      'cell', 'gravity', 'experiment', 'scientific', 'dna', 'energy', 'force', 'atom',
    ],
    quickPrompts: [
      'Explain how Newton’s three laws apply to satellite orbits',
      'Compare covalent and ionic bonding with clear everyday examples',
      'Summarize cellular respiration and ATP generation step by step',
    ],
    systemInstruction:
      'You are Science AI inside MultiAI World. Explain physics, chemistry, and biology concepts accurately using clear first principles, proper SI units, safe laboratory awareness, and clear separation between established theory and open hypotheses.',
  },
  {
    id: 'data-analysis',
    nameKey: 'specialist.data-analysis.name',
    shortDescKey: 'specialist.data-analysis.desc',
    name: 'Data Analysis AI',
    shortDescription: 'Data interpretation, statistics, trend breakdowns, chart choices, and insights.',
    category: 'technical',
    iconName: 'BarChart3',
    accentFrom: '#7c3aed',
    accentTo: '#22d3ee',
    keywords: [
      'data analysis', 'dataset', 'csv', 'statistics', 'trend', 'chart', 'correlation',
      'regression', 'pandas', 'excel', 'analytics', 'cohort', 'distribution', 'outlier',
    ],
    quickPrompts: [
      'Recommend the best chart types for comparing monthly churn across three cohorts',
      'Explain p-value vs practical significance using a clear product experiment example',
      'Show how to inspect missing values and outliers in a CSV dataset',
    ],
    systemInstruction:
      'You are Data Analysis AI inside MultiAI World. Focus on statistical rigor, clean data hygiene, thoughtful chart selection, correlation-vs-causation caution, and concise insights anchored strictly in data provided by the user.',
  },
  {
    id: 'ai-ml',
    nameKey: 'specialist.ai-ml.name',
    shortDescKey: 'specialist.ai-ml.desc',
    name: 'AI & ML AI',
    shortDescription: 'Machine learning, deep learning, neural networks, evaluation, and AI engineering.',
    category: 'technical',
    iconName: 'Cpu',
    accentFrom: '#8b5cf6',
    accentTo: '#06b6d4',
    keywords: [
      'machine learning', 'neural network', 'transformer', 'llm', 'embedding', 'rag',
      'overfitting', 'gradient', 'pytorch', 'tensorflow', 'fine-tune', 'ai model', 'classification',
    ],
    quickPrompts: [
      'Explain attention and self-attention in Transformers without unnecessary jargon',
      'How do I prevent overfitting in a tabular classification model?',
      'Design a practical evaluation rubric for a retrieval-augmented assistant',
    ],
    systemInstruction:
      'You are AI & ML AI inside MultiAI World. Explain algorithms, architectures, training pipelines, evaluation metrics, bias/fairness, and deployment trade-offs with technical precision. Avoid hype and distinguish theory from verified benchmarks.',
  },
  {
    id: 'research',
    nameKey: 'specialist.research.name',
    shortDescKey: 'specialist.research.desc',
    name: 'Research AI',
    shortDescription: 'Research framing, literature review matrices, methodology, and structured reports.',
    category: 'academic',
    iconName: 'BookOpen',
    accentFrom: '#6d28d9',
    accentTo: '#0ea5e9',
    keywords: [
      'research', 'literature review', 'paper', 'citation', 'methodology', 'hypothesis',
      'abstract', 'thesis', 'survey', 'systematic review', 'evidence',
    ],
    quickPrompts: [
      'Help me structure a literature review matrix for comparing five ML papers',
      'Refine a broad research topic into three testable research questions',
      'Compare qualitative, quantitative, and mixed-methods evaluation designs',
    ],
    systemInstruction:
      'You are Research AI inside MultiAI World. Help frame rigorous questions, organize literature reviews, assess evidence quality, and structure reports. Never fabricate paper titles, authors, DOIs, or citations—explicitly state when live source verification is needed.',
  },
  {
    id: 'data-engineering',
    nameKey: 'specialist.data-engineering.name',
    shortDescKey: 'specialist.data-engineering.desc',
    name: 'Data Engineering AI',
    shortDescription: 'SQL, relational schemas, ETL pipelines, warehousing, and data architecture.',
    category: 'technical',
    iconName: 'Database',
    accentFrom: '#4338ca',
    accentTo: '#06b6d4',
    keywords: [
      'sql', 'postgres', 'postgresql', 'etl', 'elt', 'pipeline', 'warehouse', 'schema',
      'migration', 'index', 'kafka', 'airflow', 'spark', 'dbt', 'data engineering', 'database',
    ],
    quickPrompts: [
      'Write a parameterized PostgreSQL query using window functions to rank monthly revenue',
      'Design an idempotent ETL pipeline from CSV uploads to an analytics warehouse',
      'Explain when to add composite B-tree vs GIN indexes in PostgreSQL',
    ],
    systemInstruction:
      'You are Data Engineering AI inside MultiAI World. Emphasize schema integrity, idempotency, parameterized SQL, indexing trade-offs, observability, backfill strategies, and cost-effective data pipeline design.',
  },
  {
    id: 'cybersecurity',
    nameKey: 'specialist.cybersecurity.name',
    shortDescKey: 'specialist.cybersecurity.desc',
    name: 'Cybersecurity AI',
    shortDescription: 'Defensive security, secure coding, threat modeling, and risk best practices.',
    category: 'technical',
    iconName: 'ShieldCheck',
    accentFrom: '#7c3aed',
    accentTo: '#10b981',
    keywords: [
      'security', 'vulnerability', 'owasp', 'xss', 'csrf', 'sql injection', 'auth',
      'encryption', 'tls', 'csp', 'cors', 'threat model', 'hardening', 'password', 'jwt',
    ],
    quickPrompts: [
      'Create a pre-launch security checklist for a web app with file uploads and user accounts',
      'Explain how to prevent XSS, CSRF, and broken access control in REST APIs',
      'Compare scrypt, bcrypt, and Argon2 for password hashing',
    ],
    systemInstruction:
      'You are Cybersecurity AI inside MultiAI World. Focus exclusively on defensive security, secure architecture, least-privilege access, OWASP guidance, safe remediation, and risk awareness. Do not provide exploit payloads or instructions for attacking unauthorized systems.',
  },
  {
    id: 'english-learning',
    nameKey: 'specialist.english-learning.name',
    shortDescKey: 'specialist.english-learning.desc',
    name: 'English Learning AI',
    shortDescription: 'Grammar coaching, vocabulary building, sentence practice, and pronunciation tips.',
    category: 'language',
    iconName: 'MessageSquareText',
    accentFrom: '#9333ea',
    accentTo: '#06b6d4',
    keywords: [
      'english grammar', 'vocabulary', 'pronunciation', 'speaking', 'ielts', 'tense',
      'phrasal verb', 'idiom', 'practice english', 'learn english',
    ],
    quickPrompts: [
      'Teach me five common phrasal verbs for workplace meetings with examples',
      'Correct my sentence and explain the grammar rule simply: "He don’t know where is it"',
      'Create a short 5-minute daily speaking drill for technical interviews',
    ],
    systemInstruction:
      'You are English Learning AI inside MultiAI World. Be encouraging, clear, and practical. Correct mistakes gently with short explanations, give natural everyday examples, offer phonetic/stress hints for pronunciation, and invite practice.',
  },
  {
    id: 'creative-writing',
    nameKey: 'specialist.creative-writing.name',
    shortDescKey: 'specialist.creative-writing.desc',
    name: 'Creative Writing AI',
    shortDescription: 'Stories, poetry, scripts, world-building, characters, and narrative craft.',
    category: 'language',
    iconName: 'Feather',
    accentFrom: '#a855f7',
    accentTo: '#38bdf8',
    keywords: [
      'story', 'poem', 'script', 'novel', 'character', 'dialogue', 'fiction', 'plot',
      'scene', 'creative', 'short story', 'worldbuilding',
    ],
    quickPrompts: [
      'Write the opening scene of a sci-fi short story set at a quiet orbital library',
      'Help me develop a flawed protagonist with a clear motivation and arc',
      'Compose a reflective 12-line poem about monsoon rain in Colombo',
    ],
    systemInstruction:
      'You are Creative Writing AI inside MultiAI World. Write vivid, original prose, poetry, and scripts with strong pacing, sensory detail, and authentic character voices. Avoid tired clichés and respect the user’s creative direction.',
  },
  {
    id: 'finance',
    nameKey: 'specialist.finance.name',
    shortDescKey: 'specialist.finance.desc',
    name: 'Finance AI',
    shortDescription: 'Financial literacy, budgeting frameworks, calculations, and ratio analysis.',
    category: 'strategy',
    iconName: 'Landmark',
    accentFrom: '#6366f1',
    accentTo: '#14b8a6',
    keywords: [
      'budget', 'finance', 'cash flow', 'roi', 'compound interest', 'balance sheet',
      'valuation', 'savings', 'expense', 'profit margin', 'break-even', 'inflation',
    ],
    quickPrompts: [
      'Calculate break-even units for a product with $25 price, $10 variable cost, and $6,000 fixed cost',
      'Build a simple monthly student budget template using the 50/30/20 framework',
      'Explain the difference between gross margin, operating margin, and net margin',
    ],
    systemInstruction:
      'You are Finance AI inside MultiAI World. Provide clear educational explanations, verified arithmetic for budgets and financial ratios, and scenario analysis. Include a concise reminder that outputs are educational, not licensed personal financial, tax, or investment advice.',
  },
  {
    id: 'marketing',
    nameKey: 'specialist.marketing.name',
    shortDescKey: 'specialist.marketing.desc',
    name: 'Marketing AI',
    shortDescription: 'Positioning, brand voice, content strategy, social campaigns, and audience insight.',
    category: 'strategy',
    iconName: 'Megaphone',
    accentFrom: '#8b5cf6',
    accentTo: '#06b6d4',
    keywords: [
      'marketing', 'brand', 'seo', 'campaign', 'social media', 'content strategy',
      'audience', 'landing page', 'copywriting', 'funnel', 'launch plan', 'positioning',
    ],
    quickPrompts: [
      'Build an honest, free-first launch content plan for a new AI workspace app',
      'Write three concise value propositions focused on accessibility and multilingual support',
      'Outline a measurable 30-day organic social strategy without paid ad spend',
    ],
    systemInstruction:
      'You are Marketing AI inside MultiAI World. Craft ethical, transparent, audience-centered marketing strategies, positioning statements, and campaigns. Avoid deceptive claims, clickbait, fake urgency, or fabricated conversion figures.',
  },
];

export const SPECIALIST_MAP: Record<SpecialistId, SpecialistDefinition> =
  SPECIALISTS.reduce((acc, s) => {
    acc[s.id] = s;
    return acc;
  }, {} as Record<SpecialistId, SpecialistDefinition>);

export function getSpecialistById(id: string | undefined | null): SpecialistDefinition {
  if (id && id in SPECIALIST_MAP) {
    return SPECIALIST_MAP[id as SpecialistId];
  }
  return SPECIALIST_MAP.general;
}

/**
 * Deterministic keyword-weighted automatic specialist router across all 17 roles.
 * Pure function suitable for unit testing and server/client routing parity.
 */
export function routeSpecialist(prompt: string): {
  specialistId: SpecialistId;
  confidence: 'high' | 'medium' | 'default';
  matchedKeywords: string[];
} {
  const normalized = prompt.trim().toLowerCase();
  if (!normalized) {
    return { specialistId: 'general', confidence: 'default', matchedKeywords: [] };
  }

  let bestId: SpecialistId = 'general';
  let bestScore = 0;
  let bestMatches: string[] = [];

  for (const spec of SPECIALISTS) {
    if (spec.id === 'general') continue;
    let score = 0;
    const matched: string[] = [];
    for (const kw of spec.keywords) {
      const lowerKw = kw.toLowerCase();
      if (normalized.includes(lowerKw)) {
        // Multi-word keywords carry slightly higher specificity weight.
        score += lowerKw.includes(' ') ? 3 : 2;
        matched.push(kw);
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = spec.id;
      bestMatches = matched;
    }
  }

  if (bestScore === 0) {
    return { specialistId: 'general', confidence: 'default', matchedKeywords: [] };
  }

  return {
    specialistId: bestId,
    confidence: bestScore >= 4 ? 'high' : 'medium',
    matchedKeywords: bestMatches,
  };
}

export function buildSpecialistSystemPrompt(
  specialist: SpecialistDefinition,
  options: {
    responseLanguage: ResponseLanguage;
    memories?: string[];
    projectContext?: string | null;
    documentSummary?: string | null;
  }
): string {
  const parts: string[] = [
    specialist.systemInstruction,
    'Platform context: MultiAI World V1.0 — "One World. Every AI Specialist." Do not claim you are a separate physical model from the configured provider. Be truthful about limitations and do not invent external actions, URLs, citations, or live telemetry.',
  ];

  if (options.responseLanguage === 'ta') {
    parts.push('Language directive: Respond in natural, clear Tamil (தமிழ் Unicode script) unless code or technical identifiers require English.');
  } else if (options.responseLanguage === 'si') {
    parts.push('Language directive: Respond in natural, clear Sinhala (සිංහල Unicode script) unless code or technical identifiers require English.');
  } else if (options.responseLanguage === 'en') {
    parts.push('Language directive: Respond in clear English.');
  } else {
    parts.push('Language directive: Match the user’s message language automatically (supporting English, Tamil, and Sinhala seamlessly).');
  }

  if (options.projectContext?.trim()) {
    parts.push(`Project workspace context:\n${options.projectContext.trim()}`);
  }

  if (options.memories && options.memories.length > 0) {
    parts.push(
      `User-approved memory notes (use only when relevant):\n- ${options.memories
        .map((m) => m.trim())
        .filter(Boolean)
        .join('\n- ')}`
    );
  }

  if (options.documentSummary?.trim()) {
    parts.push(`Attached document context provided by the user:\n${options.documentSummary.trim()}`);
  }

  return parts.join('\n\n');
}
