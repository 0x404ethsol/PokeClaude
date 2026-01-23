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
  category: 'frontend' | 'backend' | 'integration' | 'meta' | 'documents';
  type?: 'correction' | 'optimization' | 'execution' | 'validation';
}

// ============ AGENTS ============
export interface Agent {
  id: string;
  name: string;
  type: 'ai-assistant' | 'database' | 'frontend' | 'backend' | 'devops';
  icon: string;
  description: string;
  color: string;
  skills: string[]; // Skill IDs this agent can use
  hp: number;
  maxHp: number;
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
}

// ============ BATTLE ============
export interface BattleEvent {
  id: string;
  type: 'info' | 'skill' | 'success' | 'error' | 'agent' | 'damage';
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
}

// ============ STORE ============
interface SkillStore {
  // Data
  skills: Skill[];
  agents: Agent[];
  gyms: Gym[];

  // Equipped (4 slots each)
  equippedSkills: (string | null)[];
  equippedAgents: (string | null)[];

  // Selection
  selectedSkillId: string | null;
  selectedAgentId: string | null;
  selectedGymId: string | null;

  // Battle state
  battleEvents: BattleEvent[];
  isBattling: boolean;
  battleGoal: string;
  battleState: BattleState;

  // Stats
  battlesWon: number;
  badges: string[];

  // Skill actions
  selectSkill: (skillId: string | null) => void;
  equipSkill: (skillId: string, slotIndex?: number) => void;
  unequipSkill: (slotIndex: number) => void;

  // Agent actions
  selectAgent: (agentId: string | null) => void;
  equipAgent: (agentId: string, slotIndex?: number) => void;
  unequipAgent: (slotIndex: number) => void;

  // Gym actions
  selectGym: (gymId: string | null) => void;
  addGym: (gym: Omit<Gym, 'id' | 'completed'>) => void;
  completeGym: (gymId: string) => void;

  // Battle actions
  enterGym: (gymId: string) => void;
  setBattleMenu: (menu: BattleMenuState) => void;
  setActiveAgent: (agentId: string) => void;
  startBattle: (goal: string) => void;
  addBattleEvent: (event: Omit<BattleEvent, 'id' | 'timestamp'>) => void;
  useSkillInBattle: (skillId: string) => void;
  endBattle: (won: boolean) => void;
  clearBattle: () => void;
}

