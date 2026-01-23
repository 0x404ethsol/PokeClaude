import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ============ SKILLS ============
export interface Skill {
  id: string;
  name: string;
  description: string;
  icon: string;
  tier: number;
  tags: string[];
  prerequisites?: string[];
  category: 'frontend' | 'backend' | 'integration' | 'meta' | 'documents' | 'claude-code' | 'codex';
  type?: 'correction' | 'optimization' | 'execution' | 'validation' | 'analysis';
  power?: number;
  accuracy?: number;
}

// ============ AGENTS ============
export interface Agent {
  id: string;
  name: string;
  type: 'ai-assistant' | 'database' | 'frontend' | 'backend' | 'devops' | 'codex';
  icon: string;
  description: string;
  color: string;
  skills: string[];
  hp: number;
  maxHp: number;
  level?: number;
  xp?: number;
}

// ============ GYMS (Tasks) ============
export interface Gym {
  id: string;
  name: string;
  leaderName: string;
  leaderTitle: string;
  icon: string;
  color: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'elite';
  description: string;
  taskDescription: string;
  requiredSkills: string[];
  category: 'frontend' | 'backend' | 'integration' | 'meta' | 'documents';
  completed: boolean;
  badge?: string;
  reward?: number;
}

// ============ BATTLE ============
export interface BattleEvent {
  id: string;
  type: 'info' | 'skill' | 'success' | 'error' | 'agent' | 'damage' | 'critical';
  message: string;
  timestamp: Date;
  agentId?: string;
  skillId?: string;
}

export type BattleMenuState = 'main' | 'skills' | 'agents' | 'tools';

interface BattleState {
  currentGym: Gym | null;
  activeAgent: Agent | null;
  gymLeaderHp: number;
  gymLeaderMaxHp: number;
  battleMenu: BattleMenuState;
  usedAgents: string[];
  usedSkills: string[];
  turnCount: number;
}

// ============ STORE ============
interface SkillStore {
  skills: Skill[];
  agents: Agent[];
  gyms: Gym[];
  equippedSkills: (string | null)[];
  equippedAgents: (string | null)[];
  selectedSkillId: string | null;
  selectedAgentId: string | null;
  selectedGymId: string | null;
  battleEvents: BattleEvent[];
  isBattling: boolean;
  battleGoal: string;
  battleState: BattleState;
  battlesWon: number;
  badges: string[];
  totalXp: number;

  selectSkill: (skillId: string | null) => void;
  equipSkill: (skillId: string, slotIndex?: number) => void;
  unequipSkill: (slotIndex: number) => void;
  selectAgent: (agentId: string | null) => void;
  equipAgent: (agentId: string, slotIndex?: number) => void;
  unequipAgent: (slotIndex: number) => void;
  selectGym: (gymId: string | null) => void;
  addGym: (gym: Omit<Gym, 'id' | 'completed'>) => void;
  deleteGym: (gymId: string) => void;
  completeGym: (gymId: string) => void;
  enterGym: (gymId: string) => void;
  setBattleMenu: (menu: BattleMenuState) => void;
  setActiveAgent: (agentId: string) => void;
  startBattle: (goal: string) => void;
  addBattleEvent: (event: Omit<BattleEvent, 'id' | 'timestamp'>) => void;
  useSkillInBattle: (skillId: string) => void;
  endBattle: (won: boolean) => void;
  clearBattle: () => void;
}

