// All facts here come from public sources (PyPI, GitHub READMEs, live deployments)
// or were stated by Manik directly. Edit this file to change site content.

export const links = {
  linkedin: 'https://www.linkedin.com/in/manik-bodamwad-814b331a6/',
  github: 'https://github.com/ManikBodamwad',
  pypi: 'https://pypi.org/user/ManikBodamwad/',
  // assembled at runtime so the address isn't sitting in the page as plain text
  email: ['manikwork24', 'gmail.com'].join('@'),
}

export const stats = [
  { value: 3, suffix: '', label: 'libraries published on PyPI' },
  { value: 8000, suffix: '+', label: 'downloads across them' },
  { value: 4, suffix: '', label: 'apps live on the web' },
  { value: 4, suffix: '×', label: 'Microsoft Azure certified' },
]

export const ticker = [
  'RAG evaluation',
  'LLM cost control',
  'Agentic systems',
  'Semantic caching',
  'AWS',
  'Azure',
  'Vector search',
  'CI/CD quality gates',
  'Observability',
  'Technology consulting',
]

export const experience = [
  {
    org: 'IIM Lucknow',
    role: 'MBA',
    when: '2026 – 2028',
    body: 'Pursuing an MBA while continuing to build and ship in the open.',
    highlight: null,
  },
  {
    org: 'PwC Advisory',
    role: 'Associate · AI-native financial transformation',
    when: 'Sep 2024 – May 2026 · Hyderabad',
    body: 'Nearly two years designing and delivering enterprise AI for large clients on AWS and Azure: feasibility studies, proofs of concept and production builds across several engagements.',
    points: [
      { k: 'Architecture', v: 'Serverless document AI, RAG, anomaly detection and agentic workflows' },
      { k: 'Advisory', v: 'AI feasibility and strategy across industries, with governance guardrails taken through client architecture reviews as PwC’s technical representative' },
      { k: 'Delivery', v: 'End-to-end AI builds across multiple engagements, including a 14-use-case, 10-week finance transformation for a Fortune 500 client' },
      { k: 'Leadership', v: 'Technical point of contact, mentoring a team of 10+ consultants' },
    ],
    highlight: 'Guardrails I designed shipped in a solution showcased at AWS re:Invent',
  },
  {
    org: 'Digibulls',
    role: 'Software internship',
    when: '2 months · 2023',
    body: 'Wrote production code during a two-month internship.',
    highlight: null,
  },
  {
    org: 'VJTI Mumbai',
    role: 'B.Tech · Electronics & Telecommunications',
    when: '2020 – 2024',
    body: 'Veermata Jijabai Technological Institute, founded in 1887 and one of India’s oldest engineering colleges. Electronics and telecommunications gave me the fundamentals under everything I build now.',
    points: [
      { k: 'Foundation', v: 'Signals, embedded systems and communications: how real hardware, data and software fit together' },
      { k: 'Project', v: 'Final-year IoT and machine-learning system for crop-disease detection, from farm sensors to a detection model' },
      { k: 'Direction', v: 'Moved from hardware into software and machine learning through projects and an internship' },
    ],
    highlight: null,
  },
]