// ============ MOCK DATA ============
const mockSkills: Skill[] = [
  {
    id: 'debug',
    name: 'DEBUG',
    description: 'Fix errors in code with systematic debugging techniques.',
    icon: '🔍',
    tier: 1,
    tags: ['correction', 'troubleshooting'],
    category: 'meta',
    type: 'correction',
  },
  {
    id: 'refactor',
    name: 'REFACTOR',
    description: 'Improve code structure without changing behavior.',
    icon: '♻️',
    tier: 2,
    tags: ['optimization', 'clean-code'],
    category: 'meta',
    type: 'optimization',
  },
  {
    id: 'deploy',
    name: 'DEPLOY',
    description: 'Push code to a live environment with CI/CD pipelines.',
    icon: '🚀',
    tier: 3,
    tags: ['execution', 'devops'],
    category: 'integration',
    type: 'execution',
  },
  {
    id: 'test',
    name: 'TEST',
    description: 'Run automated tests to verify functionality.',
    icon: '🧪',
    tier: 2,
    tags: ['validation', 'quality'],
    category: 'meta',
    type: 'validation',
  },
  {
    id: 'frontend-design',
    name: 'Frontend Design',
    description: 'Create distinctive web interfaces with modern CSS and animations.',
    icon: '🎨',
    tier: 2,
    tags: ['frontend', 'design', 'css'],
    category: 'frontend',
  },
  {
    id: 'react-master',
    name: 'React Master',
    description: 'Build complex React applications with hooks and optimization.',
    icon: '⚛️',
    tier: 3,
    tags: ['frontend', 'react'],
    category: 'frontend',
    prerequisites: ['frontend-design'],
  },
  {
    id: 'api-design',
    name: 'API Design',
    description: 'Design RESTful and GraphQL APIs with documentation.',
    icon: '🌐',
    tier: 2,
    tags: ['backend', 'api'],
    category: 'backend',
  },
  {
    id: 'database-wizard',
    name: 'Database Wizard',
    description: 'Design schemas and write efficient queries.',
    icon: '🗄️',
    tier: 3,
    tags: ['backend', 'database'],
    category: 'backend',
  },
  {
    id: 'auth-guardian',
    name: 'Auth Guardian',
    description: 'Implement secure authentication systems.',
    icon: '🛡️',
    tier: 3,
    tags: ['security', 'auth'],
    category: 'backend',
  },
  {
    id: 'mcp-builder',
    name: 'MCP Builder',
    description: 'Build Model Context Protocol servers.',
    icon: '🔌',
    tier: 3,
    tags: ['integration', 'api'],
    category: 'integration',
  },
  {
    id: 'ai-whisperer',
    name: 'AI Whisperer',
    description: 'Craft effective prompts and integrate LLMs.',
    icon: '🤖',
    tier: 4,
    tags: ['ai', 'prompting'],
    category: 'integration',
  },
  {
    id: 'pdf',
    name: 'PDF Processing',
    description: 'Manipulate PDF documents - extract, merge, convert.',
    icon: '📄',
    tier: 2,
    tags: ['documents', 'processing'],
    category: 'documents',
  },
];

const mockAgents: Agent[] = [
  {
    id: 'claude-agent',
    name: 'Claude Agent',
    type: 'ai-assistant',
    icon: '🤖',
    description: 'Main AI assistant for executing code, debugging, and performing tasks.',
    color: '#FFD93D',
    skills: ['debug', 'refactor', 'test', 'ai-whisperer'],
    hp: 100,
    maxHp: 100,
  },
  {
    id: 'database-agent',
    name: 'Database',
    type: 'database',
    icon: '🗄️',
    description: 'Specialized agent for managing data storage and retrieval.',
    color: '#6B7280',
    skills: ['database-wizard', 'api-design'],
    hp: 80,
    maxHp: 80,
  },
  {
    id: 'frontend-agent',
    name: 'Frontend',
    type: 'frontend',
    icon: '🖥️',
    description: 'Specialized agent for UI/UX and frontend development.',
    color: '#60A5FA',
    skills: ['frontend-design', 'react-master'],
    hp: 90,
    maxHp: 90,
  },
  {
    id: 'backend-agent',
    name: 'Backend',
    type: 'backend',
    icon: '⚙️',
    description: 'Specialized agent for server-side logic and APIs.',
    color: '#34D399',
    skills: ['api-design', 'auth-guardian', 'database-wizard'],
    hp: 85,
    maxHp: 85,
  },
  {
    id: 'devops-agent',
    name: 'DevOps',
    type: 'devops',
    icon: '🚀',
    description: 'Specialized agent for deployment and infrastructure.',
    color: '#F472B6',
    skills: ['deploy', 'test', 'mcp-builder'],
    hp: 75,
    maxHp: 75,
  },
];

