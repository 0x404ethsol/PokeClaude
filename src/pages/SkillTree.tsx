import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '@/components/shared/Header';
import { useSkillStore, Skill } from '@/store/skillStore';

// ============ CONSTANTS ============
const TILE_SIZE = 48;
const PLAYER_SPEED = TILE_SIZE;
const ROOM_WIDTH = 14;
const ROOM_HEIGHT = 10;

// Category colors matching Pokemon box themes
const categoryColors: Record<string, { bg: string; border: string; name: string }> = {
  'claude-code': { bg: '#FFD93D', border: '#E6C235', name: 'CLAUDE CODE' },
  'codex': { bg: '#10B981', border: '#0EA572', name: 'CODEX' },
  'frontend': { bg: '#60A5FA', border: '#4B8DD9', name: 'FRONTEND' },
  'backend': { bg: '#34D399', border: '#2BB583', name: 'BACKEND' },
  'integration': { bg: '#F472B6', border: '#D964A3', name: 'INTEGRATION' },
  'meta': { bg: '#A78BFA', border: '#9575E6', name: 'META' },
  'documents': { bg: '#FB923C', border: '#E08236', name: 'DOCUMENTS' },
};

// ============ TYPEWRITER EFFECT ============
const TypewriterText = ({ text, onComplete }: { text: string; onComplete?: () => void }) => {
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setDisplayText('');
    setCurrentIndex(0);
  }, [text]);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timer = setTimeout(() => {
        setDisplayText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, 30);
      return () => clearTimeout(timer);
    } else if (onComplete) {
      onComplete();
    }
  }, [currentIndex, text, onComplete]);

  return (
    <span>
      {displayText}
      {currentIndex < text.length && (
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          |
        </motion.span>
      )}
    </span>
  );
};

// ============ SKILL SLOT COMPONENT ============
const SkillSlot = ({
  skill,
  isSelected,
  onClick,
  isEquipped
}: {
  skill: Skill | null;
  isSelected: boolean;
  onClick: () => void;
  isEquipped: boolean;
}) => {
  if (!skill) {
    return (
      <div className="w-14 h-14 bg-gray-800/50 border-2 border-gray-700 rounded-sm flex items-center justify-center">
        <span className="text-gray-600 text-2xl">-</span>
      </div>
    );
  }

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      className={`w-14 h-14 rounded-sm flex flex-col items-center justify-center relative transition-all ${
        isSelected
          ? 'bg-yellow-400 border-4 border-yellow-200 shadow-lg shadow-yellow-400/50'
          : isEquipped
            ? 'bg-green-500 border-2 border-green-300'
            : 'bg-gray-700 border-2 border-gray-500 hover:border-yellow-400'
      }`}
    >
      <span className="text-xl">{skill.icon}</span>
      {isEquipped && (
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full flex items-center justify-center">
          <span className="text-[8px] text-green-900 font-bold">E</span>
        </div>
      )}
    </motion.button>
  );
};

// ============ PARTY SLOT COMPONENT ============
const PartySlot = ({
  agentId,
  agents,
  onSelect,
  isSelected
}: {
  agentId: string | null;
  agents: typeof mockAgents;
  onSelect: () => void;
  isSelected: boolean;
}) => {
  const agent = agentId ? agents.find(a => a.id === agentId) : null;

  return (
    <motion.button
      onClick={onSelect}
      whileHover={{ scale: 1.05 }}
      className={`w-full h-16 rounded-sm flex items-center gap-3 px-3 transition-all ${
        isSelected
          ? 'bg-yellow-400/20 border-2 border-yellow-400'
          : agent
            ? 'bg-gray-800/80 border-2 border-gray-600 hover:border-yellow-400'
            : 'bg-gray-900/50 border-2 border-gray-700'
      }`}
    >
      {agent ? (
        <>
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
            style={{ backgroundColor: agent.color + '40' }}
          >
            {agent.icon}
          </div>
          <div className="flex-1 text-left">
            <div className="text-xs font-bold text-white">{agent.name}</div>
            <div className="text-[10px] text-gray-400">Lv.{agent.level}</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-green-400">HP</div>
            <div className="w-16 h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 rounded-full"
                style={{ width: `${(agent.hp / agent.maxHp) * 100}%` }}
              />
            </div>
          </div>
        </>
      ) : (
        <span className="text-gray-600 text-xs">Empty Slot</span>
      )}
    </motion.button>
  );
};