// ============ CLAUDE CODE SKILLS ============
const claudeCodeSkills: Skill[] = [
  // Core Tools
  { id: 'cc-read', name: 'Read', description: 'Read file contents from the filesystem.', icon: '📖', tier: 1, tags: ['file', 'read'], category: 'claude-code', type: 'analysis', power: 15, accuracy: 100 },
  { id: 'cc-write', name: 'Write', description: 'Write content to files, creating or overwriting.', icon: '✏️', tier: 2, tags: ['file', 'write'], category: 'claude-code', type: 'execution', power: 25, accuracy: 95 },
  { id: 'cc-edit', name: 'Edit', description: 'Perform precise string replacements in files.', icon: '🔧', tier: 2, tags: ['file', 'edit'], category: 'claude-code', type: 'correction', power: 30, accuracy: 90 },
  { id: 'cc-bash', name: 'Bash', description: 'Execute shell commands in a persistent session.', icon: '💻', tier: 3, tags: ['terminal', 'command'], category: 'claude-code', type: 'execution', power: 35, accuracy: 85 },
  { id: 'cc-glob', name: 'Glob', description: 'Fast file pattern matching across the codebase.', icon: '🔍', tier: 1, tags: ['search', 'files'], category: 'claude-code', type: 'analysis', power: 15, accuracy: 100 },
  { id: 'cc-grep', name: 'Grep', description: 'Search file contents with regex patterns.', icon: '🔎', tier: 2, tags: ['search', 'content'], category: 'claude-code', type: 'analysis', power: 20, accuracy: 95 },
  { id: 'cc-task', name: 'Task', description: 'Launch specialized sub-agents for complex tasks.', icon: '🤖', tier: 4, tags: ['agent', 'delegation'], category: 'claude-code', type: 'execution', power: 45, accuracy: 80 },
  { id: 'cc-web-fetch', name: 'WebFetch', description: 'Fetch and analyze web content.', icon: '🌐', tier: 2, tags: ['web', 'fetch'], category: 'claude-code', type: 'analysis', power: 20, accuracy: 90 },
  { id: 'cc-web-search', name: 'WebSearch', description: 'Search the web for information.', icon: '🔍', tier: 2, tags: ['web', 'search'], category: 'claude-code', type: 'analysis', power: 25, accuracy: 85 },

  // Advanced Skills
  { id: 'cc-mcp', name: 'MCP Server', description: 'Connect to Model Context Protocol servers.', icon: '🔌', tier: 4, tags: ['mcp', 'integration'], category: 'claude-code', type: 'execution', power: 40, accuracy: 85 },
  { id: 'cc-notebook', name: 'NotebookEdit', description: 'Edit Jupyter notebook cells.', icon: '📓', tier: 3, tags: ['notebook', 'jupyter'], category: 'claude-code', type: 'execution', power: 30, accuracy: 90 },
  { id: 'cc-todo', name: 'TodoWrite', description: 'Manage task lists for complex operations.', icon: '📋', tier: 1, tags: ['planning', 'tasks'], category: 'claude-code', type: 'analysis', power: 10, accuracy: 100 },

  // Meta Skills
  { id: 'cc-memory', name: 'Memory', description: 'Remember context across conversations.', icon: '🧠', tier: 3, tags: ['memory', 'context'], category: 'claude-code', type: 'analysis', power: 25, accuracy: 95 },
  { id: 'cc-hooks', name: 'Hooks', description: 'Execute custom commands on events.', icon: '🪝', tier: 3, tags: ['automation', 'hooks'], category: 'claude-code', type: 'execution', power: 30, accuracy: 90 },
  { id: 'cc-permissions', name: 'Permissions', description: 'Manage tool access and security.', icon: '🔐', tier: 2, tags: ['security', 'access'], category: 'claude-code', type: 'validation', power: 20, accuracy: 100 },
];