// Client names are intentionally omitted. Numbers are limited to pilot scope.
export const cases = [
  {
    id: 'cash',
    kicker: 'Document AI · AWS',
    title: 'Cash application agent',
    context:
      'A Fortune 500 parent company reconciled customer payments by hand: scanned cheques, emailed remittances and gateway reports, all matched against ERP invoices.',
    built: [
      'Event-driven serverless pipeline on AWS (S3 triggers Lambda) with several asynchronous stages',
      'Splits multi-cheque PDFs, runs OCR plus LLM extraction, and scores every field for confidence',
      'Low-confidence documents go to a human review queue instead of guessing',
      'Rules engine for discounts, partial and duplicate payments, multi-invoice payments, credit notes and parent-child customers',
      'PostgreSQL with audit logging, ERP sync, and finance notifications',
    ],
    stack: ['AWS Lambda', 'S3', 'PostgreSQL', 'Python', 'OCR', 'LLM extraction'],
    flow: [
      { t: 'Cheques, remittances, gateway reports', k: 'in' },
      { t: 'Upload to S3 triggers Lambda' },
      { t: 'Split PDFs, OCR, LLM field extraction' },
      { t: 'Confidence score per field', note: 'Low confidence → human review queue' },
      { t: 'Rules engine: discounts, partials, duplicates, credit notes' },
      { t: 'PostgreSQL with audit trail' },
      { t: 'ERP sync and finance alerts', k: 'out' },
    ],
    impact: 'In the pilot, reconciliation moved from a manual multi-day cycle to minutes, with people only reviewing exceptions.',
  },
  {
    id: 'je',
    kicker: 'Anomaly detection · GenAI',
    title: 'Journal-entry anomaly platform',
    context:
      'Part of a 14-use-case finance transformation for a global manufacturer. Fixed-threshold rules flooded reviewers with false alarms and missed context.',
    built: [
      'Adaptive anomaly detection that learns from account, business-unit, seasonal and user posting behaviour instead of fixed limits',
      'Amazon Bedrock explains each flagged entry: why it looks wrong, the risk, and what to check next',
      'Personalized executive reports by level and department',
      'Dashboard with risk heatmaps, search and drill-down; serverless on AWS (Lambda, S3, SNS, SES)',
      'Acted as the AWS technical lead for the wider team and designed Bedrock Guardrails for an AI forecasting solution',
    ],
    stack: ['Amazon Bedrock', 'Lambda', 'S3', 'SNS / SES', 'ML', 'Guardrails'],
    flow: [
      { t: 'Journal entries from the ERP', k: 'in' },
      { t: 'Adaptive scoring: account, unit, season, user behaviour' },
      { t: 'Anomaly flagged?', note: 'Normal entries pass through untouched' },
      { t: 'Bedrock explains why, the risk and what to check', note: 'Guardrails on every response' },
      { t: 'Dashboard: risk heatmaps and drill-down' },
      { t: 'Executive reports and SNS / SES alerts', k: 'out' },
    ],
    impact: 'Designed for roughly 750K journal entries a year, scored in near real time.',
  },
  {
    id: 'capital',
    kicker: 'Agentic AI · Azure',
    title: 'Capital optimization agent',
    context:
      'At a Fortune 500 technology company, procurement commitments and project forecasts lived in separate SAP systems. Mismatches were chased by email.',
    built: [
      'An agent inside the client’s multi-agent platform that watches procurement and forecast changes',
      'Opens a Microsoft Teams conversation with the purchase-order owner to confirm or correct, then syncs the update',
      'RAG over procurement contracts (Azure AI Search plus Azure OpenAI) to answer payment, milestone and penalty questions',
      'Recommends moving under-used capital to higher-priority projects',
      'Teams bot and a React dashboard',
    ],
    stack: ['Azure OpenAI', 'Azure AI Search', 'RAG', 'Teams bot', 'React', 'SAP'],
    flow: [
      { t: 'SAP procurement commitments and forecasts', k: 'in' },
      { t: 'Agent detects a mismatch' },
      { t: 'Teams bot asks the PO owner to confirm', note: 'Owner confirms or corrects' },
      { t: 'RAG over contracts: payments, milestones, penalties' },
      { t: 'Recommends moving under-used capital' },
      { t: 'React dashboard and sync back to SAP', k: 'out' },
    ],
    impact: 'Pilot scope: 400–500 contracts and 100+ project forecasts.',
  },
]

export const certifications = ['DP-900', 'DP-203', 'DP-600', 'AZ-900']

