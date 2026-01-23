import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/shared/Header';
import { MovesetPanel } from '@/components/shared/MovesetPanel';
import { BattleLog } from '@/components/shared/BattleLog';
import { useSkillStore } from '@/store/skillStore';
import { Swords, Play, RotateCcw } from 'lucide-react';

const mockBattleSequence = [
  { type: 'info' as const, message: 'Battle started!', delay: 500 },
  { type: 'info' as const, message: 'Analyzing project requirements...', delay: 1000 },
  { type: 'skill' as const, message: 'Activating Frontend Design skill...', delay: 1500 },
  { type: 'success' as const, message: 'Component structure created', delay: 2000 },
  { type: 'skill' as const, message: 'Applying responsive layout patterns...', delay: 2500 },
  { type: 'success' as const, message: 'Mobile breakpoints configured', delay: 3000 },
  { type: 'info' as const, message: 'Running style optimizations...', delay: 3500 },
  { type: 'success' as const, message: 'CSS bundle size reduced by 23%', delay: 4000 },
  { type: 'skill' as const, message: 'Implementing animations...', delay: 4500 },
  { type: 'success' as const, message: 'Smooth transitions added', delay: 5000 },
  { type: 'info' as const, message: 'Final review in progress...', delay: 5500 },
  { type: 'success' as const, message: '✓ BATTLE COMPLETE - VICTORY!', delay: 6000 },
];

const BattlePage = () => {
  const { 
    skills, 
    equippedSkills, 
    battleEvents, 
    isBattling, 
    battleGoal,
    startBattle, 
    addBattleEvent, 
    endBattle,
    clearBattle 
  } = useSkillStore();
  
  const [goalInput, setGoalInput] = useState('');
  const [battleComplete, setBattleComplete] = useState(false);

  const equippedSkillObjects = equippedSkills
    .filter(Boolean)
    .map(id => skills.find(s => s.id === id))
    .filter(Boolean);

  const hasEquippedSkills = equippedSkillObjects.length > 0;

  const runBattle = useCallback(async () => {
    if (!goalInput.trim() || !hasEquippedSkills) return;

    setBattleComplete(false);
    startBattle(goalInput);

    // Simulate battle with mock events
    for (const event of mockBattleSequence) {
      await new Promise(resolve => setTimeout(resolve, event.delay - (mockBattleSequence.indexOf(event) > 0 ? mockBattleSequence[mockBattleSequence.indexOf(event) - 1].delay : 0)));
      
      let message = event.message;
      // Customize messages with actual skill names
      if (event.type === 'skill' && equippedSkillObjects.length > 0) {
        const randomSkill = equippedSkillObjects[Math.floor(Math.random() * equippedSkillObjects.length)];
        if (randomSkill) {
          message = `Activating ${randomSkill.name} skill...`;
        }
      }
      
      addBattleEvent({ type: event.type, message });
    }

    setBattleComplete(true);
    endBattle(true);
  }, [goalInput, hasEquippedSkills, startBattle, addBattleEvent, endBattle, equippedSkillObjects]);

  const handleReset = () => {
    clearBattle();
    setGoalInput('');
    setBattleComplete(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto p-4">
        <div className="grid lg:grid-cols-2 gap-4 h-full">
          {/* Left: Battle Arena */}
          <div className="flex flex-col gap-4">
            {/* Title */}
            <div className="panel">
              <div className="panel-inner flex items-center gap-3">
                <Swords className="w-6 h-6 text-primary" />
                <div>
                  <h1 className="text-sm font-bold text-foreground">BATTLE ARENA</h1>
                  <p className="text-[10px] text-muted-foreground">
                    Test your equipped skills against a coding challenge
                  </p>
                </div>
              </div>
            </div>

            {/* Goal Input */}
            <div className="panel">
              <div className="panel-inner">
                <label className="text-[10px] text-muted-foreground block mb-2">
                  BATTLE GOAL
                </label>
                <textarea
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  disabled={isBattling}
                  placeholder="Describe your coding challenge... (e.g., Build a landing page with responsive design)"
                  className="w-full bg-input border-2 border-border rounded-sm p-3 text-xs min-h-[100px] focus:outline-none focus:border-primary transition-colors resize-none disabled:opacity-50"
                />
              </div>
            </div>

            {/* Equipped Skills Display */}
            <MovesetPanel />

            {/* Battle Controls */}
            <div className="panel">
              <div className="panel-inner">
                <div className="flex gap-3">
                  <button
                    onClick={runBattle}
                    disabled={isBattling || !goalInput.trim() || !hasEquippedSkills}
                    className={`flex-1 btn-pixel text-xs flex items-center justify-center gap-2 ${
                      isBattling || !goalInput.trim() || !hasEquippedSkills
                        ? 'opacity-50 cursor-not-allowed'
                        : 'bg-success border-success hover:bg-success/80'
                    }`}
                  >
                    <Play size={14} />
                    {isBattling ? 'BATTLING...' : 'START BATTLE'}
                  </button>
                  
                  <button
                    onClick={handleReset}
                    disabled={isBattling}
                    className="btn-pixel text-xs flex items-center justify-center gap-2"
                  >
                    <RotateCcw size={14} />
                    RESET
                  </button>
                </div>

                {!hasEquippedSkills && (
                  <p className="text-[10px] text-warning mt-3 text-center">
                    ⚠️ Equip at least one skill to battle!
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right: Battle Log */}
          <div className="flex flex-col gap-4">
            <BattleLog events={battleEvents} />

            {/* Battle Summary */}
            {battleComplete && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="panel"
              >
                <div className="panel-inner text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', delay: 0.2 }}
                    className="text-5xl mb-4"
                  >
                    🏆
                  </motion.div>
                  <h2 className="text-lg font-bold text-success text-glow-success mb-2">
                    VICTORY!
                  </h2>
                  <p className="text-[10px] text-muted-foreground mb-4">
                    You successfully completed: {battleGoal}
                  </p>
                  
                  <div className="flex justify-center gap-4 mb-4">
                    <div className="text-center">
                      <span className="text-2xl block mb-1">⚡</span>
                      <span className="text-[10px] text-muted-foreground">SKILLS USED</span>
                      <span className="text-sm font-bold text-primary block">{equippedSkillObjects.length}</span>
                    </div>
                    <div className="text-center">
                      <span className="text-2xl block mb-1">📊</span>
                      <span className="text-[10px] text-muted-foreground">ACTIONS</span>
                      <span className="text-sm font-bold text-primary block">{battleEvents.length}</span>
                    </div>
                    <div className="text-center">
                      <span className="text-2xl block mb-1">✓</span>
                      <span className="text-[10px] text-muted-foreground">SUCCESS RATE</span>
                      <span className="text-sm font-bold text-success block">100%</span>
                    </div>
                  </div>

                  <button
                    onClick={handleReset}
                    className="btn-pixel text-xs"
                  >
                    NEW BATTLE
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default BattlePage;
