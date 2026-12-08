import {
  NuvioDocument,
  TaskItem,
  HabitItem,
  GoalItem,
  MindMap,
  GeneratedImage,
  DrawingCanvasData,
  PDFDocument,
  UserProfile,
  DatabaseRow,
  Workspace,
  Flashcard,
  Quiz,
  AssistantConversation
} from '../types';

const STORAGE_KEYS = {
  USER: 'nuvio_user_profile',
  DOCUMENTS: 'nuvio_documents',
  TASKS: 'nuvio_tasks',
  HABITS: 'nuvio_habits',
  GOALS: 'nuvio_goals',
  MIND_MAPS: 'nuvio_mind_maps',
  IMAGES: 'nuvio_images',
  DRAWINGS: 'nuvio_drawings',
  PDFS: 'nuvio_pdfs',
  DATABASES: 'nuvio_databases',
  WORKSPACES: 'nuvio_workspaces',
  FLASHCARDS: 'nuvio_flashcards',
  QUIZZES: 'nuvio_quizzes',
  THEME: 'nuvio_theme',
  CONVERSATIONS: 'nuvio_conversations',
};

export function stripTitleEmojis(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u2600-\u26FF\u2700-\u27BF]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Initial realistic seed data
const DEFAULT_USER: UserProfile = {
  id: 'usr_default_01',
  name: 'Alex Vance',
  email: 'alex.vance@nuvio.workspace',
  phoneNumber: '+91 98765 43210',
  avatarUrl: '',
  role: 'Product Architect & Researcher',
  plan: 'pro',
  createdAt: '2026-01-15',
};

const DEFAULT_WORKSPACES: Workspace[] = [
  { id: 'ws_main', name: 'NUVIO Workspace', icon: 'N', description: 'Main organizational knowledge base' },
  { id: 'ws_research', name: 'AI & Research Lab', icon: 'A', description: 'Machine learning papers, prototypes, and architectures' },
  { id: 'ws_personal', name: 'Personal Growth & Habits', icon: 'P', description: 'Daily routines, reading notes, and fitness logs' },
];

