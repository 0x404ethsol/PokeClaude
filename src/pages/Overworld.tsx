import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '@/components/shared/Header';
import { useNavigate, Link } from 'react-router-dom';
import { useSkillStore, Gym } from '@/store/skillStore';
import { Plus, Trash2, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

interface GymTileProps {
  gym: Gym;
  position: { x: number; y: number };
  isSelected: boolean;
  onClick: () => void;
}

const GymTile = ({ gym, position, isSelected, onClick }: GymTileProps) => {
  const difficultyColors = {
    easy: '#4CAF50',
    medium: '#FF9800',
    hard: '#F44336',
    elite: '#9C27B0',
  };

  return (
    <motion.div
      className="absolute cursor-pointer"
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        transform: 'translate(-50%, -50%)',
      }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
    >
      {/* Selection indicator */}
      {isSelected && (
        <motion.div
          className="absolute -inset-2 rounded-lg border-4 border-yellow-400"
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ repeat: Infinity, duration: 1 }}
          style={{ boxShadow: '0 0 20px rgba(250, 204, 21, 0.5)' }}
        />
      )}

      {/* Gym building - Pixel art style */}
      <div
        className="relative w-16 h-20 flex flex-col items-center"
        style={{ imageRendering: 'pixelated' }}
      >
        {/* Roof */}
        <div
          className="w-14 h-4 relative"
          style={{ backgroundColor: gym.color }}
        >
          <div
            className="absolute -left-1 -right-1 top-0 h-2"
            style={{
              backgroundColor: gym.color,
              clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
              transform: 'translateY(-100%)',
            }}
          />
        </div>

        {/* Building body */}
        <div
          className="w-12 h-10 flex items-center justify-center text-2xl border-2 border-b-4"
          style={{
            backgroundColor: gym.color + '90',
            borderColor: gym.color,
          }}
        >
          {gym.icon}
        </div>

        {/* Door */}
        <div className="w-4 h-4 bg-slate-900 border border-slate-700" />

        {/* Difficulty badge */}
        <div
          className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white"
          style={{ backgroundColor: difficultyColors[gym.difficulty] }}
        />

        {/* Completed star */}
        {gym.completed && (
          <motion.div
            className="absolute -top-3 left-1/2 -translate-x-1/2 text-xl"
            animate={{ rotate: [0, 10, -10, 0], y: [0, -2, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            ⭐
          </motion.div>
        )}
      </div>

      {/* Label */}
      <div className="text-center mt-1">
        <div
          className="text-[8px] font-bold px-1 py-0.5 bg-slate-900/80 rounded text-white whitespace-nowrap"
          style={{ fontFamily: '"Press Start 2P", monospace' }}
        >
          {gym.name.replace(' Gym', '').toUpperCase()}
        </div>
      </div>
    </motion.div>
  );
};

// Player sprite
const PlayerSprite = ({ position }: { position: { x: number; y: number } }) => {
  return (
    <motion.div
      className="absolute z-20"
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        transform: 'translate(-50%, -50%)',
      }}
      animate={{ y: [0, -2, 0] }}
      transition={{ repeat: Infinity, duration: 0.5 }}
    >
      <div
        className="w-8 h-10 flex items-center justify-center text-2xl"
        style={{ imageRendering: 'pixelated' }}
      >
        🧑‍💻
      </div>
    </motion.div>
  );
};

// Decorative elements
const Tree = ({ x, y }: { x: number; y: number }) => (
  <div
    className="absolute text-2xl"
    style={{
      left: `${x}%`,
      top: `${y}%`,
      transform: 'translate(-50%, -50%)',
      imageRendering: 'pixelated',
    }}
  >
    🌲
  </div>
);

const Flower = ({ x, y, type }: { x: number; y: number; type: number }) => (
  <div
    className="absolute text-sm"
    style={{
      left: `${x}%`,
      top: `${y}%`,
      transform: 'translate(-50%, -50%)',
    }}
  >
    {type === 0 ? '🌸' : type === 1 ? '🌼' : '🌺'}
  </div>
);

const Rock = ({ x, y }: { x: number; y: number }) => (
  <div
    className="absolute text-lg"
    style={{
      left: `${x}%`,
      top: `${y}%`,
      transform: 'translate(-50%, -50%)',
    }}
  >
    🪨
  </div>
);