const mockGyms: Gym[] = [
  {
    id: 'website-gym',
    name: 'Website Gym',
    leaderName: 'Web Dev Leader',
    leaderTitle: 'Master of the DOM',
    icon: '🌐',
    color: '#4a9eff',
    difficulty: 'medium',
    description: 'Build a complete responsive website from scratch.',
    taskDescription: 'Create a landing page with responsive design, animations, and contact form.',
    requiredSkills: ['frontend-design', 'react-master'],
    category: 'frontend',
    completed: false,
    badge: '🏅',
  },
  {
    id: 'mobile-app-gym',
    name: 'Mobile App Gym',
    leaderName: 'App Dev Leader',
    leaderTitle: 'Ruler of Native',
    icon: '📱',
    color: '#4aff4a',
    difficulty: 'hard',
    description: 'Develop a cross-platform mobile application.',
    taskDescription: 'Build a mobile app with user authentication and data persistence.',
    requiredSkills: ['react-master', 'api-design', 'auth-guardian'],
    category: 'frontend',
    completed: false,
    badge: '🎖️',
  },
  {
    id: 'api-gym',
    name: 'API Gym',
    leaderName: 'REST Master',
    leaderTitle: 'Guardian of Endpoints',
    icon: '🔌',
    color: '#ffff4a',
    difficulty: 'medium',
    description: 'Design and implement a robust REST API.',
    taskDescription: 'Create a full CRUD API with authentication and rate limiting.',
    requiredSkills: ['api-design', 'auth-guardian'],
    category: 'backend',
    completed: false,
    badge: '⚡',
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
    taskDescription: 'Design a normalized schema and optimize complex queries.',
    requiredSkills: ['database-wizard'],
    category: 'backend',
    completed: false,
    badge: '💾',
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
    taskDescription: 'Set up automated deployment pipeline with testing and monitoring.',
    requiredSkills: ['deploy', 'test'],
    category: 'integration',
    completed: false,
    badge: '🏆',
  },
];

export const useSkillStore = create<SkillStore>()(
  persist(
    (set, get) => ({
      // Data
      skills: mockSkills,
      agents: mockAgents,
      gyms: mockGyms,

      // Equipped
      equippedSkills: ['debug', 'refactor', 'test', 'deploy'],
      equippedAgents: ['claude-agent', 'frontend-agent', 'database-agent', null],

      // Selection
      selectedSkillId: null,
      selectedAgentId: null,
      selectedGymId: null,

      // Battle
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
      },

      // Stats
      battlesWon: 0,
      badges: [],

      // Skill actions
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

      // Agent actions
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

      // Gym actions
      selectGym: (gymId) => set({ selectedGymId: gymId }),

      addGym: (gymData) => {
        const newGym: Gym = {
          ...gymData,
          id: crypto.randomUUID(),
          completed: false,
        };
        set(state => ({ gyms: [...state.gyms, newGym] }));
      },

      completeGym: (gymId) => {
        const { gyms } = get();
        const gym = gyms.find(g => g.id === gymId);
        if (!gym) return;

        set(state => ({
          gyms: state.gyms.map(g => g.id === gymId ? { ...g, completed: true } : g),
          badges: gym.badge ? [...state.badges, gym.badge] : state.badges,
        }));
      },

      // Battle actions
      enterGym: (gymId) => {
        const { gyms, agents } = get();
        const gym = gyms.find(g => g.id === gymId);
        if (!gym) return;

        const hpByDifficulty = { easy: 50, medium: 75, hard: 100, elite: 150 };
        const hp = hpByDifficulty[gym.difficulty];

        set({
          isBattling: true,
          battleGoal: gym.taskDescription,
          battleEvents: [],
          battleState: {
            currentGym: gym,
            activeAgent: agents[0] || null,
            gymLeaderHp: hp,
            gymLeaderMaxHp: hp,
            battleMenu: 'main',
            usedAgents: [],
            usedSkills: [],
          },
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

        // Calculate damage based on skill tier
        const baseDamage = skill.tier * 10;
        const damage = baseDamage + Math.floor(Math.random() * 10);
        const newHp = Math.max(0, battleState.gymLeaderHp - damage);

        set(state => ({
          battleState: {
            ...state.battleState,
            gymLeaderHp: newHp,
            battleMenu: 'main',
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
          get().addBattleEvent({
            type: 'damage',
            message: `It dealt ${damage} damage!`,
          });

          if (newHp <= 0) {
            setTimeout(() => {
              get().endBattle(true);
            }, 500);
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
      }),
    }
  )
);