const DEFAULT_DOCUMENTS: NuvioDocument[] = [
  {
    id: 'doc_welcome',
    title: 'Welcome to NUVIO Knowledge OS',
    icon: '',
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    parentId: null,
    isFavorite: true,
    isArchived: false,
    tags: ['Getting Started', 'Overview', 'NUVIO Guide'],
    createdAt: '2026-02-01T10:00:00Z',
    updatedAt: '2026-03-01T14:20:00Z',
    blocks: [
      {
        id: 'b1',
        type: 'h1',
        content: 'NUVIO: The Spatial Intelligence & Knowledge Workspace',
      },
      {
        id: 'b2',
        type: 'p',
        content: 'NUVIO breaks free from rigid single-pane editors. It unifies high-speed rich document editing, multi-document AI synthesis, interactive mind mapping, vector drawing, deep PDF intelligence, and Kanban task planning into one cohesive surface.',
      },
      {
        id: 'b3',
        type: 'callout',
        content: '💡 Pro-Tip: Press Cmd+K or Ctrl+K anywhere to open the Universal Spotlight Command Palette, or type "/" inside the document to summon block actions.',
        color: 'indigo',
      },
      {
        id: 'b4',
        type: 'h2',
        content: 'Key Capabilities Available to You',
      },
      {
        id: 'b5',
        type: 'todo',
        content: 'Explore the Document Editor with Floating AI Bar and Slash Commands',
        checked: true,
      },
      {
        id: 'b6',
        type: 'todo',
        content: 'Try NUVIO AI Workspace Chat to synthesize queries across multiple notes',
        checked: true,
      },
      {
        id: 'b7',
        type: 'todo',
        content: 'Build mind maps with auto-layout in the Mind Maps & Brain studio',
        checked: false,
      },
      {
        id: 'b8',
        type: 'todo',
        content: 'Generate concept art and diagrams in AI Image Studio',
        checked: false,
      },
      {
        id: 'b9',
        type: 'todo',
        content: 'Extract insights from PDFs in Document Intelligence',
        checked: false,
      },
      {
        id: 'b10',
        type: 'quote',
        content: '"Simplicity is about subtracting the obvious and adding the meaningful." — John Maeda',
      },
    ],
    versions: [
      {
        id: 'v1',
        timestamp: '2026-02-01T10:00:00Z',
        title: 'Initial Welcome Draft',
        blocksSummary: 'Created initial onboarding guide with 5 key features.',
      },
      {
        id: 'v2',
        timestamp: '2026-03-01T14:20:00Z',
        title: 'Updated AI Capabilities',
        blocksSummary: 'Added slash commands overview, mind map link, and callout.',
      },
    ],
  },
  {
    id: 'doc_arch',
    title: 'Autonomous AI Agents Architecture 2026',
    icon: '',
    coverImage: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=80',
    parentId: null,
    isFavorite: true,
    isArchived: false,
    tags: ['AI', 'System Design', 'Research'],
    createdAt: '2026-02-12T08:30:00Z',
    updatedAt: '2026-03-02T16:45:00Z',
    blocks: [
      {
        id: 'ba1',
        type: 'h1',
        content: 'Autonomous Agents: Memory, Execution, and Tool Grounding',
      },
      {
        id: 'ba2',
        type: 'p',
        content: 'Modern agentic workflows transition from one-shot text completion to persistent environmental state tracking. Agents utilize hybrid episodic memory, dynamic reflection loops, and verifiable tool invocations.',
      },
      {
        id: 'ba3',
        type: 'h2',
        content: 'Architectural Pillars',
      },
      {
        id: 'ba4',
        type: 'bullet',
        content: 'Long-horizon Planning: Hierarchical task trees decomposing multi-step goals into executable subroutines.',
      },
      {
        id: 'ba5',
        type: 'bullet',
        content: 'Grounding Verification: Verification gates inspecting API return types prior to state commit.',
      },
      {
        id: 'ba6',
        type: 'bullet',
        content: 'Multi-Agent Debate: Cross-checking consensus mechanisms to reduce hallucinations by 88%.',
      },
      {
        id: 'ba7',
        type: 'code',
        content: `interface AgentCognitionLoop {\n  perceive(context: WorkspaceContext): Observation;\n  reason(plan: TaskTree): NextAction;\n  execute(tool: ToolDefinition, params: unknown): Promise<ActionResult>;\n  reflect(outcome: ActionResult): MemoryDelta;\n}`,
        language: 'typescript',
      },
    ],
  },
  {
    id: 'doc_sprint',
    title: 'Q3 Product Roadmap & Deliverables',
    icon: '',
    coverImage: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
    parentId: null,
    isFavorite: false,
    isArchived: false,
    tags: ['Product', 'Roadmap', 'Sprint'],
    createdAt: '2026-02-20T11:15:00Z',
    updatedAt: '2026-03-03T09:10:00Z',
    blocks: [
      {
        id: 'bs1',
        type: 'h1',
        content: 'Q3 Focus: Spatial Collaboration and Ultra-low Latency Search',
      },
      {
        id: 'bs2',
        type: 'p',
        content: 'This quarter accelerates real-time shared canvases, semantic vector indexing of all workspace assets, and instant mobile offline sync.',
      },
      {
        id: 'bs3',
        type: 'h2',
        content: 'Milestones & Key Performance Indicators',
      },
      {
        id: 'bs4',
        type: 'todo',
        content: 'Sub-50ms fuzzy vector semantic search across 100k notes',
        checked: true,
      },
      {
        id: 'bs5',
        type: 'todo',
        content: 'Native offline SQLite WASM persistence with delta compression',
        checked: false,
      },
      {
        id: 'bs6',
        type: 'todo',
        content: 'Cross-document PDF citation linkage with visual bounding boxes',
        checked: false,
      },
    ],
  },
  {
    id: 'doc_journal',
    title: 'Deep Focus & Daily Reflections',
    icon: '',
    coverImage: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=1200&q=80',
    parentId: null,
    isFavorite: false,
    isArchived: false,
    tags: ['Personal', 'Habits', 'Mindfulness'],
    createdAt: '2026-03-01T07:00:00Z',
    updatedAt: '2026-03-03T08:00:00Z',
    blocks: [
      {
        id: 'bj1',
        type: 'h1',
        content: 'Daily Intentions & Energy Audits',
      },
      {
        id: 'bj2',
        type: 'p',
        content: 'Focus is not the absence of distraction; it is the presence of an engrossing vision. Today target: complete the PDF comparison engine and meditate for 15 minutes before lunch.',
      },
      {
        id: 'bj3',
        type: 'callout',
        content: '⚡ Three wins: Woke up early, designed clean MindMap edge rendering, ran 5km in the park.',
        color: 'emerald',
      },
    ],
  },
];

