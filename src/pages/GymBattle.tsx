import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { Header } from '@/components/shared/Header';
import { useSkillStore } from '@/store/skillStore';
import { ChevronRight, Trophy, Sparkles, Zap, Shield, Target } from 'lucide-react';

const GymBattlePage = () => {
  const { gymId } = useParams();
  const navigate = useNavigate();
  const [showVictory, setShowVictory] = useState(false);
  const [showDamage, setShowDamage] = useState<{ amount: number; critical: boolean } | null>(null);
  const [shakeEnemy, setShakeEnemy] = useState(false);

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

  // Show damage animation when battle events occur
  useEffect(() => {
    const lastEvent = battleEvents[battleEvents.length - 1];
    if (lastEvent && (lastEvent.type === 'damage' || lastEvent.type === 'critical')) {
      // Extract damage from message
      const match = lastEvent.message.match(/(\d+)/);
      if (match) {
        setShowDamage({ amount: parseInt(match[1]), critical: lastEvent.type === 'critical' });
        setShakeEnemy(true);
        setTimeout(() => {
          setShowDamage(null);
          setShakeEnemy(false);
        }, 800);
      }
    }
  }, [battleEvents]);

  const gym = battleState.currentGym;
  const activeAgent = battleState.activeAgent;

  if (!gym) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-900 to-slate-800">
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
  const agentHpPercent = activeAgent ? (activeAgent.hp / activeAgent.maxHp) * 100 : 100;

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

  const handleUseSkill = (skillId: string) => {
    useSkillInBattle(skillId);
  };

  const gymLevel = gym.difficulty === 'elite' ? 50 : gym.difficulty === 'hard' ? 40 : gym.difficulty === 'medium' ? 30 : 20;

  return (
    <div className="min-h-screen flex flex-col overflow-hidden">
      {/* Battle Background */}
      <div className="fixed inset-0 bg-gradient-to-b from-sky-400 via-sky-300 to-emerald-400" />

      {/* Battle Platform Pattern */}
      <div className="fixed inset-0 opacity-20">
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-emerald-600 to-transparent" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />

        <main className="flex-1 flex flex-col">
          {/* Battle Arena - Top Section */}
          <div className="flex-1 relative p-4">

            {/* Enemy (Gym Leader) Side - Top Right */}
            <motion.div
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="absolute top-4 right-4 w-80"
            >
              {/* Enemy HP Bar - Pokemon Style */}
              <div className="bg-slate-800/90 rounded-lg p-3 border-2 border-slate-600 shadow-xl">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-bold text-white">{gym.leaderName}</span>
                  <span className="text-xs text-slate-300">Lv.{gymLevel}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-yellow-400">HP</span>
                  <div className="flex-1 h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-500">
                    <motion.div
                      className={`h-full transition-colors duration-300 ${
                        hpPercent > 50 ? 'bg-emerald-400' : hpPercent > 25 ? 'bg-yellow-400' : 'bg-red-500'
                      }`}
                      initial={{ width: '100%' }}
                      animate={{ width: `${hpPercent}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </div>
                <div className="text-right text-xs text-slate-400 mt-1">
                  {battleState.gymLeaderHp}/{battleState.gymLeaderMaxHp}
                </div>
              </div>

              {/* Enemy Sprite/Icon */}
              <div className="flex justify-end mt-4">
                <motion.div
                  animate={shakeEnemy ? {
                    x: [0, -10, 10, -10, 10, 0],
                    filter: ['brightness(1)', 'brightness(2)', 'brightness(1)']
                  } : { y: [0, -8, 0] }}
                  transition={shakeEnemy ? { duration: 0.4 } : { repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  className="relative"
                >
                  <div
                    className="w-32 h-32 rounded-2xl flex items-center justify-center text-6xl shadow-2xl border-4"
                    style={{
                      backgroundColor: gym.color + '40',
                      borderColor: gym.color,
                      boxShadow: `0 0 30px ${gym.color}50`
                    }}
                  >
                    {gym.icon}
                  </div>

                  {/* Damage Number Popup */}
                  <AnimatePresence>
                    {showDamage && (
                      <motion.div
                        initial={{ opacity: 0, y: 0, scale: 0.5 }}
                        animate={{ opacity: 1, y: -40, scale: 1.2 }}
                        exit={{ opacity: 0, y: -60 }}
                        className={`absolute top-0 left-1/2 -translate-x-1/2 font-bold text-2xl ${
                          showDamage.critical ? 'text-yellow-300' : 'text-white'
                        }`}
                        style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
                      >
                        {showDamage.critical && <span className="text-sm">CRIT! </span>}
                        -{showDamage.amount}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>
            </motion.div>

            {/* Player Agent Side - Bottom Left */}
            <motion.div
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="absolute bottom-36 left-4 w-80"
            >
              {activeAgent && (
                <>
                  {/* Agent Sprite */}
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                    className="mb-4"
                  >
                    <div
                      className="w-28 h-28 rounded-2xl flex items-center justify-center text-5xl shadow-2xl border-4"
                      style={{
                        backgroundColor: activeAgent.color + '40',
                        borderColor: activeAgent.color,
                        boxShadow: `0 0 25px ${activeAgent.color}40`
                      }}
                    >
                      {activeAgent.icon}
                    </div>
                  </motion.div>

                  {/* Agent HP Bar */}
                  <div className="bg-slate-800/90 rounded-lg p-3 border-2 border-slate-600 shadow-xl">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-bold text-white">{activeAgent.name}</span>
                      <span className="text-xs text-slate-300">Lv.{activeAgent.level || 1}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-emerald-400">HP</span>
                      <div className="flex-1 h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-500">
                        <div
                          className={`h-full transition-all duration-300 ${
                            agentHpPercent > 50 ? 'bg-emerald-400' : agentHpPercent > 25 ? 'bg-yellow-400' : 'bg-red-500'
                          }`}
                          style={{ width: `${agentHpPercent}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-right text-xs text-slate-400 mt-1">
                      {activeAgent.hp}/{activeAgent.maxHp}
                    </div>
                  </div>
                </>
              )}
            </motion.div>

            {/* Battle Message - Center */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <AnimatePresence mode="wait">
                {battleEvents.length > 0 && (
                  <motion.div
                    key={battleEvents[battleEvents.length - 1]?.id}
                    initial={{ opacity: 0, y: 20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="bg-slate-900/95 border-2 border-slate-600 rounded-xl px-8 py-4 shadow-2xl max-w-md"
                  >
                    <p className="text-sm text-white text-center">{battleEvents[battleEvents.length - 1]?.message}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Battle Menu - Bottom Section (Pokemon Style) */}
          <div className="p-4 bg-slate-900/80 border-t-4 border-slate-600">
            <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
              {/* Left: What will X do? */}
              <div className="bg-slate-800 rounded-xl border-4 border-slate-600 shadow-xl overflow-hidden">
                <div className="bg-gradient-to-r from-slate-700 to-slate-600 px-4 py-2 border-b-2 border-slate-500">
                  <p className="text-xs text-slate-300">What will</p>
                  <p className="text-sm font-bold text-white">{activeAgent?.name || 'Agent'} do?</p>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-400 space-y-1">
                    <div className="flex items-center gap-2">
                      <Zap size={12} className="text-yellow-400" />
                      <span>Turn {battleState.turnCount}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Target size={12} className="text-red-400" />
                      <span>Enemy HP: {Math.round(hpPercent)}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Menu Options */}
              <div className="bg-slate-800 rounded-xl border-4 border-slate-600 shadow-xl overflow-hidden">
                <AnimatePresence mode="wait">
                  {battleState.battleMenu === 'main' && (
                    <motion.div
                      key="main"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="grid grid-cols-2 gap-1 p-2"
                    >
                      {[
                        { id: 'skills', label: 'SKILLS', icon: '⚡', color: 'from-yellow-500 to-orange-500' },
                        { id: 'tools', label: 'TOOLS', icon: '🔧', color: 'from-blue-500 to-cyan-500' },
                        { id: 'agents', label: 'AGENTS', icon: '🤖', color: 'from-purple-500 to-pink-500' },
                        { id: 'run', label: 'RUN', icon: '🏃', color: 'from-slate-500 to-slate-600' },
                      ].map((item) => (
                        <motion.button
                          key={item.id}
                          onClick={() => handleMenuSelect(item.id as any)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`bg-gradient-to-br ${item.color} rounded-lg px-4 py-3 text-xs font-bold text-white flex items-center gap-2 justify-center shadow-lg border-2 border-white/20`}
                        >
                          <span className="text-base">{item.icon}</span>
                          <span>{item.label}</span>
                        </motion.button>
                      ))}
                    </motion.div>
                  )}

                  {battleState.battleMenu === 'skills' && (
                    <motion.div
                      key="skills"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="p-2"
                    >
                      <div className="flex items-center justify-between mb-2 px-2">
                        <span className="text-xs text-slate-300 font-bold">SELECT SKILL</span>
                        <button onClick={handleBack} className="text-xs text-yellow-400 hover:text-yellow-300">
                          ← BACK
                        </button>
                      </div>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {equippedSkillObjects.map((skill) => (
                          <motion.button
                            key={skill!.id}
                            onClick={() => handleUseSkill(skill!.id)}
                            whileHover={{ scale: 1.01, x: 4 }}
                            whileTap={{ scale: 0.99 }}
                            className="w-full bg-slate-700 hover:bg-slate-600 rounded-lg px-3 py-2 text-xs flex items-center justify-between transition-colors border border-slate-500"
                          >
                            <span className="flex items-center gap-2 text-white">
                              <span className="text-base">{skill!.icon}</span>
                              <span className="font-bold">{skill!.name}</span>
                            </span>
                            <span className="flex items-center gap-2 text-slate-400">
                              <span className="text-[10px]">PWR:{skill!.power || 20}</span>
                              <ChevronRight size={14} />
                            </span>
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {battleState.battleMenu === 'agents' && (
                    <motion.div
                      key="agents"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="p-2"
                    >
                      <div className="flex items-center justify-between mb-2 px-2">
                        <span className="text-xs text-slate-300 font-bold">SELECT AGENT</span>
                        <button onClick={handleBack} className="text-xs text-yellow-400 hover:text-yellow-300">
                          ← BACK
                        </button>
                      </div>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {equippedAgentObjects.map((agent) => (
                          <motion.button
                            key={agent!.id}
                            onClick={() => setActiveAgent(agent!.id)}
                            disabled={agent!.id === activeAgent?.id}
                            whileHover={{ scale: agent!.id === activeAgent?.id ? 1 : 1.01, x: agent!.id === activeAgent?.id ? 0 : 4 }}
                            className={`w-full rounded-lg px-3 py-2 text-xs flex items-center justify-between transition-colors border ${
                              agent!.id === activeAgent?.id
                                ? 'bg-emerald-900/50 border-emerald-500 opacity-60'
                                : 'bg-slate-700 hover:bg-slate-600 border-slate-500'
                            }`}
                          >
                            <span className="flex items-center gap-2 text-white">
                              <span className="text-base">{agent!.icon}</span>
                              <span className="font-bold">{agent!.name}</span>
                            </span>
                            {agent!.id === activeAgent?.id ? (
                              <span className="text-[10px] text-emerald-400 font-bold">ACTIVE</span>
                            ) : (
                              <span className="text-[10px] text-slate-400">HP: {agent!.hp}/{agent!.maxHp}</span>
                            )}
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {battleState.battleMenu === 'tools' && (
                    <motion.div
                      key="tools"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="p-2"
                    >
                      <div className="flex items-center justify-between mb-2 px-2">
                        <span className="text-xs text-slate-300 font-bold">SELECT TOOL</span>
                        <button onClick={handleBack} className="text-xs text-yellow-400 hover:text-yellow-300">
                          ← BACK
                        </button>
                      </div>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {[
                          { id: 'cc-read', name: 'Read', icon: '📖', desc: 'Read file contents', power: 15 },
                          { id: 'cc-write', name: 'Write', icon: '✏️', desc: 'Write to files', power: 25 },
                          { id: 'cc-bash', name: 'Bash', icon: '💻', desc: 'Execute commands', power: 35 },
                          { id: 'cc-grep', name: 'Grep', icon: '🔍', desc: 'Search patterns', power: 20 },
                        ].map((tool) => (
                          <motion.button
                            key={tool.id}
                            onClick={() => handleUseSkill(tool.id)}
                            whileHover={{ scale: 1.01, x: 4 }}
                            whileTap={{ scale: 0.99 }}
                            className="w-full bg-slate-700 hover:bg-slate-600 rounded-lg px-3 py-2 text-xs flex items-center justify-between transition-colors border border-slate-500"
                          >
                            <span className="flex items-center gap-2 text-white">
                              <span className="text-base">{tool.icon}</span>
                              <span className="font-bold">{tool.name}</span>
                            </span>
                            <span className="flex items-center gap-2 text-slate-400">
                              <span className="text-[10px]">PWR:{tool.power}</span>
                              <ChevronRight size={14} />
                            </span>
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Victory Modal */}
      <AnimatePresence>
        {showVictory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0, rotateY: 90 }}
              animate={{ scale: 1, opacity: 1, rotateY: 0 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="bg-gradient-to-b from-slate-800 to-slate-900 rounded-2xl max-w-lg w-full border-4 border-yellow-500 shadow-2xl overflow-hidden"
              style={{ boxShadow: '0 0 50px rgba(234, 179, 8, 0.3)' }}
            >
              {/* Victory Header */}
              <div className="bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-500 px-8 py-4">
                <motion.h2
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="text-2xl font-bold text-slate-900 text-center"
                >
                  TASK COMPLETED!
                </motion.h2>
                <h1 className="text-lg font-bold text-slate-800 text-center">{gym.name.toUpperCase().replace('GYM', 'BUILD')}</h1>
              </div>

              <div className="p-8">
                {/* Champions Display */}
                <div className="text-center mb-6">
                  <p className="text-sm text-slate-400 mb-4">CHAMPION AGENTS</p>
                  <div className="flex justify-center gap-4">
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
                          <motion.div
                            animate={{ y: [0, -5, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            className="w-20 h-20 rounded-xl flex items-center justify-center text-4xl mb-2 mx-auto border-2"
                            style={{
                              backgroundColor: agent.color + '40',
                              borderColor: agent.color,
                              boxShadow: `0 0 20px ${agent.color}40`
                            }}
                          >
                            {agent.icon}
                          </motion.div>
                          <span className="text-xs text-white font-bold">{agent.name}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Celebration */}
                <div className="flex justify-center gap-2 mb-6">
                  {['🎉', '✨', '🏆', '✨', '🎉'].map((emoji, i) => (
                    <motion.span
                      key={i}
                      animate={{ y: [0, -15, 0], rotate: [0, 10, -10, 0] }}
                      transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.15 }}
                      className="text-3xl"
                    >
                      {emoji}
                    </motion.span>
                  ))}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center bg-slate-800 rounded-lg p-3">
                    <div className="text-yellow-400 text-xl mb-1">+{gym.reward || 100}</div>
                    <div className="text-[10px] text-slate-400">XP EARNED</div>
                  </div>
                  <div className="text-center bg-slate-800 rounded-lg p-3">
                    <div className="text-2xl mb-1">{gym.badge || '🏅'}</div>
                    <div className="text-[10px] text-slate-400">NEW BADGE</div>
                  </div>
                  <div className="text-center bg-slate-800 rounded-lg p-3">
                    <div className="text-emerald-400 text-xl mb-1">{battleState.turnCount}</div>
                    <div className="text-[10px] text-slate-400">TURNS</div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-center gap-2 mb-4">
                  <Trophy className="text-yellow-400" size={20} />
                  <span className="text-sm font-bold text-white">THE CODING CHAMPIONS!</span>
                  <Sparkles className="text-yellow-400" size={20} />
                </div>

                <button
                  onClick={() => {
                    setShowVictory(false);
                    clearBattle();
                    navigate('/overworld');
                  }}
                  className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-slate-900 font-bold py-3 rounded-xl transition-all shadow-lg"
                >
                  CONTINUE
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GymBattlePage;
