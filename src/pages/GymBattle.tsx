import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { Header } from '@/components/shared/Header';
import { BattleLog } from '@/components/shared/BattleLog';
import { useSkillStore } from '@/store/skillStore';
import { ChevronRight, Trophy, Sparkles } from 'lucide-react';

const GymBattlePage = () => {
  const { gymId } = useParams();
  const navigate = useNavigate();
  const [showVictory, setShowVictory] = useState(false);

  const {
    gyms,
    agents,
    skills,
    equippedSkills,
    equippedAgents,
    battleEvents,
    battleState,
    enterGym,
    setBattleMenu,
    setActiveAgent,
    useSkillInBattle,
    clearBattle,
  } = useSkillStore();

  useEffect(() => {
    if (gymId) {
      enterGym(gymId);
    }
    return () => clearBattle();
  }, [gymId]);

  useEffect(() => {
    if (battleState.gymLeaderHp <= 0 && !showVictory) {
      setTimeout(() => setShowVictory(true), 1000);
    }
  }, [battleState.gymLeaderHp]);

  const gym = battleState.currentGym;
  const activeAgent = battleState.activeAgent;

  if (!gym) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="panel p-8 text-center">
            <p className="text-muted-foreground">Gym not found</p>
            <button onClick={() => navigate('/overworld')} className="btn-pixel mt-4">
              Back to Overworld
            </button>
          </div>
        </main>
      </div>
    );
  }

  const equippedAgentObjects = equippedAgents
    .filter(Boolean)
    .map(id => agents.find(a => a.id === id))
    .filter(Boolean);

  const equippedSkillObjects = equippedSkills
    .filter(Boolean)
    .map(id => skills.find(s => s.id === id))
    .filter(Boolean);

  const hpPercent = (battleState.gymLeaderHp / battleState.gymLeaderMaxHp) * 100;

  const handleMenuSelect = (menu: 'skills' | 'agents' | 'tools' | 'run') => {
    if (menu === 'run') {
      clearBattle();
      navigate('/overworld');
    } else {
      setBattleMenu(menu);
    }
  };

  const handleBack = () => {
    setBattleMenu('main');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-card">
      <Header />

      <main className="flex-1 flex flex-col">
        {/* Battle Arena - Top Section */}
        <div className="flex-1 relative p-4">
          {/* Gym Leader Side (Top Right) */}
          <motion.div
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="absolute top-4 right-4 w-72"
          >
            {/* HP Bar */}
            <div className="panel mb-2">
              <div className="panel-inner p-2">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold">{gym.leaderName}</span>
                  <span className="text-[10px] text-muted-foreground">Lv.{gym.difficulty === 'elite' ? 50 : gym.difficulty === 'hard' ? 40 : gym.difficulty === 'medium' ? 30 : 20}</span>
                </div>
                <div className="h-3 bg-card rounded-full overflow-hidden border border-border">
                  <motion.div
                    className={`h-full ${hpPercent > 50 ? 'bg-success' : hpPercent > 25 ? 'bg-warning' : 'bg-destructive'}`}
                    initial={{ width: '100%' }}
                    animate={{ width: `${hpPercent}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <div className="text-right text-[10px] text-muted-foreground mt-1">
                  HP: {battleState.gymLeaderHp}/{battleState.gymLeaderMaxHp}
                </div>
              </div>
            </div>

            {/* Task Icon */}
            <div className="flex justify-end">
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="panel p-4"
              >
                <div className="text-center">
                  <div className="text-5xl mb-2">{gym.icon}</div>
                  <div className="text-[10px] text-muted-foreground">{gym.name.replace('Gym', 'Task')}</div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Agent Side (Bottom Left) */}
          <motion.div
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="absolute bottom-32 left-4 w-72"
          >
            {activeAgent && (
              <>
                {/* Agent Sprite */}
                <motion.div
                  animate={{ y: [0, -3, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="mb-4"
                >
                  <div
                    className="w-24 h-24 rounded-lg flex items-center justify-center text-5xl shadow-lg"
                    style={{ backgroundColor: activeAgent.color + '40', borderColor: activeAgent.color, borderWidth: 2 }}
                  >
                    {activeAgent.icon}
                  </div>
                </motion.div>

                {/* Agent Info */}
                <div className="panel">
                  <div className="panel-inner p-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold">{activeAgent.name}</span>
                      <span className="text-[10px] text-muted-foreground">HP: {activeAgent.hp}/{activeAgent.maxHp}</span>
                    </div>
                    <div className="h-2 bg-card rounded-full overflow-hidden border border-border mt-1">
                      <div
                        className="h-full bg-success"
                        style={{ width: `${(activeAgent.hp / activeAgent.maxHp) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.div>

          {/* Battle Message */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <AnimatePresence mode="wait">
              {battleEvents.length > 0 && (
                <motion.div
                  key={battleEvents[battleEvents.length - 1]?.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="panel px-6 py-3"
                >
                  <p className="text-sm">{battleEvents[battleEvents.length - 1]?.message}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Battle Menu - Bottom Section */}
        <div className="p-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Left: Dialog Box */}
            <div className="panel">
              <div className="panel-inner p-4 min-h-[120px]">
                <p className="text-xs text-muted-foreground mb-2">What will</p>
                <p className="text-sm font-bold mb-4">{activeAgent?.name || 'Claude Agent'} do?</p>
              </div>
            </div>

            {/* Right: Menu Options */}
            <div className="panel">
              <div className="panel-inner p-2">
                <AnimatePresence mode="wait">
                  {battleState.battleMenu === 'main' && (
                    <motion.div
                      key="main"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="grid grid-cols-2 gap-2"
                    >
                      {[
                        { id: 'skills', label: 'SKILLS', icon: '⚡' },
                        { id: 'tools', label: 'TOOLS', icon: '🔧' },
                        { id: 'agents', label: 'AGENTS', icon: '🤖' },
                        { id: 'run', label: 'RUN', icon: '🏃' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleMenuSelect(item.id as any)}
                          className="btn-pixel text-xs flex items-center gap-2 justify-center"
                        >
                          <span>{item.icon}</span>
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}

                  {battleState.battleMenu === 'skills' && (
                    <motion.div
                      key="skills"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-1"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] text-muted-foreground">SELECT SKILL</span>
                        <button onClick={handleBack} className="text-[10px] text-primary">← BACK</button>
                      </div>
                      {equippedSkillObjects.map((skill) => (
                        <button
                          key={skill!.id}
                          onClick={() => useSkillInBattle(skill!.id)}
                          className="w-full btn-pixel text-xs flex items-center justify-between"
                        >
                          <span className="flex items-center gap-2">
                            <span>{skill!.icon}</span>
                            <span>{skill!.name}</span>
                          </span>
                          <ChevronRight size={12} />
                        </button>
                      ))}
                    </motion.div>
                  )}

                  {battleState.battleMenu === 'agents' && (
                    <motion.div
                      key="agents"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-1"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] text-muted-foreground">SELECT AGENT</span>
                        <button onClick={handleBack} className="text-[10px] text-primary">← BACK</button>
                      </div>
                      {equippedAgentObjects.map((agent) => (
                        <button
                          key={agent!.id}
                          onClick={() => setActiveAgent(agent!.id)}
                          disabled={agent!.id === activeAgent?.id}
                          className={`w-full btn-pixel text-xs flex items-center justify-between ${agent!.id === activeAgent?.id ? 'opacity-50' : ''}`}
                        >
                          <span className="flex items-center gap-2">
                            <span>{agent!.icon}</span>
                            <span>{agent!.name}</span>
                          </span>
                          {agent!.id === activeAgent?.id && <span className="text-[10px]">ACTIVE</span>}
                        </button>
                      ))}
                    </motion.div>
                  )}

                  {battleState.battleMenu === 'tools' && (
                    <motion.div
                      key="tools"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-1"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] text-muted-foreground">SELECT TOOL</span>
                        <button onClick={handleBack} className="text-[10px] text-primary">← BACK</button>
                      </div>
                      {[
                        { id: 'read', name: 'Read', icon: '📖', desc: 'Read file contents' },
                        { id: 'write', name: 'Write', icon: '✏️', desc: 'Write to files' },
                        { id: 'bash', name: 'Bash', icon: '💻', desc: 'Execute commands' },
                        { id: 'grep', name: 'Grep', icon: '🔍', desc: 'Search patterns' },
                      ].map((tool) => (
                        <button
                          key={tool.id}
                          onClick={() => {
                            useSkillInBattle('debug'); // Use debug as proxy for tools
                          }}
                          className="w-full btn-pixel text-xs flex items-center justify-between"
                        >
                          <span className="flex items-center gap-2">
                            <span>{tool.icon}</span>
                            <span>{tool.name}</span>
                          </span>
                          <ChevronRight size={12} />
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Victory Modal */}
      <AnimatePresence>
        {showVictory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="panel max-w-lg w-full"
            >
              <div className="panel-inner p-8 text-center">
                {/* Header */}
                <div className="bg-card-foreground/10 -mx-8 -mt-8 px-8 py-4 mb-6">
                  <h2 className="text-lg font-bold">TASK COMPLETED:</h2>
                  <h1 className="text-xl font-bold text-primary text-glow-primary">{gym.name.toUpperCase().replace('GYM', 'BUILD')}!</h1>
                </div>

                {/* Champions */}
                <div className="flex justify-center gap-6 mb-6">
                  {battleState.usedAgents.map((agentId) => {
                    const agent = agents.find(a => a.id === agentId);
                    if (!agent) return null;
                    return (
                      <motion.div
                        key={agentId}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-center"
                      >
                        <div
                          className="w-16 h-16 rounded-lg flex items-center justify-center text-3xl mb-2 mx-auto"
                          style={{ backgroundColor: agent.color + '40' }}
                        >
                          {agent.icon}
                        </div>
                        <span className="text-xs">{agent.name}</span>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Confetti Effect */}
                <div className="flex justify-center gap-1 mb-6">
                  {['🎉', '✨', '🎊', '⭐', '🎉'].map((emoji, i) => (
                    <motion.span
                      key={i}
                      animate={{ y: [0, -10, 0] }}
                      transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }}
                      className="text-2xl"
                    >
                      {emoji}
                    </motion.span>
                  ))}
                </div>

                {/* Footer */}
                <div className="bg-card-foreground/10 -mx-8 -mb-8 px-8 py-4">
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Trophy className="text-warning" size={20} />
                    <span className="text-sm font-bold">THE CODING CHAMPIONS!</span>
                    <Sparkles className="text-warning" size={20} />
                  </div>
                  <button
                    onClick={() => {
                      setShowVictory(false);
                      clearBattle();
                      navigate('/overworld');
                    }}
                    className="btn-pixel text-xs w-full"
                  >
                    CONTINUE
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GymBattlePage;