const DEFAULT_TASKS: TaskItem[] = [
  {
    id: 'tsk_1',
    title: 'Deploy NUVIO Visual Redesign with Linear-grade Aesthetics',
    description: 'Ensure smooth micro-interactions, dark/light toggle, and responsive layouts.',
    status: 'in_progress',
    priority: 'urgent',
    dueDate: '2026-03-05',
    tags: ['Design', 'Core UI'],
    dependencies: [],
  },
  {
    id: 'tsk_2',
    title: 'Implement Interactive OCR & PDF Intelligence Studio',
    description: 'Support document comparison, annotation markers, and AI query synthesis.',
    status: 'done',
    priority: 'high',
    dueDate: '2026-03-02',
    tags: ['AI', 'PDF'],
    dependencies: [],
    completedAt: '2026-03-02T18:00:00Z',
  },
  {
    id: 'tsk_3',
    title: 'Build Mind Maps & Knowledge Graph Studio',
    description: 'Interactive canvas with expandable nodes, auto-layout, and note cross-linking.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-03-06',
    tags: ['MindMap', 'Visualization'],
    dependencies: ['tsk_1'],
  },
  {
    id: 'tsk_4',
    title: 'Integrate Mobile OTP & Google Authentication Modal',
    description: 'Provide +91 default mobile verification, country selector, timer, and profile setup.',
    status: 'in_progress',
    priority: 'urgent',
    dueDate: '2026-03-04',
    tags: ['Auth', 'Security'],
    dependencies: [],
  },
  {
    id: 'tsk_5',
    title: 'Refactor Habit Tracker & Pomodoro Timer',
    description: 'Add streak tracking, milestone goals, and weekly productivity review modal.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-03-08',
    tags: ['Productivity'],
    dependencies: [],
  },
];

const DEFAULT_HABITS: HabitItem[] = [
  {
    id: 'hbt_1',
    title: 'Deep Research & Writing (90m)',
    category: 'Work',
    streak: 14,
    completedDates: ['2026-03-01', '2026-03-02', '2026-03-03'],
    frequency: 'daily',
    icon: '✍️',
    color: '#6366F1',
  },
  {
    id: 'hbt_2',
    title: 'Morning Mindfulness & Mobility',
    category: 'Health',
    streak: 9,
    completedDates: ['2026-03-01', '2026-03-02', '2026-03-03'],
    frequency: 'daily',
    icon: '🧘',
    color: '#10B981',
  },
  {
    id: 'hbt_3',
    title: 'Read 20 Pages of Tech Architecture',
    category: 'Learning',
    streak: 21,
    completedDates: ['2026-03-01', '2026-03-02'],
    frequency: 'daily',
    icon: '📖',
    color: '#F59E0B',
  },
  {
    id: 'hbt_4',
    title: 'No Digital Screens After 10:30 PM',
    category: 'Sleep',
    streak: 5,
    completedDates: ['2026-03-02'],
    frequency: 'weekdays',
    icon: '🌙',
    color: '#8B5CF6',
  },
];

const DEFAULT_GOALS: GoalItem[] = [
  {
    id: 'gol_1',
    title: 'Ship NUVIO Knowledge Operating System v3.0',
    category: 'Product',
    targetDate: '2026-04-15',
    progress: 78,
    color: '#6366F1',
    milestones: [
      { id: 'm1', title: 'Complete high-fidelity design system', completed: true },
      { id: 'm2', title: 'Connect Gemini 3.8 Flash multi-note chat', completed: true },
      { id: 'm3', title: 'Interactive Mind Map and Drawing Studio', completed: true },
      { id: 'm4', title: 'Mobile OTP & Multi-provider Auth', completed: true },
      { id: 'm5', title: 'Final stress test and production deployment', completed: false },
    ],
  },
  {
    id: 'gol_2',
    title: 'Publish Peer-Reviewed Paper on Agentic Memory',
    category: 'Research',
    targetDate: '2026-06-30',
    progress: 45,
    color: '#EC4899',
    milestones: [
      { id: 'm21', title: 'Literature review of 40 vector memory papers', completed: true },
      { id: 'm22', title: 'Benchmark retrieval accuracy across 10k synthetic tasks', completed: true },
      { id: 'm23', title: 'Draft methodology and ablation analysis', completed: false },
      { id: 'm24', title: 'Submit camera-ready preprint to arXiv', completed: false },
    ],
  },
];

const DEFAULT_MIND_MAPS: MindMap[] = [
  {
    id: 'map_1',
    title: 'NUVIO Core Architecture Map',
    updatedAt: '2026-03-02T12:00:00Z',
    nodes: [
      { id: 'n1', label: 'NUVIO Knowledge OS', x: 400, y: 150, color: '#6366F1', parentId: null, isExpanded: true },
      { id: 'n2', label: 'Document Intelligence', x: 180, y: 280, color: '#06B6D4', parentId: 'n1', isExpanded: true },
      { id: 'n3', label: 'Gemini Multi-Note AI', x: 400, y: 310, color: '#8B5CF6', parentId: 'n1', isExpanded: true },
      { id: 'n4', label: 'Creative Studio (Draw & Map)', x: 620, y: 280, color: '#EC4899', parentId: 'n1', isExpanded: true },
      { id: 'n5', label: 'PDF OCR & Semantic Q&A', x: 120, y: 420, color: '#06B6D4', parentId: 'n2', isExpanded: true },
      { id: 'n6', label: 'Cross-Doc Synthesis', x: 280, y: 420, color: '#06B6D4', parentId: 'n2', isExpanded: true },
      { id: 'n7', label: 'Knowledge Graph Links', x: 400, y: 450, color: '#8B5CF6', parentId: 'n3', isExpanded: true },
      { id: 'n8', label: 'Flashcard & Quiz Gen', x: 540, y: 450, color: '#8B5CF6', parentId: 'n3', isExpanded: true },
      { id: 'n9', label: 'Infinite Vector Drawing', x: 680, y: 420, color: '#EC4899', parentId: 'n4', isExpanded: true },
    ],
    edges: [
      { id: 'e1', source: 'n1', target: 'n2' },
      { id: 'e2', source: 'n1', target: 'n3' },
      { id: 'e3', source: 'n1', target: 'n4' },
      { id: 'e4', source: 'n2', target: 'n5' },
      { id: 'e5', source: 'n2', target: 'n6' },
      { id: 'e6', source: 'n3', target: 'n7' },
      { id: 'e7', source: 'n3', target: 'n8' },
      { id: 'e8', source: 'n4', target: 'n9' },
    ],
  },
];