const OverworldPage = () => {
  const navigate = useNavigate();
  const { gyms, badges, battlesWon, deleteGym } = useSkillStore();
  const [selectedGymId, setSelectedGymId] = useState<string | null>(null);
  const [playerPos, setPlayerPos] = useState({ x: 50, y: 50 });

  const selectedGym = gyms.find(g => g.id === selectedGymId);

  // Calculate gym positions in a grid pattern
  const getGymPosition = (index: number, total: number) => {
    const cols = Math.ceil(Math.sqrt(total));
    const row = Math.floor(index / cols);
    const col = index % cols;

    const startX = 20;
    const startY = 25;
    const spacingX = 60 / Math.max(cols - 1, 1);
    const spacingY = 50 / Math.max(Math.ceil(total / cols) - 1, 1);

    return {
      x: startX + col * spacingX,
      y: startY + row * spacingY,
    };
  };

  const handleSelectGym = (gymId: string) => {
    setSelectedGymId(gymId);
  };

  const handleEnterGym = () => {
    if (selectedGymId) {
      navigate(`/gym-battle/${selectedGymId}`);
    }
  };

  const handleDeleteGym = () => {
    if (selectedGymId) {
      deleteGym(selectedGymId);
      setSelectedGymId(null);
    }
  };

  // D-pad movement
  const movePlayer = (dx: number, dy: number) => {
    setPlayerPos(prev => ({
      x: Math.max(5, Math.min(95, prev.x + dx * 5)),
      y: Math.max(10, Math.min(90, prev.y + dy * 5)),
    }));
  };

  const completedGyms = gyms.filter(g => g.completed).length;

  // Generate decorations
  const trees = [
    { x: 5, y: 15 }, { x: 95, y: 15 }, { x: 5, y: 85 }, { x: 95, y: 85 },
    { x: 10, y: 40 }, { x: 90, y: 40 }, { x: 10, y: 60 }, { x: 90, y: 60 },
    { x: 3, y: 50 }, { x: 97, y: 50 },
  ];

  const flowers = [
    { x: 15, y: 20, type: 0 }, { x: 85, y: 20, type: 1 }, { x: 15, y: 80, type: 2 },
    { x: 85, y: 80, type: 0 }, { x: 25, y: 15, type: 1 }, { x: 75, y: 15, type: 2 },
    { x: 25, y: 85, type: 0 }, { x: 75, y: 85, type: 1 }, { x: 50, y: 10, type: 2 },
    { x: 50, y: 90, type: 0 },
  ];

  const rocks = [
    { x: 8, y: 30 }, { x: 92, y: 30 }, { x: 8, y: 70 }, { x: 92, y: 70 },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-900">
      <Header />

      <main className="flex-1 relative overflow-hidden">
        {/* Game viewport with pixel art aesthetic */}
        <div
          className="absolute inset-4 rounded-lg overflow-hidden border-4 border-slate-700"
          style={{
            boxShadow: 'inset 0 0 50px rgba(0,0,0,0.5)',
            imageRendering: 'pixelated',
          }}
        >
          {/* Background layers */}
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-600 to-emerald-700" />

          {/* Grid pattern for grass */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `
                linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px),
                linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px)
              `,
              backgroundSize: '16px 16px',
            }}
          />

          {/* Darker grass patches */}
          <div className="absolute inset-0">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute bg-emerald-800/30 rounded"
                style={{
                  left: `${Math.random() * 90}%`,
                  top: `${Math.random() * 90}%`,
                  width: `${20 + Math.random() * 30}px`,
                  height: `${20 + Math.random() * 30}px`,
                }}
              />
            ))}
          </div>

          {/* Path/road */}
          <div
            className="absolute left-1/2 top-0 bottom-0 w-12 -translate-x-1/2 bg-amber-700/60"
            style={{ borderLeft: '2px dashed rgba(0,0,0,0.2)', borderRight: '2px dashed rgba(0,0,0,0.2)' }}
          />
          <div
            className="absolute top-1/2 left-0 right-0 h-12 -translate-y-1/2 bg-amber-700/60"
            style={{ borderTop: '2px dashed rgba(0,0,0,0.2)', borderBottom: '2px dashed rgba(0,0,0,0.2)' }}
          />

          {/* Central HQ */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
          >
            <motion.div
              className="w-20 h-24 flex flex-col items-center"
              animate={{ y: [0, -2, 0] }}
              transition={{ repeat: Infinity, duration: 3 }}
            >
              {/* HQ Building */}
              <div className="relative">
                <div className="w-16 h-4 bg-blue-500 rounded-t-lg" />
                <div className="w-20 h-12 bg-blue-600 border-4 border-blue-700 flex items-center justify-center">
                  <span className="text-2xl">🏛️</span>
                </div>
                <div className="w-6 h-4 bg-slate-900 mx-auto border border-slate-700" />
              </div>
              <div
                className="text-[8px] font-bold text-white bg-blue-900/90 px-2 py-1 rounded mt-1"
                style={{ fontFamily: '"Press Start 2P", monospace' }}
              >
                HQ
              </div>
            </motion.div>
          </div>

          {/* Decorations */}
          {trees.map((t, i) => <Tree key={`tree-${i}`} x={t.x} y={t.y} />)}
          {flowers.map((f, i) => <Flower key={`flower-${i}`} x={f.x} y={f.y} type={f.type} />)}
          {rocks.map((r, i) => <Rock key={`rock-${i}`} x={r.x} y={r.y} />)}

          {/* Gym tiles */}
          {gyms.map((gym, index) => (
            <GymTile
              key={gym.id}
              gym={gym}
              position={getGymPosition(index, gyms.length)}
              isSelected={selectedGymId === gym.id}
              onClick={() => handleSelectGym(gym.id)}
            />
          ))}

          {/* Player */}
          <PlayerSprite position={playerPos} />
        </div>

        {/* Overlay UI - Stats Panel (top-left) */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="absolute top-8 left-8 z-30"
        >
          <div
            className="bg-slate-800 border-4 border-slate-600 rounded-lg p-3 min-w-[160px]"
            style={{
              boxShadow: '4px 4px 0 rgba(0,0,0,0.3)',
              fontFamily: '"Press Start 2P", monospace',
            }}
          >
            <h2 className="text-[10px] text-yellow-400 mb-3">TRAINER STATS</h2>
            <div className="space-y-2 text-[8px]">
              <div className="flex justify-between text-white">
                <span className="text-slate-400">GYMS:</span>
                <span className="text-emerald-400">{completedGyms}/{gyms.length}</span>
              </div>
              <div className="flex justify-between text-white">
                <span className="text-slate-400">WINS:</span>
                <span className="text-blue-400">{battlesWon}</span>
              </div>
              <div className="flex justify-between text-white">
                <span className="text-slate-400">BADGES:</span>
                <span>{badges.length > 0 ? badges.slice(0, 4).join('') : '-'}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* D-Pad (bottom-left) */}
        <div className="absolute bottom-8 left-8 z-30">
          <div
            className="bg-slate-800 border-4 border-slate-600 rounded-lg p-2"
            style={{ boxShadow: '4px 4px 0 rgba(0,0,0,0.3)' }}
          >
            <div className="grid grid-cols-3 gap-1 w-24">
              <div />
              <button
                onClick={() => movePlayer(0, -1)}
                className="bg-slate-700 hover:bg-slate-600 active:bg-slate-500 rounded p-2 flex items-center justify-center"
              >
                <ChevronUp size={16} className="text-white" />
              </button>
              <div />
              <button
                onClick={() => movePlayer(-1, 0)}
                className="bg-slate-700 hover:bg-slate-600 active:bg-slate-500 rounded p-2 flex items-center justify-center"
              >
                <ChevronLeft size={16} className="text-white" />
              </button>
              <div className="bg-slate-900 rounded" />
              <button
                onClick={() => movePlayer(1, 0)}
                className="bg-slate-700 hover:bg-slate-600 active:bg-slate-500 rounded p-2 flex items-center justify-center"
              >
                <ChevronRight size={16} className="text-white" />
              </button>
              <div />
              <button
                onClick={() => movePlayer(0, 1)}
                className="bg-slate-700 hover:bg-slate-600 active:bg-slate-500 rounded p-2 flex items-center justify-center"
              >
                <ChevronDown size={16} className="text-white" />
              </button>
              <div />
            </div>
          </div>
        </div>

        {/* Selected Gym Panel (right side) */}
        <AnimatePresence>
          {selectedGym && (
            <motion.div
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 20, opacity: 0 }}
              className="absolute top-8 right-8 z-30 w-72"
            >
              <div
                className="bg-slate-800 border-4 rounded-lg overflow-hidden"
                style={{
                  borderColor: selectedGym.color,
                  boxShadow: `4px 4px 0 rgba(0,0,0,0.3), 0 0 20px ${selectedGym.color}40`,
                  fontFamily: '"Press Start 2P", monospace',
                }}
              >
                {/* Header */}
                <div
                  className="px-3 py-2 border-b-4"
                  style={{ backgroundColor: selectedGym.color, borderColor: selectedGym.color }}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{selectedGym.icon}</span>
                    <div>
                      <h3 className="text-[10px] font-bold text-white">
                        {selectedGym.name.toUpperCase()}
                      </h3>
                      <p className="text-[8px] text-white/80">
                        {selectedGym.leaderTitle}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-3 space-y-3">
                  <div className="space-y-2 text-[8px]">
                    <div className="flex justify-between">
                      <span className="text-slate-400">LEADER:</span>
                      <span className="text-white">{selectedGym.leaderName}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">LEVEL:</span>
                      <span
                        className="px-2 py-0.5 rounded text-white"
                        style={{
                          backgroundColor: selectedGym.difficulty === 'elite' ? '#9C27B0'
                            : selectedGym.difficulty === 'hard' ? '#F44336'
                            : selectedGym.difficulty === 'medium' ? '#FF9800'
                            : '#4CAF50'
                        }}
                      >
                        {selectedGym.difficulty.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">REWARD:</span>
                      <span className="text-yellow-400">{selectedGym.badge} +{selectedGym.reward || 100}XP</span>
                    </div>
                  </div>

                  <div className="border-t-2 border-slate-700 pt-2">
                    <p className="text-[8px] text-slate-400 leading-relaxed">
                      {selectedGym.taskDescription}
                    </p>
                  </div>

                  {/* Actions */}
                  {selectedGym.completed ? (
                    <div
                      className="flex items-center justify-center gap-2 py-2 rounded border-2"
                      style={{ backgroundColor: '#4CAF5040', borderColor: '#4CAF50' }}
                    >
                      <span className="text-[10px] text-emerald-400">✓ CLEARED</span>
                      <span className="text-lg">{selectedGym.badge}</span>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={handleEnterGym}
                        className="flex-1 py-2 rounded text-[10px] font-bold text-slate-900 transition-transform active:scale-95"
                        style={{
                          backgroundColor: selectedGym.color,
                          boxShadow: '0 4px 0 rgba(0,0,0,0.3)',
                        }}
                      >
                        ⚔️ BATTLE!
                      </button>
                      <button
                        onClick={handleDeleteGym}
                        className="px-3 py-2 rounded bg-red-500/20 text-red-400 border-2 border-red-500/50 hover:bg-red-500/30 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Badges display (bottom-right) */}
        {badges.length > 0 && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="absolute bottom-8 right-8 z-30"
          >
            <div
              className="bg-slate-800 border-4 border-slate-600 rounded-lg p-3"
              style={{
                boxShadow: '4px 4px 0 rgba(0,0,0,0.3)',
                fontFamily: '"Press Start 2P", monospace',
              }}
            >
              <p className="text-[8px] text-yellow-400 mb-2">BADGES</p>
              <div className="flex gap-1">
                {badges.map((badge, i) => (
                  <motion.span
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="text-xl"
                  >
                    {badge}
                  </motion.span>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Create Gym Button (floating) */}
        <Link to="/create-gym">
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="absolute top-8 right-8 z-20 w-12 h-12 rounded-lg bg-yellow-500 flex items-center justify-center cursor-pointer border-4 border-yellow-600"
            style={{
              boxShadow: '4px 4px 0 rgba(0,0,0,0.3)',
              display: selectedGym ? 'none' : 'flex',
            }}
          >
            <Plus size={24} className="text-slate-900" strokeWidth={3} />
          </motion.div>
        </Link>

        {/* Instructions */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 bg-slate-800/90 border-2 border-slate-600 rounded px-4 py-2"
          style={{ fontFamily: '"Press Start 2P", monospace' }}
        >
          <p className="text-[8px] text-slate-400">
            CLICK A GYM TO SELECT • PRESS BATTLE TO CHALLENGE
          </p>
        </div>
      </main>
    </div>
  );
};

export default OverworldPage;
