import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { Header } from '@/components/shared/Header';
import { useSkillStore } from '@/store/skillStore';
import { ChevronRight, Trophy, Sparkles } from 'lucide-react';

const GymBattlePage = () => {
  const { gymId } = useParams();
  const navigate = useNavigate();
  const [showVictory, setShowVictory] = useState(false);
  const [showDamage, setShowDamage] = useState<{ amount: number; critical: boolean } | null>(null);
  const [shakeEnemy, setShakeEnemy] = useState(false);
  const [textIndex, setTextIndex] = useState(0);
  const [currentMessage, setCurrentMessage] = useState('');

  const {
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

  // Typewriter effect for battle messages
  useEffect(() => {
    const lastEvent = battleEvents[battleEvents.length - 1];
    if (lastEvent) {
      setCurrentMessage('');
      setTextIndex(0);
      const message = lastEvent.message;

      const timer = setInterval(() => {
        setTextIndex(prev => {
          if (prev < message.length) {
            setCurrentMessage(message.slice(0, prev + 1));
            return prev + 1;
          }
          clearInterval(timer);
          return prev;
        });
      }, 30);

      // Show damage animation
      if (lastEvent.type === 'damage' || lastEvent.type === 'critical') {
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

      return () => clearInterval(timer);
    }
  }, [battleEvents]);

  const gym = battleState.currentGym;
  const activeAgent = battleState.activeAgent;

  if (!gym) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-900">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div
            className="bg-slate-800 border-4 border-slate-600 rounded-lg p-8 text-center"
            style={{ fontFamily: '"Press Start 2P", monospace' }}
          >
            <p className="text-[10px] text-slate-400 mb-4">GYM NOT FOUND</p>
            <button
              onClick={() => navigate('/overworld')}
              className="bg-yellow-500 text-slate-900 px-4 py-2 rounded text-[10px] font-bold"
              style={{ boxShadow: '0 4px 0 rgba(0,0,0,0.3)' }}
            >
              BACK TO MAP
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

  // HP Bar component
  const HPBar = ({ current, max, label, isEnemy = false }: { current: number; max: number; label: string; isEnemy?: boolean }) => {
    const percent = (current / max) * 100;
    const barColor = percent > 50 ? '#4CAF50' : percent > 25 ? '#FF9800' : '#F44336';

    return (
      <div
        className={`bg-slate-800 border-4 border-slate-600 rounded-lg p-2 ${isEnemy ? 'w-56' : 'w-48'}`}
        style={{ boxShadow: '4px 4px 0 rgba(0,0,0,0.3)', fontFamily: '"Press Start 2P", monospace' }}
      >
        <div className="flex justify-between items-center mb-1">
          <span className="text-[8px] text-white truncate max-w-[120px]">{label}</span>
          <span className="text-[8px] text-slate-400">Lv{gymLevel}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[8px] text-yellow-400">HP</span>
          <div className="flex-1 h-2 bg-slate-900 rounded-sm overflow-hidden border border-slate-500">
            <motion.div
              className="h-full"
              style={{ backgroundColor: barColor }}
              initial={{ width: '100%' }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
        <div className="text-right text-[8px] text-slate-400 mt-1">
          {current}/{max}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-900" style={{ fontFamily: '"Press Start 2P", monospace' }}>
      <Header />

      <main className="flex-1 flex flex-col">
        {/* Battle Arena */}
        <div className="flex-1 relative">
          {/* Battle background - retro gradient */}
          <div
            className="absolute inset-4 rounded-lg overflow-hidden border-4 border-slate-700"
            style={{ boxShadow: 'inset 0 0 50px rgba(0,0,0,0.5)' }}
          >
            {/* Sky gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-cyan-400 via-cyan-300 to-green-400" />

            {/* Ground */}
            <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-green-600 to-green-500" />

            {/* Battle platform lines */}
            <div className="absolute bottom-1/3 left-0 right-0 h-4 bg-green-700/50" />

            {/* Enemy side (top-right) */}
            <div className="absolute top-4 right-4">
              <HPBar current={battleState.gymLeaderHp} max={battleState.gymLeaderMaxHp} label={gym.leaderName} isEnemy />

              {/* Enemy sprite */}
              <div className="flex justify-end mt-4 mr-8">
                <motion.div
                  animate={shakeEnemy ? {
                    x: [0, -8, 8, -8, 8, 0],
                  } : { y: [0, -4, 0] }}
                  transition={shakeEnemy ? { duration: 0.3 } : { repeat: Infinity, duration: 1.5 }}
                  className="relative"
                >
                  <div
                    className="w-24 h-24 rounded-lg flex items-center justify-center text-5xl border-4"
                    style={{
                      backgroundColor: gym.color + '60',
                      borderColor: gym.color,
                      boxShadow: `0 8px 0 ${gym.color}80`,
                      imageRendering: 'pixelated',
                    }}
                  >
                    {gym.icon}
                  </div>

                  {/* Damage popup */}
                  <AnimatePresence>
                    {showDamage && (
                      <motion.div
                        initial={{ opacity: 0, y: 0, scale: 0.5 }}
                        animate={{ opacity: 1, y: -30, scale: 1 }}
                        exit={{ opacity: 0, y: -50 }}
                        className="absolute -top-2 left-1/2 -translate-x-1/2"
                      >
                        <span
                          className={`text-xl font-bold ${showDamage.critical ? 'text-yellow-300' : 'text-white'}`}
                          style={{ textShadow: '2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000' }}
                        >
                          {showDamage.critical && 'CRIT! '}-{showDamage.amount}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>
            </div>

            {/* Player side (bottom-left) */}
            <div className="absolute bottom-20 left-4">
              {activeAgent && (
                <>
                  {/* Agent sprite */}
                  <motion.div
                    animate={{ y: [0, -3, 0] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="mb-4"
                  >
                    <div
                      className="w-20 h-20 rounded-lg flex items-center justify-center text-4xl border-4"
                      style={{
                        backgroundColor: activeAgent.color + '60',
                        borderColor: activeAgent.color,
                        boxShadow: `0 6px 0 ${activeAgent.color}80`,
                        imageRendering: 'pixelated',
                      }}
                    >
                      {activeAgent.icon}
                    </div>
                  </motion.div>

                  <HPBar current={activeAgent.hp} max={activeAgent.maxHp} label={activeAgent.name} />
                </>
              )}
            </div>
          </div>
        </div>

        {/* Battle Menu - Bottom Section */}
        <div className="bg-slate-800 border-t-4 border-slate-600 p-4">
          <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
            {/* Text box */}
            <div
              className="bg-white border-4 border-slate-900 rounded-lg p-3 min-h-[100px]"
              style={{ boxShadow: '4px 4px 0 rgba(0,0,0,0.3)' }}
            >
              <p className="text-[10px] text-slate-900 leading-relaxed">
                {currentMessage || `What will ${activeAgent?.name || 'Agent'} do?`}
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ repeat: Infinity, duration: 0.5 }}
                >
                  ▼
                </motion.span>
              </p>
            </div>

            {/* Menu buttons */}
            <div
              className="bg-white border-4 border-slate-900 rounded-lg p-2"
              style={{ boxShadow: '4px 4px 0 rgba(0,0,0,0.3)' }}
            >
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
                      { id: 'skills', label: 'SKILL', color: '#FF9800' },
                      { id: 'tools', label: 'TOOL', color: '#2196F3' },
                      { id: 'agents', label: 'AGENT', color: '#9C27B0' },
                      { id: 'run', label: 'RUN', color: '#607D8B' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleMenuSelect(item.id as any)}
                        className="px-3 py-2 rounded text-[10px] font-bold text-white transition-transform active:scale-95 active:translate-y-1"
                        style={{
                          backgroundColor: item.color,
                          boxShadow: '0 4px 0 rgba(0,0,0,0.3)',
                        }}
                      >
                        {item.label}
                      </button>
                    ))}
                  </motion.div>
                )}

                {battleState.battleMenu === 'skills' && (
                  <motion.div
                    key="skills"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="h-full flex flex-col"
                  >
                    <button onClick={handleBack} className="text-[8px] text-slate-500 mb-2 text-left">← BACK</button>
                    <div className="space-y-1 flex-1 overflow-y-auto max-h-20">
                      {equippedSkillObjects.map((skill) => (
                        <button
                          key={skill!.id}
                          onClick={() => handleUseSkill(skill!.id)}
                          className="w-full bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 rounded px-2 py-1 text-[8px] text-left flex items-center justify-between text-slate-900"
                        >
                          <span className="flex items-center gap-1">
                            <span>{skill!.icon}</span>
                            <span>{skill!.name}</span>
                          </span>
                          <ChevronRight size={10} />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {battleState.battleMenu === 'agents' && (
                  <motion.div
                    key="agents"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="h-full flex flex-col"
                  >
                    <button onClick={handleBack} className="text-[8px] text-slate-500 mb-2 text-left">← BACK</button>
                    <div className="space-y-1 flex-1 overflow-y-auto max-h-20">
                      {equippedAgentObjects.map((agent) => (
                        <button
                          key={agent!.id}
                          onClick={() => setActiveAgent(agent!.id)}
                          disabled={agent!.id === activeAgent?.id}
                          className={`w-full border-2 rounded px-2 py-1 text-[8px] text-left flex items-center justify-between ${
                            agent!.id === activeAgent?.id
                              ? 'bg-green-100 border-green-300 text-green-700'
                              : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-900'
                          }`}
                        >
                          <span className="flex items-center gap-1">
                            <span>{agent!.icon}</span>
                            <span>{agent!.name}</span>
                          </span>
                          {agent!.id === activeAgent?.id ? (
                            <span className="text-[6px]">NOW</span>
                          ) : (
                            <span className="text-[6px] text-slate-400">{agent!.hp}HP</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {battleState.battleMenu === 'tools' && (
                  <motion.div
                    key="tools"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="h-full flex flex-col"
                  >
                    <button onClick={handleBack} className="text-[8px] text-slate-500 mb-2 text-left">← BACK</button>
                    <div className="space-y-1 flex-1 overflow-y-auto max-h-20">
                      {[
                        { id: 'cc-read', name: 'READ', icon: '📖' },
                        { id: 'cc-write', name: 'WRITE', icon: '✏️' },
                        { id: 'cc-bash', name: 'BASH', icon: '💻' },
                        { id: 'cc-grep', name: 'GREP', icon: '🔍' },
                      ].map((tool) => (
                        <button
                          key={tool.id}
                          onClick={() => handleUseSkill(tool.id)}
                          className="w-full bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 rounded px-2 py-1 text-[8px] text-left flex items-center justify-between text-slate-900"
                        >
                          <span className="flex items-center gap-1">
                            <span>{tool.icon}</span>
                            <span>{tool.name}</span>
                          </span>
                          <ChevronRight size={10} />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      {/* Victory Modal - Retro style */}
      <AnimatePresence>
        {showVictory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="bg-slate-800 border-4 rounded-lg max-w-md w-full overflow-hidden"
              style={{
                borderColor: '#FFD700',
                boxShadow: '8px 8px 0 rgba(0,0,0,0.5), 0 0 40px rgba(255,215,0,0.3)',
              }}
            >
              {/* Header */}
              <div
                className="bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-500 px-6 py-4 text-center"
                style={{ borderBottom: '4px solid #B8860B' }}
              >
                <motion.h2
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="text-lg text-slate-900 font-bold"
                >
                  VICTORY!
                </motion.h2>
                <p className="text-[10px] text-slate-800 mt-1">
                  {gym.name.toUpperCase()} CLEARED!
                </p>
              </div>

              <div className="p-6">
                {/* Champions */}
                <div className="text-center mb-6">
                  <p className="text-[8px] text-slate-400 mb-3">CHAMPION AGENTS</p>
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
                            animate={{ y: [0, -4, 0] }}
                            transition={{ repeat: Infinity, duration: 1 }}
                            className="w-16 h-16 rounded-lg flex items-center justify-center text-3xl mx-auto mb-1 border-4"
                            style={{
                              backgroundColor: agent.color + '60',
                              borderColor: agent.color,
                              boxShadow: `0 4px 0 ${agent.color}80`,
                            }}
                          >
                            {agent.icon}
                          </motion.div>
                          <span className="text-[8px] text-white">{agent.name}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Celebration */}
                <div className="flex justify-center gap-2 mb-6">
                  {['🎉', '⭐', '🏆', '⭐', '🎉'].map((emoji, i) => (
                    <motion.span
                      key={i}
                      animate={{ y: [0, -10, 0], rotate: [0, 10, -10, 0] }}
                      transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }}
                      className="text-2xl"
                    >
                      {emoji}
                    </motion.span>
                  ))}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-slate-900 border-2 border-slate-700 rounded-lg p-2 text-center">
                    <div className="text-yellow-400 text-sm">+{gym.reward || 100}</div>
                    <div className="text-[6px] text-slate-500">XP</div>
                  </div>
                  <div className="bg-slate-900 border-2 border-slate-700 rounded-lg p-2 text-center">
                    <div className="text-xl">{gym.badge || '🏅'}</div>
                    <div className="text-[6px] text-slate-500">BADGE</div>
                  </div>
                  <div className="bg-slate-900 border-2 border-slate-700 rounded-lg p-2 text-center">
                    <div className="text-green-400 text-sm">{battleState.turnCount}</div>
                    <div className="text-[6px] text-slate-500">TURNS</div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-center gap-2 mb-4">
                  <Trophy className="text-yellow-400" size={16} />
                  <span className="text-[10px] text-white">THE CODING CHAMPIONS!</span>
                  <Sparkles className="text-yellow-400" size={16} />
                </div>

                <button
                  onClick={() => {
                    setShowVictory(false);
                    clearBattle();
                    navigate('/overworld');
                  }}
                  className="w-full bg-yellow-500 text-slate-900 py-3 rounded text-[10px] font-bold transition-transform active:scale-95 active:translate-y-1"
                  style={{ boxShadow: '0 4px 0 #B8860B' }}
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