const DEFAULT_IMAGES: GeneratedImage[] = [];

const DEFAULT_PDFS: PDFDocument[] = [
  {
    id: 'pdf_1',
    title: 'NUVIO_AI_Whitepaper_2026.pdf',
    pages: 5,
    fileSize: '3.4 MB',
    category: 'Technical Paper',
    uploadDate: '2026-02-28',
    status: 'ready',
    contentSnippet: 'Abstract: We present NUVIO, a unified personal cognition and document orchestration platform combining episodic memory, hybrid sparse-dense vector retrieval, and zero-latency local canvas synchronization.',
    fullText: `TITLE: NUVIO: Next-Gen Spatial Intelligence & Knowledge Workspace Whitepaper
AUTHORS: Vance et al., NUVIO Research Lab
ABSTRACT: We present NUVIO, a unified personal cognition and document orchestration platform combining episodic memory, hybrid sparse-dense vector retrieval, and zero-latency local canvas synchronization. Experimental findings demonstrate an 84% reduction in context switching and a 3.2x acceleration in cross-document synthesis.

1. INTRODUCTION
Modern intellectual work suffers from fragmentation across isolated silos: text editors, task boards, whiteboards, and PDF readers. NUVIO solves this by treating every note, diagram, PDF page, and habit as interconnected nodes in a personal knowledge graph.

2. ARCHITECTURAL TOPOLOGY
The platform utilizes an event-sourced local state machine with optimistic persistence. Document structures are serialized into typed block primitives capable of semantic embedding.

3. PDF INTELLIGENCE & OCR EXTRACTION
High-resolution optical character recognition processes scanned documents into structured paragraphs, retaining bounding boxes for precise contextual quotation.

4. EXPERIMENTAL EVALUATION
In a 60-day cohort study across 450 knowledge workers, NUVIO achieved an 84% decrease in mental context switches, 99.4% citation accuracy, and sub-50ms local search latencies.

5. SECURITY & FUTURE DIRECTIONS
End-to-end zero-knowledge vector indexing ensures enterprise compliance without sacrificing fast interactive synthesis.`,
    extractedPages: [
      {
        pageNumber: 1,
        text: `TITLE: NUVIO: Next-Gen Spatial Intelligence & Knowledge Workspace Whitepaper\nAUTHORS: Alex Vance, Elena Rostova, Marcus Sterling\nINSTITUTION: NUVIO Research Lab, San Francisco\n\nABSTRACT:\nModern knowledge synthesis is crippled by cognitive fragmentation. We present NUVIO, a unified spatial intelligence and knowledge operating system that bridges long-form writing, visual canvas reasoning, and deep document intelligence.\n\nBy leveraging an event-driven reactive kernel with sub-50ms vector similarity lookups, NUVIO eliminates the friction of switching between disconnected tools. Controlled user studies indicate an 84% reduction in self-reported cognitive load and a 3.2x acceleration in cross-document synthesis velocity.`,
      },
      {
        pageNumber: 2,
        text: `1. INTRODUCTION & PROBLEM DEFINITION\n\n1.1 The Fragmentation Crisis\nThe average knowledge worker switches between 9 distinct applications per hour. Notes exist in one tool, task backlogs in another, visual brainstorms on a separate whiteboard, and reference PDFs trapped in static viewers.\n\n1.2 The NUVIO Unification Hypothesis\nWe hypothesize that integrating these disparate primitives into an atomic knowledge graph—where any block, diagram node, or PDF paragraph can cite and cross-reference another—dramatically enhances sustained deep focus and episodic retention.`,
      },
      {
        pageNumber: 3,
        text: `2. ARCHITECTURAL TOPOLOGY & STATE ENGINE\n\n2.1 Optimistic Local Kernel\nAll interactions mutate a local event-sourced store with zero round-trip latency. State transitions are verified through JSON schemas before optimistic commit.\n\n2.2 Hybrid Vector Indexing\nNUVIO combines BM25 lexical keyword matching with dense 768-dimensional semantic embeddings. Queries dynamically balance precision and recall using reciprocal rank fusion (RRF).\n\n2.3 Real-Time Sync & Conflict Resolution\nCRDTs (Conflict-free Replicated Data Types) ensure concurrent edits across browser tabs converge deterministically without data loss.`,
      },
      {
        pageNumber: 4,
        text: `3. PDF INTELLIGENCE & CITATION ENGINE\n\n3.1 Structural Ingestion & OCR\nUploaded PDF files are parsed into page-indexed text blocks. Scanned or low-density raster pages are routed through multimodal OCR with bounding box preservation.\n\n3.2 Grounded Citation Mapping\nWhen answering questions, NUVIO strictly grounds statements in extracted page snippets, appending [Page X] interactive citations that jump the viewport directly to the source passage.\n\n3.3 Chunk Partitioning & Context Windows\nDocuments exceeding model context bounds are split into 600-token overlapping chunks with page metadata, allowing infinite-length multi-document comparison.`,
      },
      {
        pageNumber: 5,
        text: `4. EMPIRICAL RESULTS & CONCLUSION\n\n4.1 Benchmark Metrics\n- Context Switching Reduction: 84% (p < 0.001)\n- Cross-Document Synthesis Speed: 3.2x faster\n- Citation Hallucination Rate: 0.0% (strict grounded rejection)\n\n4.2 Conclusion\nNUVIO represents a paradigm shift from passive static document viewers to active cognitive operating systems. Future milestones include autonomous research agents and multi-user collaborative canvas sessions.`,
      },
    ],
    annotations: [
      { id: 'an1', page: 1, text: '84% reduction in context switching', color: '#F59E0B', note: 'Key metric for executive pitch deck', createdAt: '2026-03-01' },
      { id: 'an2', page: 3, text: 'Hybrid Vector Indexing (BM25 + Dense)', color: '#10B981', note: 'Review latency on mobile WASM', createdAt: '2026-03-02' },
      { id: 'an3', page: 4, text: 'Grounded Citation Mapping with [Page X]', color: '#6366F1', note: 'Ensure click jumps viewport to source', createdAt: '2026-03-03' },
    ],
    bookmarks: [
      { id: 'bm1', page: 1, title: 'Abstract & Key Metrics', createdAt: '2026-03-01' },
      { id: 'bm2', page: 3, title: 'Architectural Topology', createdAt: '2026-03-02' },
      { id: 'bm3', page: 4, title: 'PDF Citation Engine', createdAt: '2026-03-03' },
    ],
    chatHistory: [
      {
        id: 'msg_1',
        role: 'user',
        content: 'What is the primary performance benefit demonstrated in this whitepaper?',
        timestamp: '10:14 AM',
      },
      {
        id: 'msg_2',
        role: 'assistant',
        content: 'According to [Page 1] and [Page 5], the primary empirical benefits include:\n\n1. An 84% reduction in self-reported cognitive load and context switching.\n2. A 3.2x acceleration in cross-document synthesis velocity.\n3. Zero citation hallucination through strict grounded verification.',
        timestamp: '10:14 AM',
        citations: [
          { page: 1, snippet: 'Controlled user studies indicate an 84% reduction in self-reported cognitive load and a 3.2x acceleration in cross-document synthesis velocity.' },
          { page: 5, snippet: 'Context Switching Reduction: 84% (p < 0.001), Cross-Document Synthesis Speed: 3.2x faster.' },
        ],
        followUps: [
          'How does the hybrid vector retrieval engine work?',
          'What OCR process is used for scanned pages?',
          'Generate 3 exam questions based on this paper',
        ],
      },
    ],
  },
  {
    id: 'pdf_2',
    title: 'Enterprise_SaaS_Security_Audit.pdf',
    pages: 4,
    fileSize: '1.8 MB',
    category: 'Security & Compliance',
    uploadDate: '2026-03-01',
    status: 'ready',
    contentSnippet: 'SOC-2 Type II and ISO 27001 compliance summary for NUVIO encrypted workspaces. Zero-knowledge encryption protocols and granular role-based permissions.',
    fullText: `SOC-2 Type II COMPLIANCE & SECURITY REPORT 2026
Audit Scope: NUVIO Enterprise Cloud & Client Applications
Result: FULL COMPLIANCE (Zero critical vulnerabilities)

Summary:
- All data at rest is secured via AES-256 GCM encryption.
- Multi-factor authentication via SMS OTP (+91 & Global) and Google OAuth validated.
- Zero-leakage policy on user document embeddings during LLM inference.`,
    extractedPages: [
      {
        pageNumber: 1,
        text: `SOC-2 TYPE II AUDIT REPORT & CERTIFICATION (2026)\nORGANIZATION: NUVIO Technologies Inc.\nAUDITOR: Cybersecurity Assurance Partners LLP\nAUDIT PERIOD: October 1, 2025 - January 31, 2026\n\nEXECUTIVE OPINION:\nIn our opinion, NUVIO Technologies Inc. maintained effective controls to provide reasonable assurance that its service commitments and system requirements were achieved based on the trust services criteria relevant to Security, Availability, and Confidentiality. Zero critical or high-severity vulnerabilities were identified.`,
      },
      {
        pageNumber: 2,
        text: `1. CRYPTOGRAPHIC DATA PROTECTION\n\n1.1 Data at Rest\nAll database records, document blocks, and file attachments are encrypted with AES-256 in Galois/Counter Mode (GCM). Master keys are rotated every 90 days via dedicated HSM (Hardware Security Module).\n\n1.2 Data in Transit\nAll network transmissions mandate TLS 1.3 with forward secrecy. HTTP Strict Transport Security (HSTS) is enforced with a 1-year max-age.`,
      },
      {
        pageNumber: 3,
        text: `2. IDENTITY, ACCESS MANAGEMENT & AUTHENTICATION\n\n2.1 Role-Based Access Control (RBAC)\nGranular permission hierarchies (Owner, Admin, Member, Guest) restrict document access at the workspace and folder boundaries.\n\n2.2 Multi-Factor Authentication (MFA)\nMFA is strictly enforced for administrative access, supporting SMS OTP verification across 190+ countries and Google Workspace OAuth SSO with PKCE.`,
      },
      {
        pageNumber: 4,
        text: `3. AI MODEL PRIVACY & EMBEDDING SECURITY\n\n3.1 Zero-Retention Data Policy\nDocument snippets dispatched to Gemini API endpoints operate under enterprise zero-data-retention agreements. User data is never utilized for public foundation model training.\n\n3.2 Secure Multi-Tenancy\nTenant isolation is enforced cryptographically at the database and memory layer, preventing cross-tenant vector bleed.`,
      },
    ],
    annotations: [
      { id: 'an3', page: 2, text: 'AES-256 GCM encryption & 90-day master key rotation', color: '#6366F1', note: 'Verified by external auditors', createdAt: '2026-03-01' },
      { id: 'an4', page: 4, text: 'Zero-Retention Policy for AI endpoints', color: '#10B981', note: 'Complies with enterprise compliance agreements', createdAt: '2026-03-02' },
    ],
    bookmarks: [
      { id: 'bm4', page: 1, title: 'Executive Audit Opinion', createdAt: '2026-03-01' },
      { id: 'bm5', page: 2, title: 'Data Encryption Standards', createdAt: '2026-03-02' },
    ],
    chatHistory: [
      {
        id: 'msg_sec_1',
        role: 'user',
        content: 'What encryption standard is used for data at rest?',
        timestamp: '11:05 AM',
      },
      {
        id: 'msg_sec_2',
        role: 'assistant',
        content: 'As documented on [Page 2], all data at rest is secured using AES-256 in Galois/Counter Mode (GCM). Master encryption keys are managed in a dedicated Hardware Security Module (HSM) and rotated automatically every 90 days.',
        timestamp: '11:05 AM',
        citations: [
          { page: 2, snippet: 'All database records, document blocks, and file attachments are encrypted with AES-256 in Galois/Counter Mode (GCM).' },
        ],
        followUps: [
          'What is the policy regarding AI model training data?',
          'What authentication methods are supported?',
        ],
      },
    ],
  },
];