// ============ CODEX (OpenAI) SKILLS ============
const codexSkills: Skill[] = [
  { id: 'codex-complete', name: 'Code Complete', description: 'Intelligent code completion and generation.', icon: '⚡', tier: 3, tags: ['completion', 'generation'], category: 'codex', type: 'execution', power: 35, accuracy: 90 },
  { id: 'codex-explain', name: 'Code Explain', description: 'Explain complex code in plain language.', icon: '💡', tier: 2, tags: ['explanation', 'documentation'], category: 'codex', type: 'analysis', power: 20, accuracy: 95 },
  { id: 'codex-refactor', name: 'Smart Refactor', description: 'Intelligently refactor code for better patterns.', icon: '♻️', tier: 3, tags: ['refactor', 'optimization'], category: 'codex', type: 'optimization', power: 35, accuracy: 85 },
  { id: 'codex-debug', name: 'Bug Hunter', description: 'Find and fix bugs with AI analysis.', icon: '🐛', tier: 3, tags: ['debug', 'fix'], category: 'codex', type: 'correction', power: 40, accuracy: 80 },
  { id: 'codex-test', name: 'Test Generator', description: 'Generate comprehensive unit tests.', icon: '🧪', tier: 3, tags: ['testing', 'generation'], category: 'codex', type: 'validation', power: 30, accuracy: 90 },
  { id: 'codex-doc', name: 'Doc Writer', description: 'Generate documentation from code.', icon: '📝', tier: 2, tags: ['documentation', 'generation'], category: 'codex', type: 'execution', power: 25, accuracy: 95 },
  { id: 'codex-translate', name: 'Language Port', description: 'Translate code between programming languages.', icon: '🌍', tier: 4, tags: ['translation', 'porting'], category: 'codex', type: 'execution', power: 45, accuracy: 75 },
  { id: 'codex-optimize', name: 'Perf Boost', description: 'Optimize code for better performance.', icon: '🚀', tier: 4, tags: ['performance', 'optimization'], category: 'codex', type: 'optimization', power: 40, accuracy: 80 },
];

// ============ GENERAL SKILLS ============
const generalSkills: Skill[] = [
  // Meta Skills
  { id: 'debug', name: 'DEBUG', description: 'Fix errors with systematic debugging.', icon: '🔍', tier: 1, tags: ['correction'], category: 'meta', type: 'correction', power: 15, accuracy: 95 },
  { id: 'refactor', name: 'REFACTOR', description: 'Improve code structure.', icon: '♻️', tier: 2, tags: ['optimization'], category: 'meta', type: 'optimization', power: 25, accuracy: 90 },
  { id: 'deploy', name: 'DEPLOY', description: 'Push code to production.', icon: '🚀', tier: 3, tags: ['execution'], category: 'integration', type: 'execution', power: 35, accuracy: 85 },
  { id: 'test', name: 'TEST', description: 'Run automated tests.', icon: '🧪', tier: 2, tags: ['validation'], category: 'meta', type: 'validation', power: 20, accuracy: 95 },

  // Frontend Skills
  { id: 'frontend-design', name: 'UI Design', description: 'Create beautiful interfaces.', icon: '🎨', tier: 2, tags: ['frontend', 'design'], category: 'frontend', power: 25, accuracy: 90 },
  { id: 'react-master', name: 'React Master', description: 'Build React apps with hooks.', icon: '⚛️', tier: 3, tags: ['frontend', 'react'], category: 'frontend', prerequisites: ['frontend-design'], power: 35, accuracy: 85 },
  { id: 'css-wizard', name: 'CSS Wizard', description: 'Master styling and animations.', icon: '✨', tier: 2, tags: ['frontend', 'css'], category: 'frontend', power: 25, accuracy: 90 },
  { id: 'responsive', name: 'Responsive', description: 'Create mobile-friendly layouts.', icon: '📱', tier: 2, tags: ['frontend', 'mobile'], category: 'frontend', power: 20, accuracy: 95 },
  { id: 'typescript-pro', name: 'TypeScript Pro', description: 'Type-safe JavaScript development.', icon: '📘', tier: 3, tags: ['frontend', 'typescript'], category: 'frontend', power: 30, accuracy: 90 },
  { id: 'state-master', name: 'State Master', description: 'Manage complex app state.', icon: '🔄', tier: 3, tags: ['frontend', 'state'], category: 'frontend', power: 30, accuracy: 85 },

  // Backend Skills
  { id: 'api-design', name: 'API Design', description: 'Design RESTful APIs.', icon: '🌐', tier: 2, tags: ['backend', 'api'], category: 'backend', power: 25, accuracy: 90 },
  { id: 'database-wizard', name: 'DB Wizard', description: 'Design efficient schemas.', icon: '🗄️', tier: 3, tags: ['backend', 'database'], category: 'backend', power: 35, accuracy: 85 },
  { id: 'auth-guardian', name: 'Auth Guardian', description: 'Secure authentication.', icon: '🛡️', tier: 3, tags: ['security', 'auth'], category: 'backend', power: 35, accuracy: 90 },
  { id: 'graphql-ninja', name: 'GraphQL Ninja', description: 'Build GraphQL APIs.', icon: '◈', tier: 3, tags: ['backend', 'graphql'], category: 'backend', power: 35, accuracy: 85 },
  { id: 'cache-master', name: 'Cache Master', description: 'Optimize with caching.', icon: '⚡', tier: 3, tags: ['backend', 'performance'], category: 'backend', power: 30, accuracy: 90 },
  { id: 'queue-handler', name: 'Queue Handler', description: 'Manage job queues.', icon: '📨', tier: 3, tags: ['backend', 'async'], category: 'backend', power: 30, accuracy: 85 },

  // Integration Skills
  { id: 'mcp-builder', name: 'MCP Builder', description: 'Build MCP servers.', icon: '🔌', tier: 3, tags: ['integration'], category: 'integration', power: 35, accuracy: 80 },
  { id: 'ai-whisperer', name: 'AI Whisperer', description: 'Craft effective prompts.', icon: '🤖', tier: 4, tags: ['ai', 'prompting'], category: 'integration', power: 45, accuracy: 80 },
  { id: 'docker-master', name: 'Docker Master', description: 'Containerize applications.', icon: '🐳', tier: 3, tags: ['devops', 'docker'], category: 'integration', power: 35, accuracy: 85 },
  { id: 'ci-cd-pro', name: 'CI/CD Pro', description: 'Automate deployments.', icon: '🔄', tier: 3, tags: ['devops', 'automation'], category: 'integration', power: 35, accuracy: 85 },
  { id: 'cloud-architect', name: 'Cloud Architect', description: 'Design cloud infrastructure.', icon: '☁️', tier: 4, tags: ['devops', 'cloud'], category: 'integration', power: 45, accuracy: 80 },

  // Document Skills
  { id: 'pdf', name: 'PDF Processing', description: 'Manipulate PDF documents.', icon: '📄', tier: 2, tags: ['documents'], category: 'documents', power: 20, accuracy: 95 },
  { id: 'markdown', name: 'Markdown Master', description: 'Create beautiful docs.', icon: '📝', tier: 1, tags: ['documents'], category: 'documents', power: 15, accuracy: 100 },
  { id: 'diagram', name: 'Diagram Creator', description: 'Generate diagrams from code.', icon: '📊', tier: 2, tags: ['documents', 'visualization'], category: 'documents', power: 25, accuracy: 90 },
];

