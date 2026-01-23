import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search } from 'lucide-react';
import { Header } from '@/components/shared/Header';
import { SkillCard } from '@/components/shared/SkillCard';
import { MovesetPanel } from '@/components/shared/MovesetPanel';
import { useSkillStore, Skill } from '@/store/skillStore';

const SkillsPage = () => {
  const { skills, selectedSkillId, selectSkill, equippedSkills, equipSkill, unequipSkill } = useSkillStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  const selectedSkill = useMemo(() => 
    skills.find(s => s.id === selectedSkillId),
    [skills, selectedSkillId]
  );

  const filteredSkills = useMemo(() => {
    return skills.filter(skill => {
      const matchesSearch = skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           skill.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           skill.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = !categoryFilter || skill.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [skills, searchQuery, categoryFilter]);

  const categories = useMemo(() => 
    [...new Set(skills.map(s => s.category))],
    [skills]
  );

  const isEquipped = selectedSkill ? equippedSkills.includes(selectedSkill.id) : false;
  const equippedSlot = selectedSkill ? equippedSkills.findIndex(id => id === selectedSkill.id) : -1;
  const canEquip = selectedSkill && !isEquipped && equippedSkills.some(s => s === null);

  const handleEquip = () => {
    if (!selectedSkill) return;
    if (isEquipped) {
      unequipSkill(equippedSlot);
    } else if (canEquip) {
      equipSkill(selectedSkill.id);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto p-4">
        <div className="grid lg:grid-cols-3 gap-4 h-full">
          {/* Skill List */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {/* Search and filters */}
            <div className="panel">
              <div className="panel-inner">
                <div className="flex flex-col md:flex-row gap-3">
                  {/* Search bar */}
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search skills..."
                      className="w-full bg-input border-2 border-border rounded-sm pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>
                  
                  {/* Category filters */}
                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={() => setCategoryFilter(null)}
                      className={`btn-pixel text-[10px] ${!categoryFilter ? 'bg-primary text-primary-foreground' : ''}`}
                    >
                      ALL
                    </button>
                    {categories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setCategoryFilter(cat)}
                        className={`btn-pixel text-[10px] capitalize ${categoryFilter === cat ? 'bg-primary text-primary-foreground' : ''}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Skills grid */}
            <div className="panel flex-1">
              <div className="panel-inner">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold text-foreground">SKILL INDEX</h2>
                  <span className="text-[10px] text-muted-foreground">
                    {filteredSkills.length} SKILLS FOUND
                  </span>
                </div>
                
                <div className="grid sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2">
                  <AnimatePresence mode="popLayout">
                    {filteredSkills.map((skill, index) => (
                      <motion.div
                        key={skill.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <SkillCard
                          skill={skill}
                          isSelected={selectedSkillId === skill.id}
                          onClick={() => selectSkill(skill.id)}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          {/* Detail Panel */}
          <div className="flex flex-col gap-4">
            {/* Skill Details */}
            <div className="panel flex-1">
              <div className="panel-inner h-full">
                <h2 className="text-sm font-bold text-foreground mb-4">SKILL DETAILS</h2>
                
                <AnimatePresence mode="wait">
                  {selectedSkill ? (
                    <motion.div
                      key={selectedSkill.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-4"
                    >
                      {/* Header */}
                      <div className="flex items-center gap-4">
                        <span className="text-4xl">{selectedSkill.icon}</span>
                        <div>
                          <h3 className="text-sm font-bold text-foreground">
                            {selectedSkill.name}
                          </h3>
                          <div className="flex mt-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <span
                                key={i}
                                className={`text-xs ${
                                  i < selectedSkill.tier ? 'tier-star' : 'text-muted opacity-30'
                                }`}
                              >
                                ★
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        {selectedSkill.description}
                      </p>

                      {/* Category */}
                      <div>
                        <span className="text-[10px] text-muted-foreground block mb-1">CATEGORY</span>
                        <span className="tag-chip capitalize">{selectedSkill.category}</span>
                      </div>

                      {/* Tags */}
                      <div>
                        <span className="text-[10px] text-muted-foreground block mb-1">TAGS</span>
                        <div className="flex flex-wrap gap-1">
                          {selectedSkill.tags.map(tag => (
                            <span key={tag} className="tag-chip">{tag}</span>
                          ))}
                        </div>
                      </div>

                      {/* Prerequisites */}
                      {selectedSkill.prerequisites && selectedSkill.prerequisites.length > 0 && (
                        <div>
                          <span className="text-[10px] text-muted-foreground block mb-1">PREREQUISITES</span>
                          <div className="flex flex-wrap gap-1">
                            {selectedSkill.prerequisites.map(prereq => (
                              <span key={prereq} className="tag-chip text-warning">{prereq}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Status */}
                      {isEquipped && (
                        <div className="p-2 bg-success/10 border border-success/30 rounded-sm">
                          <span className="text-[10px] text-success text-glow-success">
                            ✓ CURRENTLY EQUIPPED IN SLOT {equippedSlot + 1}
                          </span>
                        </div>
                      )}

                      {/* Action button */}
                      <button
                        onClick={handleEquip}
                        disabled={!isEquipped && !canEquip}
                        className={`w-full btn-pixel text-xs ${
                          isEquipped 
                            ? 'bg-destructive border-destructive hover:bg-destructive/80' 
                            : canEquip 
                              ? '' 
                              : 'opacity-50 cursor-not-allowed'
                        }`}
                      >
                        {isEquipped ? 'UNEQUIP SKILL' : canEquip ? 'EQUIP SKILL' : 'ALL SLOTS FULL'}
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center justify-center h-48 text-muted-foreground"
                    >
                      <span className="text-4xl mb-3 opacity-30">📖</span>
                      <span className="text-[10px]">SELECT A SKILL TO VIEW DETAILS</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Moveset Panel */}
            <MovesetPanel compact />
          </div>
        </div>
      </main>
    </div>
  );
};

export default SkillsPage;