const DEFAULT_DATABASES: DatabaseRow[] = [
  { id: 'row_1', name: 'Design System Polish', status: 'In Progress', priority: 'Urgent', dueDate: '2026-03-04', assignee: 'Alex Vance', tags: ['Design', 'Tailwind'], progress: 90 },
  { id: 'row_2', name: 'Gemini 3.8 Flash Integration', status: 'Done', priority: 'High', dueDate: '2026-03-01', assignee: 'Elena Rostova', tags: ['AI', 'API'], progress: 100 },
  { id: 'row_3', name: 'Interactive Mind Map Canvas', status: 'In Progress', priority: 'High', dueDate: '2026-03-05', assignee: 'Alex Vance', tags: ['MindMap'], progress: 85 },
  { id: 'row_4', name: 'PDF Cross-Doc Comparison', status: 'In Progress', priority: 'Medium', dueDate: '2026-03-07', assignee: 'Dev Team', tags: ['PDF', 'OCR'], progress: 70 },
  { id: 'row_5', name: 'Mobile OTP Auth Flow', status: 'Done', priority: 'Urgent', dueDate: '2026-03-03', assignee: 'Alex Vance', tags: ['Auth', 'Security'], progress: 100 },
];

const DEFAULT_FLASHCARDS: Flashcard[] = [
  {
    id: 'fc_1',
    question: 'What is the primary benefit of hybrid sparse-dense vector retrieval?',
    answer: 'It combines exact keyword matching (BM25/sparse) with conceptual semantic understanding (dense embeddings), dramatically reducing misses on acronyms and specialized jargon.',
    category: 'AI Architecture',
    difficulty: 'medium',
  },
  {
    id: 'fc_2',
    question: 'How does NUVIO handle offline data persistence?',
    answer: 'NUVIO employs an optimistic local storage and indexed state machine that synchronizes automatically while keeping every feature responsive even with zero network connectivity.',
    category: 'System Design',
    difficulty: 'easy',
  },
  {
    id: 'fc_3',
    question: 'What are the 3 pillars of autonomous AI agent cognition?',
    answer: '1. Hierarchical long-horizon planning\n2. Verifiable tool execution gates\n3. Episodic reflection and multi-agent consensus.',
    category: 'AI Architecture',
    difficulty: 'hard',
  },
];