export const libraries = [
  {
    name: 'llm-cost-track',
    downloads: '3,500+',
    pypi: 'https://pypi.org/project/llm-cost-track/',
    repo: 'https://github.com/ManikBodamwad/LLMTracker',
    blurb:
      'Tag any code path and see which feature burns your LLM budget. Tracks OpenAI, Anthropic and LiteLLM calls (sync, async, streaming), prices 50+ models including prompt caching, and fires per-feature budget alerts.',
  },
  {
    name: 'rag-eval-gate',
    downloads: '2,500+',
    pypi: 'https://pypi.org/project/rag-eval-gate/',
    repo: 'https://github.com/ManikBodamwad/RAG-EVAL',
    blurb:
      'A CI quality gate for RAG apps. Every pull request is scored with Ragas metrics and an LLM judge against thresholds, trends go to Grafana, and regressions fail the build.',
  },
  {
    name: 'agentic-sre-gateway',
    downloads: '2,000+',
    pypi: 'https://pypi.org/project/agentic-sre-gateway/',
    repo: 'https://github.com/ManikBodamwad/LLM-Latency-Cost-Router',
    blurb:
      'An SRE-style LLM gateway: complexity-based model routing, Redis semantic cache, timeout failover, a 50 req/min token-bucket limiter and Prometheus metrics.',
  },
]

export const projects = [
  {
    id: 'vectorlens',
    name: 'VectorLens',
    kicker: 'Vector search · 3D',
    live: 'https://hnsw-vector-search-visualizer.vercel.app/',
    repo: 'https://github.com/ManikBodamwad/HNSW_Vector_Search_Visualizer',
    blurb:
      'An interactive 3D visualization of the HNSW index that powers modern vector databases, built to the original Malkov specification with real layer-by-layer traversal.',
    facts: ['300-node graph', '10 semantic clusters', 'Binary-heap priority queue'],
    stack: ['React', 'Canvas', 'Vercel'],
  },
  {
    id: 'ecovault',
    name: 'EcoVault',
    kicker: 'Climate · Marketplace',
    live: 'https://ecovault-nu.vercel.app',
    repo: 'https://github.com/ManikBodamwad/EcoVault',
    blurb:
      'A trust-first voluntary carbon-credit and escrow marketplace for India, with a WebGL 3D interface, a buyer marketplace and an audit protocol for verification.',
    facts: ['Escrow-backed trades', 'WebGL 3D UI', 'Verification protocol'],
    stack: ['Next.js', 'Three.js', 'TypeScript'],
  },
  {
    id: 'nexus',
    name: 'Project NEXT',
    kicker: 'AI agent · TechTonic S8',
    live: 'https://hul-techtonic-prototype.vercel.app',
    repo: 'https://github.com/ManikBodamwad/TechTonic_AgentCase',
    blurb:
      'The TechTonic Season 8 champion submission: a precedent-driven brand-compliance agent that gates creative decisions against a semantic ledger of past marketing precedents.',
    facts: ['0.55 precedent gate', 'GO / HOLD decisions', 'Cross-stage compliance'],
    stack: ['Agents', 'Azure', 'Vercel'],
  },
  {
    id: 'alignment',
    name: 'Alignment Analyzer',
    kicker: 'RAG · Diagnostics',
    live: 'https://alignment-analyzer.vercel.app',
    repo: 'https://github.com/ManikBodamwad/Alignment_Analyzer',
    blurb:
      'An explainable organizational diagnostic. Upload research documents, extract classified evidence, and score how well a company’s structure matches what its stakeholders expect.',
    facts: ['10 stakeholder groups', '7 structure dimensions', 'Meta · Snap · Pinterest'],
    stack: ['Python', 'RAG', 'Vercel'],
  },
]

export const stack = [
  'Python',
  'TypeScript',
  'React',
  'Next.js',
  'Three.js',
  'AWS',
  'Azure',
  'Redis',
  'Prometheus',
  'Grafana',
  'GitHub Actions',
  'Vercel',
]