const mockSkills: Skill[] = [...claudeCodeSkills, ...codexSkills, ...generalSkills];

// ============ AGENTS ============
const mockAgents: Agent[] = [
  {
    id: 'claude-agent',
    name: 'Claude Agent',
    type: 'ai-assistant',
    icon: '🤖',
    description: 'Anthropic Claude - Main AI assistant for code, debugging, and complex reasoning.',
    color: '#FFD93D',
    skills: ['cc-read', 'cc-write', 'cc-edit', 'cc-bash', 'cc-glob', 'cc-grep', 'cc-task', 'cc-mcp', 'debug', 'refactor', 'ai-whisperer'],
    hp: 120,
    maxHp: 120,
    level: 50,
    xp: 0,
  },
  {
    id: 'codex-agent',
    name: 'Codex Agent',
    type: 'codex',
    icon: '⚡',
    description: 'OpenAI Codex - Specialized in code generation, completion, and translation.',
    color: '#10B981',
    skills: ['codex-complete', 'codex-explain', 'codex-refactor', 'codex-debug', 'codex-test', 'codex-doc', 'codex-translate', 'codex-optimize'],
    hp: 110,
    maxHp: 110,
    level: 45,
    xp: 0,
  },
  {
    id: 'database-agent',
    name: 'Database',
    type: 'database',
    icon: '🗄️',
    description: 'Specialized in data storage, queries, and schema design.',
    color: '#6B7280',
    skills: ['database-wizard', 'api-design', 'cache-master', 'queue-handler'],
    hp: 90,
    maxHp: 90,
    level: 35,
    xp: 0,
  },
  {
    id: 'frontend-agent',
    name: 'Frontend',
    type: 'frontend',
    icon: '🖥️',
    description: 'Specialized in UI/UX and frontend development.',
    color: '#60A5FA',
    skills: ['frontend-design', 'react-master', 'css-wizard', 'responsive', 'typescript-pro', 'state-master'],
    hp: 100,
    maxHp: 100,
    level: 40,
    xp: 0,
  },
  {
    id: 'backend-agent',
    name: 'Backend',
    type: 'backend',
    icon: '⚙️',
    description: 'Specialized in server-side logic and APIs.',
    color: '#34D399',
    skills: ['api-design', 'auth-guardian', 'database-wizard', 'graphql-ninja', 'cache-master'],
    hp: 95,
    maxHp: 95,
    level: 38,
    xp: 0,
  },
  {
    id: 'devops-agent',
    name: 'DevOps',
    type: 'devops',
    icon: '🚀',
    description: 'Specialized in deployment and infrastructure.',
    color: '#F472B6',
    skills: ['deploy', 'docker-master', 'ci-cd-pro', 'cloud-architect', 'test'],
    hp: 85,
    maxHp: 85,
    level: 35,
    xp: 0,
  },
];