const mockAgents = useSkillStore.getState().agents;

// ============ MAIN COMPONENT ============
const SkillTreePage = () => {
  const {
    skills,
    agents,
    equippedSkills,
    equippedAgents,
    equipSkill,
    unequipSkill,
    equipAgent,
    unequipAgent,
  } = useSkillStore();

  // Player state
  const [playerPos, setPlayerPos] = useState({ x: 6, y: 7 });
  const [playerDirection, setPlayerDirection] = useState<'up' | 'down' | 'left' | 'right'>('up');
  const [isWalking, setIsWalking] = useState(false);

  // UI state
  const [showPC, setShowPC] = useState(false);
  const [currentBox, setCurrentBox] = useState<string>('claude-code');
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [selectedPartySlot, setSelectedPartySlot] = useState<number | null>(null);
  const [dialogText, setDialogText] = useState('Welcome to the SKILL CENTER!');
  const [showDialog, setShowDialog] = useState(true);
  const [pcView, setPcView] = useState<'boxes' | 'party'>('boxes');

  // Get skills for current box
  const boxSkills = skills.filter(s => s.category === currentBox);
  const selectedSkill = selectedSkillId ? skills.find(s => s.id === selectedSkillId) : null;

  // Handle keyboard input
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (showPC) {
      if (e.key === 'Escape' || e.key === 'x') {
        setShowPC(false);
        setDialogText('Come back anytime!');
      }
      return;
    }

    let newX = playerPos.x;
    let newY = playerPos.y;
    let moved = false;

    switch (e.key) {
      case 'ArrowUp':
      case 'w':
        setPlayerDirection('up');
        if (playerPos.y > 2) {
          newY = playerPos.y - 1;
          moved = true;
        }
        break;
      case 'ArrowDown':
      case 's':
        setPlayerDirection('down');
        if (playerPos.y < ROOM_HEIGHT - 1) {
          newY = playerPos.y + 1;
          moved = true;
        }
        break;
      case 'ArrowLeft':
      case 'a':
        setPlayerDirection('left');
        if (playerPos.x > 1) {
          newX = playerPos.x - 1;
          moved = true;
        }
        break;
      case 'ArrowRight':
      case 'd':
        setPlayerDirection('right');
        if (playerPos.x < ROOM_WIDTH - 2) {
          newX = playerPos.x + 1;
          moved = true;
        }
        break;
      case ' ':
      case 'z':
      case 'Enter':
        // Check if near PC (top left area)
        if (playerPos.x >= 1 && playerPos.x <= 3 && playerPos.y >= 2 && playerPos.y <= 4) {
          setShowPC(true);
          setDialogText('Accessing SKILL STORAGE SYSTEM...');
        }
        // Check if near Nurse Joy (counter)
        else if (playerPos.y === 3 && playerPos.x >= 5 && playerPos.x <= 8) {
          setDialogText('Your skills have been fully restored!');
        }
        break;
    }

    // Check for collision with furniture
    const blockedTiles = [
      // Counter
      { x: 5, y: 2 }, { x: 6, y: 2 }, { x: 7, y: 2 }, { x: 8, y: 2 },
      // PC desk
      { x: 2, y: 2 },
    ];

    const isBlocked = blockedTiles.some(t => t.x === newX && t.y === newY);

    if (moved && !isBlocked) {
      setIsWalking(true);
      setPlayerPos({ x: newX, y: newY });
      setTimeout(() => setIsWalking(false), 150);
    }
  }, [playerPos, showPC]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Handle skill equip/unequip
  const handleSkillAction = () => {
    if (!selectedSkillId) return;

    const isEquipped = equippedSkills.includes(selectedSkillId);
    if (isEquipped) {
      const slot = equippedSkills.findIndex(id => id === selectedSkillId);
      if (slot !== -1) unequipSkill(slot);
    } else {
      const emptySlot = equippedSkills.findIndex(s => s === null);
      if (emptySlot !== -1) {
        equipSkill(selectedSkillId, emptySlot);
      }
    }
  };

  // D-pad controls
  const handleDpadPress = (direction: 'up' | 'down' | 'left' | 'right') => {
    const event = new KeyboardEvent('keydown', {
      key: direction === 'up' ? 'ArrowUp' :
           direction === 'down' ? 'ArrowDown' :
           direction === 'left' ? 'ArrowLeft' : 'ArrowRight'
    });
    handleKeyDown(event);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-900">
      <Header />

      <main className="flex-1 flex flex-col items-center justify-center p-4">
        {/* Pokemon Center Room */}
        <div
          className="relative bg-gradient-to-b from-pink-200 to-pink-300 border-4 border-pink-400 rounded-lg overflow-hidden shadow-2xl"
          style={{
            width: ROOM_WIDTH * TILE_SIZE,
            height: ROOM_HEIGHT * TILE_SIZE,
            imageRendering: 'pixelated'
          }}
        >
          {/* Floor pattern */}
          <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${ROOM_WIDTH}, ${TILE_SIZE}px)` }}>
            {Array.from({ length: ROOM_WIDTH * ROOM_HEIGHT }).map((_, i) => {
              const x = i % ROOM_WIDTH;
              const y = Math.floor(i / ROOM_WIDTH);
              const isCheckerboard = (x + y) % 2 === 0;
              return (
                <div
                  key={i}
                  className={`${isCheckerboard ? 'bg-pink-100' : 'bg-pink-50'}`}
                  style={{ width: TILE_SIZE, height: TILE_SIZE }}
                />
              );
            })}
          </div>

          {/* Top wall */}
          <div
            className="absolute top-0 left-0 right-0 bg-gradient-to-b from-red-500 to-red-400 border-b-4 border-red-600"
            style={{ height: TILE_SIZE * 2 }}
          >
            {/* Pokeball emblem */}
            <div className="absolute left-1/2 top-2 -translate-x-1/2">
              <div className="w-20 h-20 relative">
                <div className="absolute inset-0 rounded-full bg-red-600 border-4 border-gray-800" />
                <div className="absolute inset-x-0 top-1/2 h-1 bg-gray-800 -translate-y-1/2" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-6 h-6 rounded-full bg-white border-4 border-gray-800" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1/2 rounded-b-full bg-white border-4 border-t-0 border-gray-800" />
              </div>
            </div>
          </div>

          {/* Counter */}
          <div
            className="absolute bg-gradient-to-b from-amber-600 to-amber-700 border-4 border-amber-800 rounded-t-lg"
            style={{
              left: 5 * TILE_SIZE,
              top: 2 * TILE_SIZE,
              width: 4 * TILE_SIZE,
              height: TILE_SIZE
            }}
          >
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-xs font-bold text-amber-200 tracking-wider">SKILL CENTER</div>
            </div>
          </div>

          {/* Nurse Joy */}
          <motion.div
            className="absolute flex flex-col items-center"
            style={{
              left: 6.5 * TILE_SIZE,
              top: 1.2 * TILE_SIZE,
            }}
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="text-3xl">👩‍⚕️</div>
            <div className="text-[8px] font-bold text-pink-600 mt-1">NURSE JOY</div>
          </motion.div>

          {/* PC Computer */}
          <motion.div
            className="absolute cursor-pointer"
            style={{
              left: 2 * TILE_SIZE,
              top: 2 * TILE_SIZE,
              width: TILE_SIZE,
              height: TILE_SIZE
            }}
            whileHover={{ scale: 1.1 }}
            animate={{
              boxShadow: playerPos.x >= 1 && playerPos.x <= 3 && playerPos.y >= 2 && playerPos.y <= 4
                ? ['0 0 10px #4ade80', '0 0 20px #4ade80', '0 0 10px #4ade80']
                : 'none'
            }}
            transition={{ duration: 1, repeat: Infinity }}
            onClick={() => setShowPC(true)}
          >
            <div className="w-full h-full bg-gray-700 rounded-sm border-2 border-gray-600 flex items-center justify-center">
              <div className="text-2xl">🖥️</div>
            </div>
            <div className="text-[8px] text-center font-bold text-gray-600 mt-1">PC</div>
          </motion.div>

          {/* Potted plants */}
          <div
            className="absolute text-2xl"
            style={{ left: 0.5 * TILE_SIZE, top: 2.3 * TILE_SIZE }}
          >
            🪴
          </div>
          <div
            className="absolute text-2xl"
            style={{ left: 10 * TILE_SIZE, top: 2.3 * TILE_SIZE }}
          >
            🪴
          </div>

          {/* Benches */}
          <div
            className="absolute flex gap-2"
            style={{ left: 10 * TILE_SIZE, top: 6 * TILE_SIZE }}
          >
            <div className="w-8 h-8 bg-amber-700 rounded-sm border-2 border-amber-800 flex items-center justify-center text-sm">🪑</div>
            <div className="w-8 h-8 bg-amber-700 rounded-sm border-2 border-amber-800 flex items-center justify-center text-sm">🪑</div>
          </div>

          {/* Door mat */}
          <div
            className="absolute bg-red-400 border-2 border-red-500"
            style={{
              left: 5 * TILE_SIZE,
              top: (ROOM_HEIGHT - 1) * TILE_SIZE,
              width: 4 * TILE_SIZE,
              height: TILE_SIZE / 2
            }}
          />

          {/* Player */}
          <motion.div
            className="absolute z-10"
            style={{
              left: playerPos.x * TILE_SIZE,
              top: playerPos.y * TILE_SIZE,
              width: TILE_SIZE,
              height: TILE_SIZE,
            }}
            animate={{
              x: 0,
              y: isWalking ? [-2, 0] : 0,
            }}
            transition={{ duration: 0.15 }}
          >
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-3xl" style={{
                transform: playerDirection === 'left' ? 'scaleX(-1)' : 'none',
                filter: 'drop-shadow(2px 2px 2px rgba(0,0,0,0.3))'
              }}>
                {playerDirection === 'up' ? '🧑' :
                 playerDirection === 'down' ? '🧑' : '🚶'}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Dialog Box */}
        <AnimatePresence>
          {showDialog && !showPC && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="mt-4 w-full max-w-lg bg-white border-4 border-gray-800 rounded-lg p-4 shadow-lg"
            >
              <div className="font-mono text-sm text-gray-800 min-h-[40px]">
                <TypewriterText text={dialogText} />
              </div>
              <motion.div
                className="text-right mt-2"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <span className="text-xs text-gray-500">▼</span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Controls hint */}
        <div className="mt-4 flex items-center gap-6 text-gray-500 text-xs">
          <span>WASD/Arrows: Move</span>
          <span>Space/Z: Interact</span>
        </div>

        {/* D-Pad for mobile */}
        <div className="mt-4 md:hidden">
          <div className="grid grid-cols-3 gap-1 w-32">
            <div />
            <button
              onTouchStart={() => handleDpadPress('up')}
              className="w-10 h-10 bg-gray-700 rounded-t-lg border-2 border-gray-600 flex items-center justify-center active:bg-gray-600"
            >
              ▲
            </button>
            <div />
            <button
              onTouchStart={() => handleDpadPress('left')}
              className="w-10 h-10 bg-gray-700 rounded-l-lg border-2 border-gray-600 flex items-center justify-center active:bg-gray-600"
            >
              ◀
            </button>
            <button
              onClick={() => {
                const event = new KeyboardEvent('keydown', { key: ' ' });
                handleKeyDown(event);
              }}
              className="w-10 h-10 bg-green-600 rounded-sm border-2 border-green-500 flex items-center justify-center active:bg-green-500 text-xs font-bold"
            >
              A
            </button>
            <button
              onTouchStart={() => handleDpadPress('right')}
              className="w-10 h-10 bg-gray-700 rounded-r-lg border-2 border-gray-600 flex items-center justify-center active:bg-gray-600"
            >
              ▶
            </button>
            <div />
            <button
              onTouchStart={() => handleDpadPress('down')}
              className="w-10 h-10 bg-gray-700 rounded-b-lg border-2 border-gray-600 flex items-center justify-center active:bg-gray-600"
            >
              ▼
            </button>
            <div />
          </div>
        </div>

        {/* PC Interface Modal */}
        <AnimatePresence>
          {showPC && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
              onClick={(e) => {
                if (e.target === e.currentTarget) setShowPC(false);
              }}
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="w-full max-w-4xl bg-gradient-to-b from-blue-900 to-blue-950 border-4 border-blue-400 rounded-lg overflow-hidden shadow-2xl"
              >
                {/* PC Header */}
                <div className="bg-blue-800 border-b-4 border-blue-600 p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🖥️</span>
                    <div>
                      <h2 className="text-lg font-bold text-blue-100">SKILL STORAGE SYSTEM</h2>
                      <p className="text-xs text-blue-300">Bill's PC - Connected</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowPC(false)}
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 border-2 border-red-400 rounded text-white text-xs font-bold"
                  >
                    LOG OUT [ESC]
                  </button>
                </div>

                {/* View Toggle */}
                <div className="bg-blue-800/50 border-b-2 border-blue-600 p-2 flex gap-2">
                  <button
                    onClick={() => setPcView('boxes')}
                    className={`px-4 py-2 rounded text-xs font-bold transition-all ${
                      pcView === 'boxes'
                        ? 'bg-yellow-400 text-yellow-900 border-2 border-yellow-300'
                        : 'bg-blue-700 text-blue-200 border-2 border-blue-600 hover:bg-blue-600'
                    }`}
                  >
                    📦 SKILL BOXES
                  </button>
                  <button
                    onClick={() => setPcView('party')}
                    className={`px-4 py-2 rounded text-xs font-bold transition-all ${
                      pcView === 'party'
                        ? 'bg-yellow-400 text-yellow-900 border-2 border-yellow-300'
                        : 'bg-blue-700 text-blue-200 border-2 border-blue-600 hover:bg-blue-600'
                    }`}
                  >
                    👥 AGENT PARTY
                  </button>
                </div>

                {/* Content */}
                <div className="p-4 min-h-[400px]">
                  {pcView === 'boxes' ? (
                    <div className="flex gap-4">
                      {/* Box selector */}
                      <div className="w-48 space-y-2">
                        <h3 className="text-xs font-bold text-blue-300 mb-2">SKILL BOXES</h3>
                        {Object.entries(categoryColors).map(([key, value]) => {
                          const skillCount = skills.filter(s => s.category === key).length;
                          return (
                            <button
                              key={key}
                              onClick={() => {
                                setCurrentBox(key);
                                setSelectedSkillId(null);
                              }}
                              className={`w-full px-3 py-2 rounded text-left transition-all ${
                                currentBox === key
                                  ? 'border-2 border-yellow-400 shadow-lg shadow-yellow-400/30'
                                  : 'border-2 border-transparent hover:border-white/30'
                              }`}
                              style={{
                                backgroundColor: currentBox === key ? value.bg : value.bg + '40',
                              }}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-gray-900">{value.name}</span>
                                <span className="text-[10px] text-gray-700">{skillCount}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Skills grid */}
                      <div className="flex-1">
                        <div
                          className="p-4 rounded-lg border-4"
                          style={{
                            backgroundColor: categoryColors[currentBox]?.bg + '20',
                            borderColor: categoryColors[currentBox]?.border
                          }}
                        >
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-bold" style={{ color: categoryColors[currentBox]?.bg }}>
                              BOX: {categoryColors[currentBox]?.name}
                            </h3>
                            <span className="text-xs text-gray-400">{boxSkills.length} skills</span>
                          </div>

                          <div className="grid grid-cols-6 gap-2">
                            {boxSkills.map(skill => (
                              <SkillSlot
                                key={skill.id}
                                skill={skill}
                                isSelected={selectedSkillId === skill.id}
                                isEquipped={equippedSkills.includes(skill.id)}
                                onClick={() => setSelectedSkillId(selectedSkillId === skill.id ? null : skill.id)}
                              />
                            ))}
                            {/* Empty slots */}
                            {Array.from({ length: Math.max(0, 12 - boxSkills.length) }).map((_, i) => (
                              <SkillSlot
                                key={`empty-${i}`}
                                skill={null}
                                isSelected={false}
                                isEquipped={false}
                                onClick={() => {}}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Selected skill details */}
                        {selectedSkill && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-4 p-4 bg-gray-800/80 rounded-lg border-2 border-gray-600"
                          >
                            <div className="flex items-start gap-4">
                              <div
                                className="w-16 h-16 rounded-lg flex items-center justify-center text-3xl"
                                style={{ backgroundColor: categoryColors[selectedSkill.category]?.bg + '40' }}
                              >
                                {selectedSkill.icon}
                              </div>
                              <div className="flex-1">
                                <h4 className="text-sm font-bold text-white">{selectedSkill.name}</h4>
                                <div className="flex gap-2 mt-1">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <span
                                      key={i}
                                      className={`text-xs ${i < selectedSkill.tier ? 'text-yellow-400' : 'text-gray-600'}`}
                                    >
                                      ★
                                    </span>
                                  ))}
                                </div>
                                <p className="text-xs text-gray-400 mt-2">{selectedSkill.description}</p>
                                <div className="flex gap-2 mt-2">
                                  {selectedSkill.power && (
                                    <span className="text-[10px] bg-red-500/30 text-red-300 px-2 py-0.5 rounded">
                                      PWR: {selectedSkill.power}
                                    </span>
                                  )}
                                  {selectedSkill.accuracy && (
                                    <span className="text-[10px] bg-blue-500/30 text-blue-300 px-2 py-0.5 rounded">
                                      ACC: {selectedSkill.accuracy}%
                                    </span>
                                  )}
                                </div>
                              </div>
                              <button
                                onClick={handleSkillAction}
                                className={`px-4 py-2 rounded text-xs font-bold ${
                                  equippedSkills.includes(selectedSkill.id)
                                    ? 'bg-red-600 hover:bg-red-500 text-white border-2 border-red-400'
                                    : equippedSkills.some(s => s === null)
                                      ? 'bg-green-600 hover:bg-green-500 text-white border-2 border-green-400'
                                      : 'bg-gray-600 text-gray-400 border-2 border-gray-500 cursor-not-allowed'
                                }`}
                              >
                                {equippedSkills.includes(selectedSkill.id)
                                  ? 'REMOVE'
                                  : equippedSkills.some(s => s === null)
                                    ? 'EQUIP'
                                    : 'FULL'}
                              </button>
                            </div>
                          </motion.div>
                        )}

                        {/* Equipped skills bar */}
                        <div className="mt-4 p-3 bg-gray-800/50 rounded-lg border-2 border-gray-700">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-gray-400">EQUIPPED SKILLS</span>
                            <span className="text-xs text-gray-500">{equippedSkills.filter(Boolean).length}/4</span>
                          </div>
                          <div className="flex gap-2">
                            {equippedSkills.map((skillId, idx) => {
                              const skill = skillId ? skills.find(s => s.id === skillId) : null;
                              return (
                                <div
                                  key={idx}
                                  className={`w-12 h-12 rounded flex items-center justify-center ${
                                    skill
                                      ? 'bg-green-600/30 border-2 border-green-500'
                                      : 'bg-gray-700/30 border-2 border-dashed border-gray-600'
                                  }`}
                                >
                                  {skill ? (
                                    <span className="text-xl">{skill.icon}</span>
                                  ) : (
                                    <span className="text-gray-600 text-xl">+</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Party view */
                    <div className="flex gap-4">
                      {/* Agent Party */}
                      <div className="w-72 space-y-2">
                        <h3 className="text-xs font-bold text-blue-300 mb-2">AGENT PARTY</h3>
                        {equippedAgents.map((agentId, idx) => (
                          <PartySlot
                            key={idx}
                            agentId={agentId}
                            agents={agents}
                            isSelected={selectedPartySlot === idx}
                            onSelect={() => setSelectedPartySlot(selectedPartySlot === idx ? null : idx)}
                          />
                        ))}
                      </div>

                      {/* Available agents */}
                      <div className="flex-1">
                        <h3 className="text-xs font-bold text-blue-300 mb-2">AVAILABLE AGENTS</h3>
                        <div className="grid grid-cols-2 gap-3">
                          {agents.filter(a => !equippedAgents.includes(a.id)).map(agent => (
                            <motion.button
                              key={agent.id}
                              whileHover={{ scale: 1.02 }}
                              onClick={() => {
                                if (selectedPartySlot !== null && equippedAgents[selectedPartySlot] === null) {
                                  equipAgent(agent.id, selectedPartySlot);
                                  setSelectedPartySlot(null);
                                }
                              }}
                              className={`p-3 rounded-lg border-2 transition-all ${
                                selectedPartySlot !== null && equippedAgents[selectedPartySlot] === null
                                  ? 'border-yellow-400 hover:bg-yellow-400/10 cursor-pointer'
                                  : 'border-gray-600 opacity-50 cursor-not-allowed'
                              }`}
                              style={{ backgroundColor: agent.color + '20' }}
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                                  style={{ backgroundColor: agent.color + '40' }}
                                >
                                  {agent.icon}
                                </div>
                                <div className="text-left">
                                  <div className="text-xs font-bold text-white">{agent.name}</div>
                                  <div className="text-[10px] text-gray-400">Lv.{agent.level}</div>
                                  <div className="text-[10px] text-gray-500 mt-1">{agent.skills.length} skills</div>
                                </div>
                              </div>
                            </motion.button>
                          ))}
                        </div>

                        {selectedPartySlot !== null && equippedAgents[selectedPartySlot] && (
                          <div className="mt-4 p-4 bg-gray-800/80 rounded-lg border-2 border-gray-600">
                            <p className="text-sm text-gray-300 mb-3">
                              Remove {agents.find(a => a.id === equippedAgents[selectedPartySlot])?.name} from party?
                            </p>
                            <button
                              onClick={() => {
                                unequipAgent(selectedPartySlot);
                                setSelectedPartySlot(null);
                              }}
                              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded border-2 border-red-400"
                            >
                              REMOVE FROM PARTY
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* PC Footer */}
                <div className="bg-blue-800/50 border-t-2 border-blue-600 p-3 flex items-center justify-between text-xs text-blue-300">
                  <span>Press ESC or X to exit</span>
                  <span>Skills: {skills.length} | Agents: {agents.length}</span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default SkillTreePage;
