import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/shared/Header';
import { useSkillStore } from '@/store/skillStore';
import { ChevronRight, Plus, X, Sparkles, Trophy, Zap } from 'lucide-react';

const difficultyConfig = {
  easy: { color: '#10B981', label: 'EASY', hp: 100, xp: 50 },
  medium: { color: '#F59E0B', label: 'MEDIUM', hp: 150, xp: 100 },
  hard: { color: '#EF4444', label: 'HARD', hp: 200, xp: 200 },
  elite: { color: '#8B5CF6', label: 'ELITE', hp: 300, xp: 500 },
};

const categoryIcons = {
  frontend: '🎨',
  backend: '⚙️',
  integration: '🔌',
  meta: '🧠',
  documents: '📄',
};

const gymIcons = ['🏛️', '🏢', '🏰', '🗼', '⚡', '🔥', '💧', '🌿', '🌙', '☀️', '💎', '🎯', '🚀', '⭐', '🎮', '💻'];

const badgeIcons = ['🥉', '🥈', '🥇', '🏅', '🎖️', '⭐', '💎', '👑'];

const CreateGymPage = () => {
  const navigate = useNavigate();
  const { skills, addGym } = useSkillStore();

  const [step, setStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);

  // Form state
  const [gymName, setGymName] = useState('');
  const [leaderName, setLeaderName] = useState('');
  const [leaderTitle, setLeaderTitle] = useState('');
  const [description, setDescription] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('🏛️');
  const [selectedColor, setSelectedColor] = useState('#FFD93D');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'easy' | 'medium' | 'hard' | 'elite'>('medium');
  const [selectedCategory, setSelectedCategory] = useState<'frontend' | 'backend' | 'integration' | 'meta' | 'documents'>('frontend');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedBadge, setSelectedBadge] = useState('🥉');

  const colors = ['#FFD93D', '#FF6B6B', '#4ECDC4', '#A78BFA', '#F472B6', '#34D399', '#60A5FA', '#FBBF24'];

  const filteredSkills = skills.filter(s =>
    s.category === selectedCategory ||
    s.category === 'claude-code' ||
    s.category === 'codex'
  );

  const toggleSkill = (skillId: string) => {
    setSelectedSkills(prev =>
      prev.includes(skillId)
        ? prev.filter(id => id !== skillId)
        : [...prev, skillId]
    );
  };

  const handleSubmit = () => {
    if (!gymName || !leaderName || selectedSkills.length === 0) return;

    addGym({
      name: gymName,
      leaderName,
      leaderTitle: leaderTitle || `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Master`,
      icon: selectedIcon,
      color: selectedColor,
      difficulty: selectedDifficulty,
      description: description || `A challenging ${selectedDifficulty} ${selectedCategory} gym.`,
      taskDescription: taskDescription || `Complete the ${gymName} challenge!`,
      requiredSkills: selectedSkills,
      category: selectedCategory,
      badge: selectedBadge,
      reward: difficultyConfig[selectedDifficulty].xp,
    });

    setShowSuccess(true);
  };

  const isStepValid = () => {
    switch (step) {
      case 1: return gymName.trim().length > 0 && leaderName.trim().length > 0;
      case 2: return true;
      case 3: return selectedSkills.length > 0;
      default: return true;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-card">
      <Header />

      <main className="flex-1 p-4">
        {/* Progress Bar */}
        <div className="max-w-2xl mx-auto mb-6">
          <div className="flex items-center justify-between mb-2">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center">
                <motion.div
                  animate={{
                    scale: step === s ? 1.1 : 1,
                    backgroundColor: step >= s ? selectedColor : 'var(--card)'
                  }}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2"
                  style={{ borderColor: step >= s ? selectedColor : 'var(--border)' }}
                >
                  {s === 1 ? '📝' : s === 2 ? '🎨' : s === 3 ? '⚡' : '✨'}
                </motion.div>
                {s < 4 && (
                  <div className="w-16 h-1 mx-2" style={{ backgroundColor: step > s ? selectedColor : 'var(--border)' }} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>Basic Info</span>
            <span>Appearance</span>
            <span>Skills</span>
            <span>Review</span>
          </div>
        </div>

        {/* Form Content */}
        <div className="max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="panel"
              >
                <div className="panel-inner p-6">
                  <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <span>📝</span> GYM DETAILS
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">GYM NAME *</label>
                      <input
                        type="text"
                        value={gymName}
                        onChange={(e) => setGymName(e.target.value)}
                        placeholder="e.g., Website Build Gym"
                        className="w-full bg-card border-2 border-border rounded-lg px-4 py-3 text-sm focus:border-primary focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-muted-foreground mb-1 block">LEADER NAME *</label>
                        <input
                          type="text"
                          value={leaderName}
                          onChange={(e) => setLeaderName(e.target.value)}
                          placeholder="e.g., Frontend Master"
                          className="w-full bg-card border-2 border-border rounded-lg px-4 py-3 text-sm focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground mb-1 block">LEADER TITLE</label>
                        <input
                          type="text"
                          value={leaderTitle}
                          onChange={(e) => setLeaderTitle(e.target.value)}
                          placeholder="e.g., The CSS Wizard"
                          className="w-full bg-card border-2 border-border rounded-lg px-4 py-3 text-sm focus:border-primary focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">DESCRIPTION</label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe this gym's challenge..."
                        rows={2}
                        className="w-full bg-card border-2 border-border rounded-lg px-4 py-3 text-sm focus:border-primary focus:outline-none resize-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">TASK DESCRIPTION</label>
                      <textarea
                        value={taskDescription}
                        onChange={(e) => setTaskDescription(e.target.value)}
                        placeholder="What does the challenger need to accomplish?"
                        rows={2}
                        className="w-full bg-card border-2 border-border rounded-lg px-4 py-3 text-sm focus:border-primary focus:outline-none resize-none"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Appearance */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="panel"
              >
                <div className="panel-inner p-6">
                  <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <span>🎨</span> APPEARANCE
                  </h2>

                  <div className="space-y-6">
                    {/* Icon Selection */}
                    <div>
                      <label className="text-xs text-muted-foreground mb-2 block">GYM ICON</label>
                      <div className="grid grid-cols-8 gap-2">
                        {gymIcons.map((icon) => (
                          <button
                            key={icon}
                            onClick={() => setSelectedIcon(icon)}
                            className={`p-3 rounded-lg text-2xl transition-all ${
                              selectedIcon === icon
                                ? 'bg-primary/20 border-2 border-primary scale-110'
                                : 'bg-card border-2 border-border hover:border-primary/50'
                            }`}
                          >
                            {icon}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Color Selection */}
                    <div>
                      <label className="text-xs text-muted-foreground mb-2 block">GYM COLOR</label>
                      <div className="flex gap-2 flex-wrap">
                        {colors.map((color) => (
                          <button
                            key={color}
                            onClick={() => setSelectedColor(color)}
                            className={`w-10 h-10 rounded-lg transition-all ${
                              selectedColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-background scale-110' : ''
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Difficulty */}
                    <div>
                      <label className="text-xs text-muted-foreground mb-2 block">DIFFICULTY</label>
                      <div className="grid grid-cols-4 gap-2">
                        {(Object.keys(difficultyConfig) as Array<keyof typeof difficultyConfig>).map((diff) => (
                          <button
                            key={diff}
                            onClick={() => setSelectedDifficulty(diff)}
                            className={`p-3 rounded-lg text-xs font-bold transition-all border-2 ${
                              selectedDifficulty === diff
                                ? 'scale-105'
                                : 'opacity-60 hover:opacity-100'
                            }`}
                            style={{
                              borderColor: difficultyConfig[diff].color,
                              backgroundColor: selectedDifficulty === diff ? difficultyConfig[diff].color + '30' : 'transparent'
                            }}
                          >
                            <div style={{ color: difficultyConfig[diff].color }}>{difficultyConfig[diff].label}</div>
                            <div className="text-[10px] text-muted-foreground mt-1">
                              {difficultyConfig[diff].hp} HP
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Category */}
                    <div>
                      <label className="text-xs text-muted-foreground mb-2 block">CATEGORY</label>
                      <div className="grid grid-cols-5 gap-2">
                        {(Object.keys(categoryIcons) as Array<keyof typeof categoryIcons>).map((cat) => (
                          <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`p-3 rounded-lg text-center transition-all border-2 ${
                              selectedCategory === cat
                                ? 'border-primary bg-primary/20'
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <div className="text-xl mb-1">{categoryIcons[cat]}</div>
                            <div className="text-[10px] capitalize">{cat}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Badge */}
                    <div>
                      <label className="text-xs text-muted-foreground mb-2 block">BADGE REWARD</label>
                      <div className="flex gap-2">
                        {badgeIcons.map((badge) => (
                          <button
                            key={badge}
                            onClick={() => setSelectedBadge(badge)}
                            className={`p-3 rounded-lg text-2xl transition-all ${
                              selectedBadge === badge
                                ? 'bg-primary/20 border-2 border-primary scale-110'
                                : 'bg-card border-2 border-border hover:border-primary/50'
                            }`}
                          >
                            {badge}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Preview */}
                    <div className="mt-6 p-4 rounded-lg border-2 border-dashed border-border">
                      <div className="text-[10px] text-muted-foreground mb-2">PREVIEW</div>
                      <div className="flex items-center gap-4">
                        <div
                          className="w-16 h-16 rounded-lg flex items-center justify-center text-3xl"
                          style={{ backgroundColor: selectedColor + '40', borderColor: selectedColor, borderWidth: 2 }}
                        >
                          {selectedIcon}
                        </div>
                        <div>
                          <div className="font-bold">{gymName || 'Gym Name'}</div>
                          <div className="text-xs text-muted-foreground">{leaderName || 'Leader Name'}</div>
                          <div className="flex items-center gap-2 mt-1">
                            <span
                              className="text-[10px] px-2 py-0.5 rounded"
                              style={{ backgroundColor: difficultyConfig[selectedDifficulty].color + '30', color: difficultyConfig[selectedDifficulty].color }}
                            >
                              {difficultyConfig[selectedDifficulty].label}
                            </span>
                            <span className="text-[10px] text-muted-foreground">{categoryIcons[selectedCategory]} {selectedCategory}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 3: Required Skills */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="panel"
              >
                <div className="panel-inner p-6">
                  <h2 className="text-lg font-bold mb-2 flex items-center gap-2">
                    <span>⚡</span> REQUIRED SKILLS
                  </h2>
                  <p className="text-xs text-muted-foreground mb-4">
                    Select skills that challengers need to defeat this gym ({selectedSkills.length} selected)
                  </p>

                  <div className="max-h-96 overflow-y-auto space-y-2 pr-2">
                    {filteredSkills.map((skill) => (
                      <button
                        key={skill.id}
                        onClick={() => toggleSkill(skill.id)}
                        className={`w-full p-3 rounded-lg text-left transition-all border-2 ${
                          selectedSkills.includes(skill.id)
                            ? 'border-primary bg-primary/10'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-xl">{skill.icon}</span>
                            <div>
                              <div className="text-sm font-bold">{skill.name}</div>
                              <div className="text-[10px] text-muted-foreground">{skill.description}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] px-2 py-0.5 rounded bg-card">
                              PWR: {skill.power || 20}
                            </span>
                            {selectedSkills.includes(skill.id) && (
                              <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                <span className="text-[10px]">✓</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 4: Review */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="panel"
              >
                <div className="panel-inner p-6">
                  <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <span>✨</span> REVIEW & CREATE
                  </h2>

                  {/* Gym Card Preview */}
                  <div
                    className="rounded-xl p-6 mb-6"
                    style={{ backgroundColor: selectedColor + '15', borderColor: selectedColor, borderWidth: 2 }}
                  >
                    <div className="flex items-start gap-4">
                      <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="w-20 h-20 rounded-xl flex items-center justify-center text-4xl"
                        style={{ backgroundColor: selectedColor + '40' }}
                      >
                        {selectedIcon}
                      </motion.div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold">{gymName}</h3>
                        <p className="text-sm text-muted-foreground">{leaderName} - {leaderTitle || `${selectedCategory} Master`}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span
                            className="text-xs px-2 py-1 rounded font-bold"
                            style={{ backgroundColor: difficultyConfig[selectedDifficulty].color, color: 'white' }}
                          >
                            {difficultyConfig[selectedDifficulty].label}
                          </span>
                          <span className="text-xs px-2 py-1 rounded bg-card">
                            {categoryIcons[selectedCategory]} {selectedCategory.toUpperCase()}
                          </span>
                          <span className="text-xs px-2 py-1 rounded bg-card">
                            {selectedBadge} Badge
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 p-3 rounded-lg bg-black/20">
                      <p className="text-sm">{description || `A challenging ${selectedDifficulty} ${selectedCategory} gym.`}</p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="panel p-4 text-center">
                      <Zap className="mx-auto mb-2 text-warning" size={24} />
                      <div className="text-2xl font-bold">{difficultyConfig[selectedDifficulty].hp}</div>
                      <div className="text-[10px] text-muted-foreground">GYM HP</div>
                    </div>
                    <div className="panel p-4 text-center">
                      <Sparkles className="mx-auto mb-2 text-primary" size={24} />
                      <div className="text-2xl font-bold">{selectedSkills.length}</div>
                      <div className="text-[10px] text-muted-foreground">SKILLS</div>
                    </div>
                    <div className="panel p-4 text-center">
                      <Trophy className="mx-auto mb-2 text-success" size={24} />
                      <div className="text-2xl font-bold">{difficultyConfig[selectedDifficulty].xp}</div>
                      <div className="text-[10px] text-muted-foreground">XP REWARD</div>
                    </div>
                  </div>

                  {/* Selected Skills */}
                  <div>
                    <div className="text-xs text-muted-foreground mb-2">REQUIRED SKILLS</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedSkills.map((skillId) => {
                        const skill = skills.find(s => s.id === skillId);
                        if (!skill) return null;
                        return (
                          <span key={skillId} className="text-xs px-3 py-1.5 rounded-full bg-card flex items-center gap-1">
                            <span>{skill.icon}</span>
                            <span>{skill.name}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-6">
            <button
              onClick={() => step > 1 ? setStep(step - 1) : navigate('/overworld')}
              className="btn-pixel text-xs flex items-center gap-2"
            >
              <span>←</span>
              <span>{step > 1 ? 'BACK' : 'CANCEL'}</span>
            </button>

            {step < 4 ? (
              <button
                onClick={() => setStep(step + 1)}
                disabled={!isStepValid()}
                className={`btn-pixel text-xs flex items-center gap-2 ${!isStepValid() ? 'opacity-50' : ''}`}
              >
                <span>NEXT</span>
                <ChevronRight size={14} />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="btn-pixel text-xs flex items-center gap-2"
                style={{ backgroundColor: selectedColor }}
              >
                <Plus size={14} />
                <span>CREATE GYM</span>
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring' }}
              className="panel max-w-md w-full"
            >
              <div className="panel-inner p-8 text-center">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="text-6xl mb-4"
                >
                  {selectedIcon}
                </motion.div>

                <h2 className="text-xl font-bold mb-2">GYM CREATED!</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  {gymName} is now ready for challengers!
                </p>

                <div className="flex justify-center gap-2 mb-6">
                  {['🎉', '✨', '🎊'].map((emoji, i) => (
                    <motion.span
                      key={i}
                      animate={{ y: [0, -10, 0] }}
                      transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                      className="text-2xl"
                    >
                      {emoji}
                    </motion.span>
                  ))}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setShowSuccess(false);
                      navigate('/overworld');
                    }}
                    className="btn-pixel text-xs flex-1"
                  >
                    GO TO OVERWORLD
                  </button>
                  <button
                    onClick={() => {
                      setShowSuccess(false);
                      setStep(1);
                      setGymName('');
                      setLeaderName('');
                      setLeaderTitle('');
                      setDescription('');
                      setTaskDescription('');
                      setSelectedSkills([]);
                    }}
                    className="btn-pixel text-xs flex-1"
                    style={{ backgroundColor: selectedColor }}
                  >
                    CREATE ANOTHER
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

export default CreateGymPage;