// ============ GYMS ============
const mockGyms: Gym[] = [
  {
    id: 'website-gym',
    name: 'Website Gym',
    leaderName: 'Web Dev Leader',
    leaderTitle: 'Master of the DOM',
    icon: '🌐',
    color: '#4a9eff',
    difficulty: 'medium',
    description: 'Build a complete responsive website.',
    taskDescription: 'Create a landing page with responsive design, animations, and contact form.',
    requiredSkills: ['frontend-design', 'react-master'],
    category: 'frontend',
    completed: false,
    badge: '🏅',
    reward: 100,
  },
  {
    id: 'mobile-app-gym',
    name: 'Mobile App Gym',
    leaderName: 'App Dev Leader',
    leaderTitle: 'Ruler of Native',
    icon: '📱',
    color: '#4aff4a',
    difficulty: 'hard',
    description: 'Develop a cross-platform mobile app.',
    taskDescription: 'Build a mobile app with authentication and data persistence.',
    requiredSkills: ['react-master', 'api-design', 'auth-guardian'],
    category: 'frontend',
    completed: false,
    badge: '🎖️',
    reward: 200,
  },
  {
    id: 'api-gym',
    name: 'API Gym',
    leaderName: 'REST Master',
    leaderTitle: 'Guardian of Endpoints',
    icon: '🔌',
    color: '#ffff4a',
    difficulty: 'medium',
    description: 'Design and implement a REST API.',
    taskDescription: 'Create a CRUD API with authentication and rate limiting.',
    requiredSkills: ['api-design', 'auth-guardian'],
    category: 'backend',
    completed: false,
    badge: '⚡',
    reward: 150,
  },
  {
    id: 'database-gym',
    name: 'Database Gym',
    leaderName: 'Query Lord',
    leaderTitle: 'Keeper of Records',
    icon: '🗄️',
    color: '#ff4aff',
    difficulty: 'hard',
    description: 'Master database design and optimization.',
    taskDescription: 'Design a normalized schema and optimize queries.',
    requiredSkills: ['database-wizard'],
    category: 'backend',
    completed: false,
    badge: '💾',
    reward: 200,
  },
  {
    id: 'deployment-gym',
    name: 'Deployment Gym',
    leaderName: 'Cloud Commander',
    leaderTitle: 'Orchestrator of Containers',
    icon: '☁️',
    color: '#ff944a',
    difficulty: 'elite',
    description: 'Master CI/CD and cloud deployment.',
    taskDescription: 'Set up automated deployment with testing and monitoring.',
    requiredSkills: ['deploy', 'docker-master', 'ci-cd-pro'],
    category: 'integration',
    completed: false,
    badge: '🏆',
    reward: 500,
  },
];