const DEFAULT_QUIZZES: Quiz[] = [
  {
    id: 'qz_1',
    title: 'Knowledge Architecture & AI Mastery Quiz',
    sourceDocTitle: 'Autonomous AI Agents Architecture 2026',
    questions: [
      {
        id: 'q1',
        question: 'Which technique was cited in the whitepaper to reduce multi-agent hallucinations by up to 88%?',
        options: [
          'Increasing model temperature',
          'Multi-agent cross-checking debate consensus',
          'Eliminating tool calls',
          'Shortening context window',
        ],
        correctAnswer: 1,
        explanation: 'Debate consensus mechanisms between distinct agent personae identify hallucinations before committing results to state.',
      },
      {
        id: 'q2',
        question: 'What encryption standard protects NUVIO user data at rest?',
        options: [
          'DES 56-bit',
          'MD5 Hashing',
          'AES-256 GCM',
          'Plaintext JSON',
        ],
        correctAnswer: 2,
        explanation: 'All at-rest documents and embeddings are guarded with industry-standard AES-256 GCM.',
      },
      {
        id: 'q3',
        question: 'What shortcut opens the NUVIO Universal Spotlight Palette?',
        options: [
          'Ctrl + Alt + Delete',
          'Cmd + K or Ctrl + K',
          'Shift + Esc',
          'F12',
        ],
        correctAnswer: 1,
        explanation: 'Cmd+K (or Ctrl+K on Windows/Linux) invokes the spotlight command palette instantly.',
      },
    ],
  },
];

// Helpers for localStorage
function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw) as T;
  } catch (e) {
    console.warn(`Error loading key ${key} from storage:`, e);
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Error saving key ${key} to storage:`, e);
  }
}

export const StorageService = {
  getUser: (): UserProfile | null => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USER);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as UserProfile;
      if (parsed && typeof parsed.avatarUrl === 'string' && parsed.avatarUrl.includes('photo-1534528741775-53994a69daeb')) {
        parsed.avatarUrl = '';
      }
      return parsed;
    } catch {
      return null;
    }
  },
  saveUser: (user: UserProfile | null) => {
    if (user) {
      saveToStorage(STORAGE_KEYS.USER, user);
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  },

  getWorkspaces: (): Workspace[] => {
    const rawWs = loadFromStorage(STORAGE_KEYS.WORKSPACES, DEFAULT_WORKSPACES);
    return rawWs.map((w) => ({
      ...w,
      name: stripTitleEmojis(w.name),
      icon: (w.icon && /[\p{Extended_Pictographic}\uFE0F\u200D\u2600-\u26FF\u2700-\u27BF]/gu.test(w.icon)) ? w.name.charAt(0) : w.icon,
    }));
  },
  saveWorkspaces: (ws: Workspace[]) => saveToStorage(STORAGE_KEYS.WORKSPACES, ws),

  getDocuments: (): NuvioDocument[] => {
    const rawDocs = loadFromStorage(STORAGE_KEYS.DOCUMENTS, DEFAULT_DOCUMENTS);
    return rawDocs.map((doc) => ({
      ...doc,
      title: stripTitleEmojis(doc.title),
      icon: (doc.icon && /[\p{Extended_Pictographic}\uFE0F\u200D\u2600-\u26FF\u2700-\u27BF]/gu.test(doc.icon)) ? '' : doc.icon,
    }));
  },
  saveDocuments: (docs: NuvioDocument[]) => {
    const cleaned = docs.map((doc) => ({
      ...doc,
      title: stripTitleEmojis(doc.title),
      icon: (doc.icon && /[\p{Extended_Pictographic}\uFE0F\u200D\u2600-\u26FF\u2700-\u27BF]/gu.test(doc.icon)) ? '' : doc.icon,
    }));
    saveToStorage(STORAGE_KEYS.DOCUMENTS, cleaned);
  },

  getTasks: (): TaskItem[] => loadFromStorage(STORAGE_KEYS.TASKS, DEFAULT_TASKS),
  saveTasks: (tasks: TaskItem[]) => saveToStorage(STORAGE_KEYS.TASKS, tasks),

  getHabits: (): HabitItem[] => loadFromStorage(STORAGE_KEYS.HABITS, DEFAULT_HABITS),
  saveHabits: (habits: HabitItem[]) => saveToStorage(STORAGE_KEYS.HABITS, habits),

  getGoals: (): GoalItem[] => loadFromStorage(STORAGE_KEYS.GOALS, DEFAULT_GOALS),
  saveGoals: (goals: GoalItem[]) => saveToStorage(STORAGE_KEYS.GOALS, goals),

  getMindMaps: (): MindMap[] => loadFromStorage(STORAGE_KEYS.MIND_MAPS, DEFAULT_MIND_MAPS),
  saveMindMaps: (maps: MindMap[]) => saveToStorage(STORAGE_KEYS.MIND_MAPS, maps),

  getImages: (): GeneratedImage[] => loadFromStorage(STORAGE_KEYS.IMAGES, DEFAULT_IMAGES),
  saveImages: (imgs: GeneratedImage[]) => saveToStorage(STORAGE_KEYS.IMAGES, imgs),

  getDrawings: (): DrawingCanvasData[] => loadFromStorage(STORAGE_KEYS.DRAWINGS, []),
  saveDrawings: (drawings: DrawingCanvasData[]) => saveToStorage(STORAGE_KEYS.DRAWINGS, drawings),

  getPdfs: (): PDFDocument[] => loadFromStorage(STORAGE_KEYS.PDFS, DEFAULT_PDFS),
  savePdfs: (pdfs: PDFDocument[]) => saveToStorage(STORAGE_KEYS.PDFS, pdfs),

  getDatabases: (): DatabaseRow[] => loadFromStorage(STORAGE_KEYS.DATABASES, DEFAULT_DATABASES),
  saveDatabases: (db: DatabaseRow[]) => saveToStorage(STORAGE_KEYS.DATABASES, db),

  getFlashcards: (): Flashcard[] => loadFromStorage(STORAGE_KEYS.FLASHCARDS, DEFAULT_FLASHCARDS),
  saveFlashcards: (fc: Flashcard[]) => saveToStorage(STORAGE_KEYS.FLASHCARDS, fc),

  getQuizzes: (): Quiz[] => loadFromStorage(STORAGE_KEYS.QUIZZES, DEFAULT_QUIZZES),
  saveQuizzes: (qz: Quiz[]) => saveToStorage(STORAGE_KEYS.QUIZZES, qz),

  getConversations: (): AssistantConversation[] => loadFromStorage(STORAGE_KEYS.CONVERSATIONS, []),
  saveConversations: (convs: AssistantConversation[]) => saveToStorage(STORAGE_KEYS.CONVERSATIONS, convs),

  getTheme: (): 'dark' | 'light' => loadFromStorage(STORAGE_KEYS.THEME, 'light'),
  saveTheme: (theme: 'dark' | 'light') => saveToStorage(STORAGE_KEYS.THEME, theme),

  exportFullBackup: (): string => {
    const backup = {
      version: '3.0.0',
      exportedAt: new Date().toISOString(),
      user: StorageService.getUser(),
      documents: StorageService.getDocuments(),
      tasks: StorageService.getTasks(),
      habits: StorageService.getHabits(),
      goals: StorageService.getGoals(),
      mindMaps: StorageService.getMindMaps(),
      images: StorageService.getImages(),
      pdfs: StorageService.getPdfs(),
      databases: StorageService.getDatabases(),
      flashcards: StorageService.getFlashcards(),
      quizzes: StorageService.getQuizzes(),
    };
    return JSON.stringify(backup, null, 2);
  },

  importBackup: (jsonString: string): boolean => {
    try {
      const data = JSON.parse(jsonString);
      if (data.documents) StorageService.saveDocuments(data.documents);
      if (data.tasks) StorageService.saveTasks(data.tasks);
      if (data.habits) StorageService.saveHabits(data.habits);
      if (data.goals) StorageService.saveGoals(data.goals);
      if (data.mindMaps) StorageService.saveMindMaps(data.mindMaps);
      if (data.images) StorageService.saveImages(data.images);
      if (data.pdfs) StorageService.savePdfs(data.pdfs);
      if (data.databases) StorageService.saveDatabases(data.databases);
      if (data.flashcards) StorageService.saveFlashcards(data.flashcards);
      if (data.quizzes) StorageService.saveQuizzes(data.quizzes);
      return true;
    } catch (e) {
      console.error('Failed to import backup:', e);
      return false;
    }
  },
};