export const useSkillStore = create<SkillStore>()(
  persist(
    (set, get) => ({
      skills: mockSkills,
      agents: mockAgents,
      gyms: mockGyms,
      equippedSkills: ['cc-read', 'cc-write', 'cc-bash', 'debug'],
      equippedAgents: ['claude-agent', 'codex-agent', 'frontend-agent', 'backend-agent'],
      selectedSkillId: null,
      selectedAgentId: null,
      selectedGymId: null,
      battleEvents: [],
      isBattling: false,
      battleGoal: '',
      battleState: {
        currentGym: null,
        activeAgent: null,
        gymLeaderHp: 100,
        gymLeaderMaxHp: 100,
        battleMenu: 'main',
        usedAgents: [],
        usedSkills: [],
        turnCount: 0,
      },
      battlesWon: 0,
      badges: [],
      totalXp: 0,

      selectSkill: (skillId) => set({ selectedSkillId: skillId }),

      equipSkill: (skillId, slotIndex) => {
        const { equippedSkills } = get();
        if (equippedSkills.includes(skillId)) return;
        const targetSlot = slotIndex ?? equippedSkills.findIndex(s => s === null);
        if (targetSlot === -1) return;
        const newEquipped = [...equippedSkills];
        newEquipped[targetSlot] = skillId;
        set({ equippedSkills: newEquipped });
      },

      unequipSkill: (slotIndex) => {
        const { equippedSkills } = get();
        const newEquipped = [...equippedSkills];
        newEquipped[slotIndex] = null;
        set({ equippedSkills: newEquipped });
      },

      selectAgent: (agentId) => set({ selectedAgentId: agentId }),

      equipAgent: (agentId, slotIndex) => {
        const { equippedAgents } = get();
        if (equippedAgents.includes(agentId)) return;
        const targetSlot = slotIndex ?? equippedAgents.findIndex(a => a === null);
        if (targetSlot === -1) return;
        const newEquipped = [...equippedAgents];
        newEquipped[targetSlot] = agentId;
        set({ equippedAgents: newEquipped });
      },

      unequipAgent: (slotIndex) => {
        const { equippedAgents } = get();
        const newEquipped = [...equippedAgents];
        newEquipped[slotIndex] = null;
        set({ equippedAgents: newEquipped });
      },

      selectGym: (gymId) => set({ selectedGymId: gymId }),

      addGym: (gymData) => {
        const newGym: Gym = {
          ...gymData,
          id: crypto.randomUUID(),
          completed: false,
        };
        set(state => ({ gyms: [...state.gyms, newGym] }));
      },

      deleteGym: (gymId) => {
        set(state => ({
          gyms: state.gyms.filter(g => g.id !== gymId),
        }));
      },

      completeGym: (gymId) => {
        const { gyms } = get();
        const gym = gyms.find(g => g.id === gymId);
        if (!gym) return;

        set(state => ({
          gyms: state.gyms.map(g => g.id === gymId ? { ...g, completed: true } : g),
          badges: gym.badge ? [...state.badges, gym.badge] : state.badges,
          totalXp: state.totalXp + (gym.reward || 100),
        }));
      },

      enterGym: (gymId) => {
        const { gyms, agents, equippedAgents } = get();
        const gym = gyms.find(g => g.id === gymId);
        if (!gym) return;

        const hpByDifficulty = { easy: 50, medium: 80, hard: 120, elite: 180 };
        const hp = hpByDifficulty[gym.difficulty];

        const firstEquippedAgent = equippedAgents.find(id => id !== null);
        const activeAgent = firstEquippedAgent ? agents.find(a => a.id === firstEquippedAgent) : agents[0];

        set({
          isBattling: true,
          battleGoal: gym.taskDescription,
          battleEvents: [],
          battleState: {
            currentGym: gym,
            activeAgent: activeAgent || null,
            gymLeaderHp: hp,
            gymLeaderMaxHp: hp,
            battleMenu: 'main',
            usedAgents: activeAgent ? [activeAgent.id] : [],
            usedSkills: [],
            turnCount: 0,
          },
        });

        get().addBattleEvent({
          type: 'info',
          message: `${gym.leaderName} wants to battle!`,
        });
      },

      setBattleMenu: (menu) => {
        set(state => ({
          battleState: { ...state.battleState, battleMenu: menu },
        }));
      },

      setActiveAgent: (agentId) => {
        const { agents } = get();
        const agent = agents.find(a => a.id === agentId);
        if (!agent) return;

        set(state => ({
          battleState: {
            ...state.battleState,
            activeAgent: agent,
            battleMenu: 'main',
            usedAgents: state.battleState.usedAgents.includes(agentId)
              ? state.battleState.usedAgents
              : [...state.battleState.usedAgents, agentId],
          },
        }));

        get().addBattleEvent({
          type: 'agent',
          message: `Go, ${agent.name}!`,
          agentId,
        });
      },

      startBattle: (goal) => {
        set({
          isBattling: true,
          battleGoal: goal,
          battleEvents: [],
        });
      },

      addBattleEvent: (event) => {
        const newEvent: BattleEvent = {
          ...event,
          id: crypto.randomUUID(),
          timestamp: new Date(),
        };
        set(state => ({
          battleEvents: [...state.battleEvents, newEvent],
        }));
      },

      useSkillInBattle: (skillId) => {
        const { skills, battleState } = get();
        const skill = skills.find(s => s.id === skillId);
        if (!skill || !battleState.activeAgent) return;

        const power = skill.power || (skill.tier * 10);
        const accuracy = skill.accuracy || 90;
        const hit = Math.random() * 100 < accuracy;

        if (!hit) {
          get().addBattleEvent({
            type: 'info',
            message: `${battleState.activeAgent.name}'s ${skill.name} missed!`,
            skillId,
            agentId: battleState.activeAgent.id,
          });
          set(state => ({
            battleState: { ...state.battleState, battleMenu: 'main', turnCount: state.battleState.turnCount + 1 },
          }));
          return;
        }

        const isCritical = Math.random() < 0.1;
        const damage = isCritical ? Math.floor(power * 1.5) : power;
        const newHp = Math.max(0, battleState.gymLeaderHp - damage);

        set(state => ({
          battleState: {
            ...state.battleState,
            gymLeaderHp: newHp,
            battleMenu: 'main',
            turnCount: state.battleState.turnCount + 1,
            usedSkills: state.battleState.usedSkills.includes(skillId)
              ? state.battleState.usedSkills
              : [...state.battleState.usedSkills, skillId],
          },
        }));

        get().addBattleEvent({
          type: 'skill',
          message: `${battleState.activeAgent.name} used ${skill.name}!`,
          skillId,
          agentId: battleState.activeAgent.id,
        });

        setTimeout(() => {
          if (isCritical) {
            get().addBattleEvent({ type: 'critical', message: 'A critical hit!' });
          }
          get().addBattleEvent({ type: 'damage', message: `It dealt ${damage} damage!` });

          if (newHp <= 0) {
            setTimeout(() => get().endBattle(true), 500);
          }
        }, 300);
      },

      endBattle: (won) => {
        const { battleState } = get();

        if (won && battleState.currentGym) {
          get().completeGym(battleState.currentGym.id);
          get().addBattleEvent({
            type: 'success',
            message: `VICTORY! You defeated ${battleState.currentGym.leaderName}!`,
          });
        }

        set(state => ({
          isBattling: false,
          battlesWon: won ? state.battlesWon + 1 : state.battlesWon,
        }));
      },

      clearBattle: () => {
        set({
          battleEvents: [],
          isBattling: false,
          battleGoal: '',
          battleState: {
            currentGym: null,
            activeAgent: null,
            gymLeaderHp: 100,
            gymLeaderMaxHp: 100,
            battleMenu: 'main',
            usedAgents: [],
            usedSkills: [],
            turnCount: 0,
          },
        });
      },
    }),
    {
      name: 'pokeclaude-storage',
      partialize: (state) => ({
        equippedSkills: state.equippedSkills,
        equippedAgents: state.equippedAgents,
        battlesWon: state.battlesWon,
        badges: state.badges,
        gyms: state.gyms,
        totalXp: state.totalXp,
      }),
    }
  )
);
